/**
 * Document upload screen for Personal Docs
 */

import { ThemedView } from "@/components/themed-view";
import { DOCUMENT_CATEGORIES } from "@/constants/config";
import { AppTheme } from "@/constants/theme";
import { documentService } from "@/lib/services";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type UploadMethod = "none" | "camera" | "gallery";

export function UploadScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [fileType, setFileType] = useState<"image" | "pdf">("image");
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>("none");
  const [loading, setLoading] = useState(false);
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setFileUri(result.assets[0].uri);
      setFileType("image");
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });
      setFileUri(photo.uri);
      setFileType("image");
      setUploadMethod("none");
    }
  };

  const handleUpload = async () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      if (Platform.OS === "web") {
        alert("Document title is required");
      } else {
        Alert.alert("Error", "Document title is required");
      }
      return;
    }

    if (!fileUri) {
      if (Platform.OS === "web") {
        alert("Please select a file to upload");
      } else {
        Alert.alert("Error", "Please select a file to upload");
      }
      return;
    }

    setLoading(true);

    const { data, error } = await documentService.createDocument({
      title: trimmedTitle,
      category: category || undefined,
      file_uri: fileUri,
      file_type: fileType,
    });

    setLoading(false);

    if (error) {
      if (Platform.OS === "web") {
        alert(`Upload Failed: ${error}`);
      } else {
        Alert.alert("Upload Failed", error);
      }
    } else {
      if (Platform.OS === "web") {
        // Web: Redirect directly (Alert.alert with buttons doesn't work well)
        router.replace("/documents");
      } else {
        // Mobile: Show success alert then redirect
        Alert.alert("Success", "Document uploaded successfully", [
          {
            text: "OK",
            onPress: () => router.replace("/documents"),
          },
        ]);
      }
    }
  };

  if (uploadMethod === "camera") {
    if (!permission?.granted) {
      return (
        <ThemedView style={styles.container}>
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionText}>
              We need camera permission to take photos
            </Text>
            <TouchableOpacity style={styles.button} onPress={requestPermission}>
              <Text style={styles.buttonText}>Grant Permission</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setUploadMethod("none")}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ThemedView>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.cameraControls}>
            <TouchableOpacity style={styles.cameraButton} onPress={takePicture}>
              <View style={styles.cameraButtonInner} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.flipButton}
              onPress={() =>
                setFacing((current) => (current === "back" ? "front" : "back"))
              }
            >
              <Text style={styles.flipButtonText}>Flip</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setUploadMethod("none")}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </CameraView>
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Upload Document</Text>

        {!fileUri ? (
          <View style={styles.uploadOptions}>
            <TouchableOpacity
              style={styles.uploadOption}
              onPress={() => setUploadMethod("camera")}
            >
              <Text style={styles.uploadOptionIcon}>📷</Text>
              <Text style={styles.uploadOptionText}>Take Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.uploadOption}
              onPress={pickFromGallery}
            >
              <Text style={styles.uploadOptionIcon}>🖼️</Text>
              <Text style={styles.uploadOptionText}>From Gallery</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.previewContainer}>
            <Image source={{ uri: fileUri }} style={styles.preview} />
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setFileUri(null)}
            >
              <Text style={styles.changeButtonText}>Change Photo</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Document Title (e.g., Passport)"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Category (Optional)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
          >
            {DOCUMENT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.name}
                style={[
                  styles.categoryChip,
                  category === cat.name && styles.categoryChipActive,
                ]}
                onPress={() => setCategory(cat.name)}
              >
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.categoryText,
                    category === cat.name && styles.categoryTextActive,
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleUpload}
            disabled={loading || !fileUri}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Upload Document</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 20,
  },
  uploadOptions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  uploadOption: {
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    width: "45%",
  },
  uploadOptionIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  uploadOptionText: {
    fontSize: 14,
    color: "#333",
  },
  previewContainer: {
    marginBottom: 20,
    alignItems: "center",
  },
  preview: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    marginBottom: 12,
  },
  changeButton: {
    padding: 8,
  },
  changeButtonText: {
    color: AppTheme.colors.primary,
    fontSize: 14,
  },
  form: {
    width: "100%",
  },
  input: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    color: "#000",
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  categoriesScroll: {
    marginBottom: 20,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    marginRight: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  categoryChipActive: {
    backgroundColor: AppTheme.colors.primary,
    borderColor: AppTheme.colors.primary,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    color: "#333",
  },
  categoryTextActive: {
    color: "#fff",
  },
  button: {
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // Camera styles
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  cameraButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
  },
  flipButton: {
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 20,
  },
  flipButtonText: {
    color: "#fff",
    fontSize: 14,
  },
  cancelButton: {
    padding: 12,
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 14,
  },
  // Permission styles
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
});
