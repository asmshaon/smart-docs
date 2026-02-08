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
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { WebView } from "react-native-webview";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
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
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [showPdfFullscreen, setShowPdfFullscreen] = useState(false);
  const [showImageFullscreen, setShowImageFullscreen] = useState(false);
  const [imageZoom, setImageZoom] = useState(1);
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
      // Get image dimensions only for image files
      if (data.file_type === "image") {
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
      } else if (data.file_type === "pdf") {
        // Load PDF as base64 for WebView
        setLoadingPdf(true);
        try {
          const base64 = await FileSystem.readAsStringAsync(data.file_url, {
            encoding: FileSystem.EncodingType.Base64,
          });
          // Create HTML with PDF.js - single page for preview, all pages for fullscreen
          const html = `
            <!DOCTYPE html>
            <html>
              <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=10.0, user-scalable=yes">
                <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
                <style>
                  * { box-sizing: border-box; }
                  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: auto; background: #000; }
                  body { display: flex; flex-direction: column; align-items: center; padding-bottom: 32px; }
                  .pdf-page { max-width: 100%; height: auto; margin: 16px 0; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
                  #loading { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-family: sans-serif; font-size: 16px; z-index: 1000; }
                  #page-info { position: fixed; top: 70px; right: 16px; color: white; font-family: sans-serif; font-size: 14px; background: rgba(0,0,0,0.5); padding: 8px 12px; border-radius: 16px; z-index: 1000; }
                </style>
              </head>
              <body>
                <div id="loading">Loading PDF...</div>
                <div id="page-info"></div>
                <div id="pdf-container"></div>
                <script>
                  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                  const pdfData = atob('${base64}');
                  const loading = document.getElementById('loading');
                  const pageInfo = document.getElementById('page-info');
                  const container = document.getElementById('pdf-container');
                  const isFullscreen = window !== window.top;

                  const renderPage = async (pdf, pageNum) => {
                    const page = await pdf.getPage(pageNum);
                    const desiredWidth = isFullscreen ? window.innerWidth - 32 : window.innerWidth;
                    const viewportRaw = page.getViewport({scale: 1});
                    // Use higher scale (2x) for better text quality
                    const scale = (desiredWidth / viewportRaw.width) * 2;
                    const viewport = page.getViewport({scale: scale});

                    const canvas = document.createElement('canvas');
                    canvas.className = 'pdf-page';
                    const context = canvas.getContext('2d');
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    // Scale down with CSS for sharper display
                    canvas.style.width = '100%';
                    canvas.style.height = 'auto';

                    await page.render({canvasContext: context, viewport: viewport}).promise;
                    container.appendChild(canvas);
                  };

                  pdfjsLib.getDocument({data: pdfData}).promise.then(async pdf => {
                    loading.style.display = 'none';

                    // Render all pages for both preview and fullscreen
                    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                      await renderPage(pdf, pageNum);
                      if (!isFullscreen) {
                        pageInfo.textContent = pdf.numPages + (pdf.numPages === 1 ? ' page' : ' pages');
                      } else {
                        pageInfo.textContent = 'Page ' + pageNum + ' of ' + pdf.numPages;
                        window.scrollTo(0, document.body.scrollHeight);
                      }
                    }
                  }).catch(err => {
                    loading.textContent = 'Error loading PDF: ' + err.message;
                    console.error(err);
                  });
                </script>
              </body>
            </html>
          `;
          setPdfBase64(html);
        } catch (error) {
          Alert.alert("Error", "Failed to load PDF");
        } finally {
          setLoadingPdf(false);
        }
      }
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

  useEffect(() => {
    if (showImageFullscreen) {
      setImageZoom(1);
    }
  }, [showImageFullscreen]);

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
        {document.file_type === "pdf" ? (
          <>
            {loadingPdf ? (
              <View style={styles.pdfPreviewContainer}>
                <ActivityIndicator size="large" color={AppTheme.colors.primary} />
              </View>
            ) : pdfBase64 ? (
              <View style={styles.pdfPreviewContainer}>
                <WebView
                  source={{ html: pdfBase64 }}
                  style={styles.pdfPreview}
                  originWhitelist={["*"]}
                  scrollEnabled={true}
                  onError={() => console.log("WebView error")}
                />
                <TouchableOpacity
                  style={styles.expandIcon}
                  onPress={() => setShowPdfFullscreen(true)}
                >
                  <Ionicons name="expand" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.pdfPreviewContainer}>
                <Text style={styles.pdfPreviewIcon}>📄</Text>
                <Text style={styles.pdfPreviewText}>Failed to load PDF</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.imagePreviewContainer}>
            <Image
              source={{ uri: document.file_url }}
              style={[
                styles.documentImage,
                { width: imageSize.width, height: imageSize.height },
              ]}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={styles.expandIcon}
              onPress={() => setShowImageFullscreen(true)}
            >
              <Ionicons name="expand" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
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

      {/* Fullscreen PDF Modal */}
      <Modal
        visible={showPdfFullscreen}
        animationType="slide"
        onRequestClose={() => setShowPdfFullscreen(false)}
      >
        <View style={styles.fullscreenContainer}>
          <View style={styles.fullscreenHeader}>
            <TouchableOpacity
              onPress={() => setShowPdfFullscreen(false)}
              style={styles.fullscreenCloseButton}
            >
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.fullscreenTitle} numberOfLines={1}>
              {document?.title}
            </Text>
            <View style={styles.fullscreenActions}>
              <TouchableOpacity onPress={handleShare} style={styles.fullscreenActionButton}>
                <Ionicons name="share-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          {pdfBase64 && (
            <WebView
              source={{ html: pdfBase64 }}
              style={styles.fullscreenWebView}
              originWhitelist={["*"]}
              startInLoadingState={true}
              javaScriptEnabled={true}
              domStorageEnabled={true}
            />
          )}
        </View>
      </Modal>

      {/* Fullscreen Image Modal */}
      <Modal
        visible={showImageFullscreen}
        animationType="fade"
        onRequestClose={() => setShowImageFullscreen(false)}
      >
        <View style={styles.fullscreenContainer}>
          <View style={styles.fullscreenHeader}>
            <TouchableOpacity
              onPress={() => setShowImageFullscreen(false)}
              style={styles.fullscreenCloseButton}
            >
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.fullscreenTitle} numberOfLines={1}>
              {document?.title}
            </Text>
            <View style={styles.fullscreenActions}>
              <TouchableOpacity onPress={handleShare} style={styles.fullscreenActionButton}>
                <Ionicons name="share-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            style={styles.fullscreenImageContainer}
            activeOpacity={1}
            onPress={() => setImageZoom(imageZoom === 1 ? 2 : 1)}
          >
            <Image
              source={{ uri: document?.file_url }}
              style={[
                styles.fullscreenImage,
                {
                  transform: [{ scale: imageZoom }],
                },
              ]}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </Modal>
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
  imagePreviewContainer: {
    position: "relative",
    width: width - 32,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    overflow: "hidden",
  },
  pdfViewer: {
    width: width - 32,
    height: 500,
    backgroundColor: "#fff",
  },
  pdfPreviewContainer: {
    position: "relative",
    width: width - 32,
    height: 400,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    overflow: "hidden",
  },
  pdfPreview: {
    width: "100%",
    height: "100%",
    backgroundColor: "#fff",
  },
  pdfPreviewIcon: {
    fontSize: 64,
    marginBottom: 12,
  },
  pdfPreviewText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  expandIcon: {
    position: "absolute",
    bottom: 12,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AppTheme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  pdfLoading: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  pdfErrorContainer: {
    width: width - 32,
    height: 300,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
  },
  pdfErrorText: {
    fontSize: 16,
    color: "#666",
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
  fullscreenContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  fullscreenHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  fullscreenCloseButton: {
    padding: 4,
  },
  fullscreenTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginHorizontal: 12,
  },
  fullscreenActions: {
    flexDirection: "row",
    gap: 12,
  },
  fullscreenActionButton: {
    padding: 4,
  },
  fullscreenWebView: {
    flex: 1,
    backgroundColor: "#000",
    width: "100%",
  },
  fullscreenImage: {
    flex: 1,
    width: "100%",
    backgroundColor: "#000",
  },
  fullscreenImageContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
});
