/**
 * Documents list screen for Personal Docs
 */

import { ThemedView } from "@/components/themed-view";
import { DOCUMENT_CATEGORIES } from "@/constants/config";
import { AppTheme } from "@/constants/theme";
import { documentService } from "@/lib/services";
import type { Document } from "@/types/document";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export function DocumentsScreen() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fetchDocuments = async () => {
    const { data, error } = await documentService.getDocuments();

    if (error) {
      Alert.alert("Error", error);
    } else if (data) {
      setDocuments(data);
      applyFilters(data, searchQuery, selectedCategory);
    }

    setLoading(false);
    setRefreshing(false);
  };

  const applyFilters = (
    docs: Document[],
    query: string,
    category: string | null,
  ) => {
    let filtered = docs;

    if (category) {
      filtered = filtered.filter((d) => d.category === category);
    }

    if (query) {
      filtered = filtered.filter((d) =>
        d.title.toLowerCase().includes(query.toLowerCase()),
      );
    }

    setFilteredDocuments(filtered);
  };

  useEffect(() => {
    applyFilters(documents, searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  useFocusEffect(
    useCallback(() => {
      fetchDocuments();
    }, []),
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDocuments();
  };

  const handleDelete = (id: string) => {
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
              fetchDocuments();
            }
          },
        },
      ],
    );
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

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>My Documents</Text>
          <TouchableOpacity
            onPress={() => router.push('/settings' as any)}
            style={styles.iconButton}
          >
            <Ionicons
              name="settings-outline"
              size={24}
              color={AppTheme.colors.gray}
            />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <TextInput
          style={styles.searchInput}
          placeholder="Search documents..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
        >
          <TouchableOpacity
            style={[
              styles.categoryChip,
              !selectedCategory && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text
              style={[
                styles.categoryText,
                !selectedCategory && styles.categoryTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
          {DOCUMENT_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.name}
              style={[
                styles.categoryChip,
                selectedCategory === cat.name && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat.name)}
            >
              <Text style={styles.categoryIcon}>{cat.icon}</Text>
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat.name && styles.categoryTextActive,
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Documents List */}
      {filteredDocuments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📁</Text>
          <Text style={styles.emptyText}>No documents found</Text>
          <Text style={styles.emptySubtext}>
            {searchQuery || selectedCategory
              ? "Try adjusting your filters"
              : "Tap + to upload your first document"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredDocuments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.documentCard}
              onPress={() => router.push(`/document/${item.id}`)}
              onLongPress={() => handleDelete(item.id)}
            >
              {item.file_type === "pdf" ? (
                <View style={styles.documentThumbnail}>
                  <Text style={styles.pdfThumbnailIcon}>📄</Text>
                  <Text style={styles.pdfThumbnailText}>PDF</Text>
                </View>
              ) : (
                <Image
                  source={{ uri: item.file_url }}
                  style={styles.documentThumbnail}
                />
              )}
              <View style={styles.documentInfo}>
                <Text style={styles.documentTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.documentMeta}>
                  <Text style={styles.categoryBadge}>
                    {getCategoryIcon(item.category)}{" "}
                    {item.category ?? "Uncategorized"}
                  </Text>
                  <Text style={styles.documentDate}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/upload")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  iconButton: {
    padding: 8,
  },
  searchInput: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    color: "#000",
  },
  categoriesScroll: {
    marginBottom: 4,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  categoryChipActive: {
    backgroundColor: AppTheme.colors.primary,
    borderColor: AppTheme.colors.primary,
  },
  categoryIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  categoryText: {
    fontSize: 14,
    color: "#333",
  },
  categoryTextActive: {
    color: "#fff",
  },
  listContent: {
    padding: 16,
  },
  documentCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  documentThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  pdfThumbnailIcon: {
    fontSize: 36,
    marginBottom: 4,
  },
  pdfThumbnailText: {
    fontSize: 14,
    fontWeight: "600",
    color: AppTheme.colors.primary,
  },
  documentInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  documentMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryBadge: {
    fontSize: 12,
    color: "#666",
  },
  documentDate: {
    fontSize: 12,
    color: "#999",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: AppTheme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  fabIcon: {
    fontSize: 28,
    color: "#fff",
    fontWeight: "300",
  },
});
