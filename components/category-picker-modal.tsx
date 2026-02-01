/**
 * Category picker modal component
 */

import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DOCUMENT_CATEGORIES } from '@/constants/config';
import { AppTheme } from '@/constants/theme';

interface CategoryPickerModalProps {
  visible: boolean;
  currentCategory?: string;
  onSelect: (category: string) => void;
  onClose: () => void;
}

export function CategoryPickerModal({
  visible,
  currentCategory,
  onSelect,
  onClose,
}: CategoryPickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Select Category</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={AppTheme.colors.gray} />
            </TouchableOpacity>
          </View>

          {/* Categories List */}
          <ScrollView style={styles.list}>
            {DOCUMENT_CATEGORIES.map((category) => {
              const isSelected = category.name === currentCategory;
              return (
                <TouchableOpacity
                  key={category.name}
                  style={[styles.item, isSelected && styles.itemSelected]}
                  onPress={() => {
                    onSelect(category.name);
                    onClose();
                  }}
                >
                  <Text style={styles.itemIcon}>{category.icon}</Text>
                  <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
                    {category.name}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark" size={20} color={AppTheme.colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  list: {
    paddingVertical: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemSelected: {
    backgroundColor: '#FFF5F5',
  },
  itemIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  itemText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  itemTextSelected: {
    color: AppTheme.colors.primary,
    fontWeight: '600',
  },
});
