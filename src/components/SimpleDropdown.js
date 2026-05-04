import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export default function SimpleDropdown({ label, value, placeholder, options, onChange }) {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find((o) => o.value === value)?.label ?? '';

  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.trigger, pressed && styles.triggerPressed]}
      >
        <Text style={value ? styles.triggerText : styles.placeholder}>{selectedLabel || placeholder}</Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet} onStartShouldSetResponder={() => true}>
            <Text style={styles.sheetTitle}>{label || 'Choose an option'}</Text>
            {options.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.optionRow,
                  opt.value === value && styles.optionRowSelected,
                  pressed && styles.optionRowPressed,
                ]}
              >
                <Text style={[styles.optionText, opt.value === value && styles.optionTextSelected]}>{opt.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  label: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  trigger: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D9E1EC',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  triggerPressed: {
    opacity: 0.92,
  },
  triggerText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  placeholder: {
    color: '#94A3B8',
    fontSize: 15,
    flex: 1,
  },
  chevron: {
    color: '#64748B',
    fontSize: 14,
    marginLeft: 8,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 8,
    maxHeight: '70%',
  },
  sheetTitle: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  optionRow: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
  },
  optionRowSelected: {
    backgroundColor: '#EEF6FF',
  },
  optionRowPressed: {
    opacity: 0.9,
  },
  optionText: {
    fontSize: 15,
    color: '#334155',
    fontWeight: '600',
  },
  optionTextSelected: {
    color: '#17324D',
  },
});
