/**
 * Document detail screen for Personal Docs
 */

import { CategoryPickerModal } from "@/components/category-picker-modal";
import { ThemedView } from "@/components/themed-view";
import { DOCUMENT_CATEGORIES } from "@/constants/config";
import { AppTheme } from "@/constants/theme";
import { documentService } from "@/lib/services";
import type { Document } from "@/types/document";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    const { data, error } = await documentService.getDocumentById(id);

    if (error) {
      Alert.alert("Error", error);
      router.back();
    } else if (data) {
      setDocument(data);
      // Get image dimensions
      Image.getSize(
        data.file_url,
        (w, h) => {
          const aspectRatio = w / h;
          setImageSize({
            width: width - 32,
            height: (width - 32) / aspectRatio,
          });
        },
        () => {
          setImageSize({ width: width - 32, height: 300 });
        },
      );
    }

    setLoading(false);
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Document",
      "Are you sure you want to delete this document?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await documentService.deleteDocument(id);
            if (error) {
              Alert.alert("Error", error);
            } else {
              router.back();
            }
          },
        },
      ],
    );
  };

  const handleShare = async () => {
    if (!document?.file_url) {
      Alert.alert("Error", "Document file not found");
      return;
    }

    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert("Error", "Sharing is not available on this device");
        return;
      }

      await Sharing.shareAsync(document.file_url, {
        mimeType:
          document.file_type === "pdf" ? "application/pdf" : "image/jpeg",
        dialogTitle: `Share ${document.title}`,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to share document");
    }
  };

  const handleEditCategory = () => {
    setShowCategoryPicker(true);
  };

  const handleCategorySelect = async (category: string) => {
    const { data, error } = await documentService.updateDocument(id, {
      category,
    });
    if (error) {
      Alert.alert("Error", error);
    } else if (data) {
      setDocument(data);
    }
  };

  const getCategoryIcon = (categoryName?: string) => {
    const category = DOCUMENT_CATEGORIES.find((c) => c.name === categoryName);
    return category?.icon ?? "📄";
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </ThemedView>
    );
  }

  if (!document) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <Text>Document not found</Text>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <Ionicons name="arrow-back" size={24} color={AppTheme.colors.dark} />
        </TouchableOpacity>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleShare} style={styles.iconButton}>
            <Ionicons
              name="share-social-outline"
              size={24}
              color={AppTheme.colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.iconButton}>
            <Ionicons
              name="trash-outline"
              size={24}
              color={AppTheme.colors.gray}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Document Preview */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: document.file_url }}
          style={[
            styles.documentImage,
            { width: imageSize.width, height: imageSize.height },
          ]}
          resizeMode="contain"
        />
      </View>

      {/* Document Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.title}>{document.title}</Text>

        <View style={styles.metaRow}>
          <TouchableOpacity
            style={styles.categoryBadge}
            onPress={handleEditCategory}
            activeOpacity={0.7}
          >
            <Text style={styles.categoryIcon}>
              {getCategoryIcon(document.category)}
            </Text>
            <Text style={styles.categoryText}>
              {document.category ?? "Uncategorized"}
            </Text>
            <Ionicons
              name="pencil"
              size={14}
              color="#666"
              style={styles.editIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.dateRow}>
          <Text style={styles.dateLabel}>Uploaded:</Text>
          <Text style={styles.dateValue}>
            {new Date(document.created_at).toLocaleString()}
          </Text>
        </View>

        <View style={styles.typeRow}>
          <Text style={styles.typeLabel}>File Type:</Text>
          <Text style={styles.typeValue}>
            {document.file_type === "pdf" ? "PDF" : "Image"}
          </Text>
        </View>
      </View>

      {/* Category Picker Modal */}
      <CategoryPickerModal
        visible={showCategoryPicker}
        currentCategory={document?.category}
        onSelect={handleCategorySelect}
        onClose={() => setShowCategoryPicker(false)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    padding: 4,
  },
  backButtonText: {
    fontSize: 16,
    color: AppTheme.colors.dark,
  },
  deleteButton: {
    padding: 4,
  },
  deleteButtonText: {
    fontSize: 16,
    color: AppTheme.colors.gray,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 12,
  },
  shareButton: {
    padding: 4,
  },
  shareButtonText: {
    fontSize: 16,
    color: AppTheme.colors.primary,
  },
  iconButton: {
    padding: 8,
  },
  imageContainer: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 200,
    backgroundColor: "#f5f5f5",
  },
  documentImage: {
    borderRadius: 8,
  },
  infoContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  metaRow: {
    marginBottom: 12,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    color: "#333",
  },
  editIcon: {
    marginLeft: 6,
  },
  dateRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: "#666",
    width: 80,
  },
  dateValue: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  typeRow: {
    flexDirection: "row",
  },
  typeLabel: {
    fontSize: 14,
    color: "#666",
    width: 80,
  },
  typeValue: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
});
