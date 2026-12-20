import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRESET_OPTIONS } from '../data/mockData';
import { colors, layout } from '../theme';
import { PresetId } from '../types';

interface PresetSelectorProps {
  selected: PresetId;
  onSelect: (preset: PresetId) => void;
  showDescription?: boolean;
}

export function PresetSelector({
  selected,
  onSelect,
  showDescription = true,
}: PresetSelectorProps) {
  const activeOption =
    PRESET_OPTIONS.find((p) => p.id === selected) ?? PRESET_OPTIONS[0];

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {PRESET_OPTIONS.map((option) => {
          const isSelected = option.id === selected;
          return (
            <Pressable
              key={option.id}
              onPress={() => onSelect(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.chip,
                isSelected && styles.chipSelected,
                pressed && styles.chipPressed,
              ]}
            >
              <Text
                style={[
                  styles.chipLabel,
                  isSelected && styles.chipLabelSelected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {showDescription && (
        <Text style={styles.description}>{activeOption.shortDesc}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: layout.radiusFull,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: {
    opacity: 0.85,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipLabelSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: 2,
  },
});
