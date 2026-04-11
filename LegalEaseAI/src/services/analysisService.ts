import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { NativeModules, Platform } from "react-native";
import { AnalysisResult, DocumentType } from "../../../lib/types";

export type AnalysisMode = "auto" | "local" | "cloud";

export interface AnalyzeRequest {
  documentText: string;
  documentType: DocumentType;
  location: string;
  concern: string;
  isFirstTime: boolean;
  mode?: AnalysisMode;
}

interface OpenAiStyleResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  response?: string;
  text?: string;
}

export interface EndpointDebugInfo {
  cloudCandidates: string[];
  localEndpoint: string;
  configuredCloudEndpoint: string | null;
}

const CLOUD_ANALYZE_URL = process.env.EXPO_PUBLIC_ANALYZE_API_URL;

const LOCAL_LLM_ENDPOINT =
  process.env.EXPO_PUBLIC_LOCAL_LLM_ENDPOINT ??
  "http://127.0.0.1:8080/v1/chat/completions";

const LOCAL_LLM_MODEL =
  process.env.EXPO_PUBLIC_LOCAL_LLM_MODEL ?? "gemma-local";

const CLOUD_PORTS = (process.env.EXPO_PUBLIC_ANALYZE_PORTS ?? "3000,3001")
  .split(",")
  .map((p: string) => p.trim())
  .filter(Boolean);

const REQUEST_TIMEOUT_MS = 45000;
const CACHE_PREFIX = "analysis-cache-v1:";

export async function analyzeDocument(
  input: AnalyzeRequest,
): Promise<AnalysisResult> {
  const mode = input.mode ?? "auto";
  const cacheKey = buildCacheKey(input);

  if (mode === "local" || mode === "auto") {
    try {
      const localTimeoutMs = mode === "auto" ? 10000 : REQUEST_TIMEOUT_MS;
      const localResult = await analyzeWithLocalGemma(input, localTimeoutMs);
      await cacheAnalysis(cacheKey, localResult);
      return localResult;
    } catch (error) {
      if (mode === "local") {
        const cached = await readCachedAnalysis(cacheKey);
        if (cached) {
          return cached;
        }
        throw new Error(
          "Local Gemma endpoint is not reachable. If you are using Google AI Edge Gallery, note that the app may not expose a public API endpoint. Configure EXPO_PUBLIC_LOCAL_LLM_ENDPOINT to a reachable local inference endpoint.",
        );
      }
    }
  }

  if (mode === "cloud" || mode === "auto") {
    try {
      const cloudResult = await analyzeWithCloudApi(input);
      await cacheAnalysis(cacheKey, cloudResult);
      return cloudResult;
    } catch (cloudError) {
      const cached = await readCachedAnalysis(cacheKey);
      if (cached) {
        return cached;
      }
      throw new Error(
        cloudError instanceof Error
          ? `${cloudError.message} No cached/offline result is available.`
          : "Cloud analysis failed and no cached/offline result is available.",
      );
    }
  }

  const cached = await readCachedAnalysis(cacheKey);
  if (cached) {
    return cached;
  }

  throw new Error("No analysis mode could produce a result.");
}

async function analyzeWithCloudApi(
  input: AnalyzeRequest,
): Promise<AnalysisResult> {
  const candidateUrls = buildCloudAnalyzeUrls();
  let lastError: unknown = null;

  for (const url of candidateUrls) {
    try {
      const response = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentText: input.documentText,
          documentType: input.documentType,
          location: input.location,
          concern: input.concern,
          isFirstTime: input.isFirstTime,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Cloud API returned ${response.status} at ${url}${errorText ? `: ${errorText}` : ""}`,
        );
      }

      const data: unknown = await response.json();
      if (!isAnalysisResult(data)) {
        throw new Error(`Cloud API returned invalid payload at ${url}`);
      }

      return data;
    } catch (error) {
      lastError = error;
    }
  }

  const details =
    lastError instanceof Error ? ` Last error: ${lastError.message}` : "";
  throw new Error(
    `Cloud API unreachable. Tried: ${candidateUrls.join(", ")}. Ensure web server is running and EXPO_PUBLIC_ANALYZE_API_URL points to your laptop IP.${details}`,
  );
}

function buildCloudAnalyzeUrls(): string[] {
  const candidates: string[] = [];

  if (CLOUD_ANALYZE_URL?.trim()) {
    candidates.push(CLOUD_ANALYZE_URL.trim());
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (
      Constants as unknown as {
        manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
      }
    ).manifest2?.extra?.expoClient?.hostUri ??
    (Constants as unknown as { manifest?: { debuggerHost?: string } }).manifest
      ?.debuggerHost;

  if (hostUri) {
    const host = extractHost(hostUri);
    if (host) {
      CLOUD_PORTS.forEach((port: string) => {
        candidates.push(`http://${host}:${port}/api/analyze`);
      });
    }
  }

  const scriptUrl = (
    NativeModules as unknown as { SourceCode?: { scriptURL?: string } }
  ).SourceCode?.scriptURL;
  if (scriptUrl) {
    const host = extractHost(scriptUrl);
    if (host) {
      CLOUD_PORTS.forEach((port: string) => {
        candidates.push(`http://${host}:${port}/api/analyze`);
      });
    }
  }

  if (Platform.OS === "android") {
    CLOUD_PORTS.forEach((port: string) => {
      candidates.push(`http://10.0.2.2:${port}/api/analyze`);
    });
  }

  CLOUD_PORTS.forEach((port: string) => {
    candidates.push(`http://127.0.0.1:${port}/api/analyze`);
  });

  return [...new Set(candidates)];
}

export function getAnalysisEndpointsDebug(): EndpointDebugInfo {
  return {
    cloudCandidates: buildCloudAnalyzeUrls(),
    localEndpoint: LOCAL_LLM_ENDPOINT,
    configuredCloudEndpoint: CLOUD_ANALYZE_URL?.trim() || null,
  };
}

function extractHost(value: string): string {
  const normalized = value.replace(/^https?:\/\//, "").split("/")[0] ?? "";
  return normalized.split(":")[0] ?? "";
}

async function analyzeWithLocalGemma(
  input: AnalyzeRequest,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<AnalysisResult> {
  const prompt = buildLocalPrompt(input);

  const response = await fetchWithTimeout(
    LOCAL_LLM_ENDPOINT,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: LOCAL_LLM_MODEL,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You analyze legal documents. Always respond with valid JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    },
    timeoutMs,
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Local LLM endpoint returned an error");
  }

  const data = (await response.json()) as OpenAiStyleResponse;
  const textContent =
    data.choices?.[0]?.message?.content ?? data.response ?? data.text ?? "";

  const parsed = parseJsonFromText(textContent);
  if (!isAnalysisResult(parsed)) {
    throw new Error("Local model returned unexpected JSON structure");
  }

  return parsed;
}

function buildLocalPrompt(input: AnalyzeRequest): string {
  const trimmedDoc =
    input.documentText.length > 8000
      ? `${input.documentText.slice(0, 8000)}\n\n[Document truncated for local inference]`
      : input.documentText;

  return `Analyze this ${input.documentType} for a user in ${input.location}.\nPrimary concern: ${input.concern || "General review"}.\nFirst time: ${input.isFirstTime ? "Yes" : "No"}.\n\nDocument:\n${trimmedDoc}\n\nReturn ONLY valid JSON with fields: document_overview, fairness_score, power_balance, clauses, obligations, red_flags, hidden_terms, missing_clauses, critical_dates, negotiation_scripts, rights_awareness, verdict.`;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function parseJsonFromText(rawText: string): unknown {
  const cleaned = rawText
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  const direct = tryParseJson(cleaned);
  if (direct) {
    return direct;
  }

  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) {
    return null;
  }

  return tryParseJson(match[0]);
}

function tryParseJson(value: string): unknown | null {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAnalysisResult(value: unknown): value is AnalysisResult {
  if (!isObject(value)) {
    return false;
  }

  return (
    isObject(value.document_overview) &&
    typeof value.fairness_score === "number" &&
    isObject(value.power_balance) &&
    Array.isArray(value.clauses) &&
    isObject(value.obligations) &&
    Array.isArray(value.red_flags) &&
    Array.isArray(value.hidden_terms) &&
    Array.isArray(value.missing_clauses) &&
    Array.isArray(value.critical_dates) &&
    Array.isArray(value.negotiation_scripts) &&
    isObject(value.rights_awareness) &&
    isObject(value.verdict)
  );
}

function buildCacheKey(input: AnalyzeRequest): string {
  const digest = checksum(input.documentText);
  return `${CACHE_PREFIX}${input.documentType}:${input.location}:${digest}`;
}

function checksum(value: string): string {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

async function cacheAnalysis(
  key: string,
  result: AnalysisResult,
): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(result));
}

async function readCachedAnalysis(key: string): Promise<AnalysisResult | null> {
  const cached = await AsyncStorage.getItem(key);
  if (!cached) {
    return null;
  }

  const parsed: unknown = tryParseJson(cached);
  return isAnalysisResult(parsed) ? parsed : null;
}
