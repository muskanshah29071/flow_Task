import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export default function ChoiceChip({ label, selected, onPress, compact = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.compactChip,
        selected && styles.selectedChip,
        pressed && styles.pressedChip,
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F3F5F9',
    borderWidth: 1,
    borderColor: '#D9DFEA',
    justifyContent: 'center',
  },
  compactChip: {
    minWidth: 72,
    alignItems: 'center',
  },
  selectedChip: {
    backgroundColor: '#17324D',
    borderColor: '#17324D',
  },
  pressedChip: {
    opacity: 0.8,
  },
  label: {
    color: '#213547',
    fontSize: 14,
    fontWeight: '600',
  },
  selectedLabel: {
    color: '#FFFFFF',
  },
});
