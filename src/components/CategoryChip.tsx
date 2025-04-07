import React from 'react';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';

interface CategoryChipProps {
  icon?: React.ReactNode;
  label: string;
  active?: boolean;
}

const CategoryChip: React.FC<CategoryChipProps> = ({ icon, label, active }) => {
  return (
    <TouchableOpacity style={[styles.chip, active && styles.activeChip]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#eee',
    borderRadius: 20,
    marginRight: 8,
  },
  activeChip: {
    backgroundColor: '#a78bfa',
  },
  iconContainer: {
    marginRight: 6,
  },
  label: {
    color: '#333',
    fontWeight: '500',
  },
  activeLabel: {
    color: '#fff',
  },
});

export default CategoryChip;
