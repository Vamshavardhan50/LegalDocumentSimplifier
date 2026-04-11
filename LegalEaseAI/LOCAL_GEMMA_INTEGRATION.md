# Local Gemma Offline Integration (Android)

This mobile app now supports three analysis modes:

- `AUTO`: try local Gemma endpoint first, then cloud fallback
- `LOCAL`: local endpoint only (offline-first)
- `CLOUD`: cloud API only

Implemented in:

- `src/services/analysisService.ts`
- `src/screens/DocumentInputScreen.tsx`

## 1) Configure endpoints

Create a `.env` file in `LegalEaseAI/` with:

```env
EXPO_PUBLIC_LOCAL_LLM_ENDPOINT=http://127.0.0.1:8080/v1/chat/completions
EXPO_PUBLIC_LOCAL_LLM_MODEL=gemma-local
EXPO_PUBLIC_ANALYZE_API_URL=http://10.0.2.2:3000/api/analyze
```

Adjust values to your environment.

## 2) Important note about Google AI Edge Gallery

Google AI Edge Gallery is a standalone app. If it does **not** expose a public local HTTP API on your phone, other apps cannot call it directly.

If your Gallery setup does expose an endpoint, point `EXPO_PUBLIC_LOCAL_LLM_ENDPOINT` to that endpoint.

If it does not, you have two options:

- Use `CLOUD` or `AUTO` mode (cloud fallback).
- Build native on-device inference directly in this app (LiteRT-LM / Android native module), then connect it to `analysisService.ts`.

## 3) Run on Android

```bash
npm install
npm run android
```

Open `Document Input` screen and choose mode:

- pick `LOCAL` for strict offline local-only behavior
- pick `AUTO` for best effort local-first fallback

## 4) Offline behavior

`analysisService.ts` caches successful analysis results in AsyncStorage.

When offline/local fails and a matching cached result exists, the cache is returned.

## 5) Next native step (if you want true in-app Gemma)

Implement an Android native module using LiteRT-LM and expose one method to JS:

- JS method shape:
  - input: prompt text
  - output: JSON analysis string
- wire that call inside `analyzeWithLocalGemma()` in `analysisService.ts`

This gives fully in-app offline Gemma without depending on another app process.
