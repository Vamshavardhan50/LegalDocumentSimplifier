import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  Dimensions,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";

const { width } = Dimensions.get("window");

interface DocumentUploaderProps {
  onDocumentSelected: (file: any) => void;
  onTextPasted?: (text: string) => void;
  maxSizeMB?: number;
}

export default function DocumentUploader({
  onDocumentSelected,
  onTextPasted,
  maxSizeMB = 10,
}: DocumentUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [cameraImage, setCameraImage] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);
  const [textCharCount, setTextCharCount] = useState(0);

  const maybeExtractTextPreview = async (file: {
    uri: string;
    name: string;
    type: string;
  }) => {
    const isTxtFile =
      file.type.includes("text/plain") || /\.txt$/i.test(file.name);

    if (!isTxtFile) {
      setTextPreview(null);
      setTextCharCount(0);
      return;
    }

    try {
      const extractedText = await FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const normalized = extractedText.trim();
      if (!normalized) {
        setTextPreview(null);
        setTextCharCount(0);
        return;
      }

      setTextCharCount(normalized.length);
      setTextPreview(
        normalized.slice(0, 500) + (normalized.length > 500 ? "..." : ""),
      );
      onTextPasted?.(normalized);
    } catch (error) {
      console.error("Text extraction failed:", error);
      Alert.alert(
        "Text Extraction Failed",
        "Could not auto-read this text file. Please paste document text manually.",
      );
      setTextPreview(null);
      setTextCharCount(0);
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "image/*",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "text/plain",
        ],
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      const file = {
        uri: asset.uri,
        name: asset.name || `document_${Date.now()}`,
        type: asset.mimeType || "application/octet-stream",
        size: asset.size || 0,
      };

      if (file.size && file.size > maxSizeMB * 1024 * 1024) {
        Alert.alert(
          "File Too Large",
          `Please select a file smaller than ${maxSizeMB}MB.`,
        );
        return;
      }

      setCameraImage(null);
      setSelectedFile(file);
      onDocumentSelected(file);
      await maybeExtractTextPreview(file);

      // Simulate upload progress
      simulateUpload();
    } catch (err) {
      Alert.alert("Error", "Failed to pick document");
      console.error(err);
    }
  };

  const handleTakePhoto = async () => {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Camera permission is needed to take photos",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        base64: false,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        const image = result.assets[0];
        setCameraImage(image.uri || null);
        setTextPreview(null);
        setTextCharCount(0);

        // Create a mock file object
        const mockFile = {
          uri: image.uri,
          name: `camera_${Date.now()}.jpg`,
          type: "image/jpeg",
          size: image.fileSize || 0,
        };

        setSelectedFile(mockFile);
        onDocumentSelected(mockFile);
        simulateUpload();
      }
    } catch (err) {
      Alert.alert("Error", "Failed to take photo");
      console.error(err);
    }
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setCameraImage(null);
    setTextPreview(null);
    setTextCharCount(0);
    setUploadProgress(0);
    setIsUploading(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type?.includes("pdf")) return "document-text";
    if (type?.includes("image")) return "image";
    if (type?.includes("word") || type?.includes("document")) return "document";
    return "document-attach";
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload Legal Document</Text>
      <Text style={styles.subtitle}>
        Upload a PDF, Word document, or take a photo of printed contracts
      </Text>

      {/* Upload Methods */}
      <View style={styles.uploadMethods}>
        <TouchableOpacity
          style={styles.uploadMethodCard}
          onPress={handlePickDocument}
          disabled={isUploading}
        >
          <View style={[styles.methodIcon, { backgroundColor: "#dbeafe" }]}>
            <Ionicons name="folder-open" size={32} color="#2563eb" />
          </View>
          <Text style={styles.methodTitle}>Browse Files</Text>
          <Text style={styles.methodDescription}>
            PDF, DOC, DOCX, TXT, Images
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.uploadMethodCard}
          onPress={handleTakePhoto}
          disabled={isUploading}
        >
          <View style={[styles.methodIcon, { backgroundColor: "#fef3c7" }]}>
            <Ionicons name="camera" size={32} color="#d97706" />
          </View>
          <Text style={styles.methodTitle}>Take Photo</Text>
          <Text style={styles.methodDescription}>
            Capture printed contracts
          </Text>
        </TouchableOpacity>
      </View>

      {/* File Preview */}
      {selectedFile && (
        <View style={styles.filePreview}>
          <View style={styles.fileHeader}>
            <View style={styles.fileInfo}>
              <Ionicons
                name={getFileIcon(selectedFile.type)}
                size={24}
                color="#2563eb"
              />
              <View style={styles.fileDetails}>
                <Text style={styles.fileName} numberOfLines={1}>
                  {selectedFile.name}
                </Text>
                <Text style={styles.fileSize}>
                  {formatFileSize(selectedFile.size || 0)}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleRemoveFile}>
              <Ionicons name="close-circle" size={24} color="#ef4444" />
            </TouchableOpacity>
          </View>

          {cameraImage && (
            <Image
              source={{ uri: cameraImage }}
              style={styles.cameraPreview}
              resizeMode="contain"
            />
          )}

          {textPreview && (
            <View style={styles.extractedPreviewContainer}>
              <Text style={styles.extractedPreviewTitle}>Document Preview</Text>
              <View style={styles.extractedPreviewBox}>
                <Text style={styles.extractedPreviewText}>{textPreview}</Text>
              </View>
              <Text style={styles.extractedPreviewMeta}>
                {textCharCount.toLocaleString()} characters extracted
              </Text>
            </View>
          )}

          {isUploading && (
            <View style={styles.uploadProgressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${uploadProgress}%` }]}
                />
              </View>
              <Text style={styles.progressText}>
                {uploadProgress < 100
                  ? `Uploading... ${uploadProgress}%`
                  : "Upload Complete!"}
              </Text>
              {uploadProgress < 100 && (
                <ActivityIndicator size="small" color="#2563eb" />
              )}
            </View>
          )}
        </View>
      )}

      {/* Supported Formats */}
      <View style={styles.supportedFormats}>
        <Text style={styles.supportedTitle}>Supported Formats</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.formatChips}>
            {["PDF", "DOC/DOCX", "JPG/PNG", "TXT", "PPT", "XLS"].map(
              (format) => (
                <View key={format} style={styles.formatChip}>
                  <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                  <Text style={styles.formatText}>{format}</Text>
                </View>
              ),
            )}
          </View>
        </ScrollView>
      </View>

      {/* Tips */}
      <View style={styles.tipsContainer}>
        <Ionicons name="information-circle" size={20} color="#3b82f6" />
        <Text style={styles.tipsText}>
          For best results, ensure documents are clear, well-lit, and contain
          readable text. Maximum file size: {maxSizeMB}MB.
        </Text>
      </View>

      {/* OCR Notice */}
      {cameraImage && (
        <View style={styles.ocrNotice}>
          <Ionicons name="scan" size={20} color="#8b5cf6" />
          <Text style={styles.ocrText}>
            OCR processing will automatically extract text from your photo
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 24,
    lineHeight: 20,
  },
  uploadMethods: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 24,
  },
  uploadMethodCard: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderStyle: "dashed",
  },
  methodIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  methodTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  methodDescription: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
  },
  filePreview: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  fileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  fileInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
    color: "#64748b",
  },
  cameraPreview: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: "#f1f5f9",
  },
  extractedPreviewContainer: {
    marginBottom: 14,
    gap: 8,
  },
  extractedPreviewTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  extractedPreviewBox: {
    backgroundColor: "#eef2ff",
    borderWidth: 1,
    borderColor: "#c7d2fe",
    borderRadius: 8,
    padding: 10,
    maxHeight: 140,
  },
  extractedPreviewText: {
    color: "#1f2937",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "monospace",
  },
  extractedPreviewMeta: {
    fontSize: 11,
    color: "#64748b",
  },
  uploadProgressContainer: {
    gap: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2563eb",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
  },
  supportedFormats: {
    marginBottom: 20,
  },
  supportedTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 12,
  },
  formatChips: {
    flexDirection: "row",
    gap: 8,
  },
  formatChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f9ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  formatText: {
    fontSize: 12,
    color: "#0369a1",
    fontWeight: "500",
  },
  tipsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#eff6ff",
    padding: 12,
    borderRadius: 8,
    gap: 12,
    marginBottom: 16,
  },
  tipsText: {
    flex: 1,
    fontSize: 12,
    color: "#1e40af",
    lineHeight: 18,
  },
  ocrNotice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f3ff",
    padding: 12,
    borderRadius: 8,
    gap: 12,
  },
  ocrText: {
    flex: 1,
    fontSize: 12,
    color: "#5b21b6",
    lineHeight: 18,
  },
});
