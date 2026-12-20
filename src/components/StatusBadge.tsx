import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, layout } from '../theme';
import { ClinicStatus } from '../types';

interface StatusBadgeProps {
  status: ClinicStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  ClinicStatus,
  { label: string; symbol: string; color: string; bg: string }
> = {
  open: {
    label: '진료중',
    symbol: '●',
    color: colors.statusOpen,
    bg: colors.statusOpenBg,
  },
  closing_soon: {
    label: '마감임박',
    symbol: '⏱',
    color: colors.statusClosingSoon,
    bg: colors.statusClosingSoonBg,
  },
  lunch: {
    label: '점심시간',
    symbol: '◐',
    color: colors.statusLunch,
    bg: colors.statusLunchBg,
  },
  closed: {
    label: '진료종료',
    symbol: '○',
    color: colors.statusClosed,
    bg: colors.statusClosedBg,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.bg },
        compact && styles.compact,
      ]}
    >
      <Text style={[styles.text, { color: meta.color }]}>
        {meta.symbol} {meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: layout.radiusFull,
  },
  compact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
  },
});
