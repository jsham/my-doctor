import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { NEARBY_EMERGENCY_HOSPITALS } from '../data/mockData';
import { colors, layout } from '../theme';
import { RedFlagResult } from '../types';

interface EmergencyBannerProps {
  redFlag: RedFlagResult;
}

export function EmergencyBanner({ redFlag }: EmergencyBannerProps) {
  const [showErs, setShowErs] = useState(true);

  if (!redFlag.isEmergency) {
    return null;
  }

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone.replace(/[^0-9]/g, '')}`).catch(() => {});
  };

  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.headerRow}>
        <Text style={styles.badge}>응급 안전 안내</Text>
        <Text style={styles.detectedText}>
          감지: {redFlag.matchedKeywords.join(', ')}
        </Text>
      </View>

      <Text style={styles.title}>
        즉시 119 신고 또는 가까운 응급실 방문이 필요할 수 있습니다
      </Text>
      <Text style={styles.body}>{redFlag.guidance}</Text>

      <View style={styles.actionRow}>
        <Pressable
          onPress={() => handleCall('119')}
          style={({ pressed }) => [
            styles.call119Btn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.call119Text}>119 바로 전화하기</Text>
        </Pressable>

        <Pressable
          onPress={() => setShowErs((prev) => !prev)}
          style={({ pressed }) => [
            styles.erToggleBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.erToggleText}>
            {showErs ? '주변 응급실 접기' : '가까운 24시 응급실 보기'}
          </Text>
        </Pressable>
      </View>

      {showErs && (
        <View style={styles.erList}>
          {NEARBY_EMERGENCY_HOSPITALS.map((er) => (
            <View key={er.id} style={styles.erCard}>
              <View style={styles.erInfo}>
                <Text style={styles.erName}>{er.name}</Text>
                <Text style={styles.erMeta}>
                  {er.distanceText} · {er.address}
                </Text>
                <Text style={styles.erNote}>{er.note}</Text>
              </View>
              <Pressable
                onPress={() => handleCall(er.phone)}
                style={({ pressed }) => [
                  styles.erCallBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.erCallText}>전화</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.emergencyBg,
    borderWidth: 1.5,
    borderColor: colors.emergencyBorder,
    borderRadius: layout.radiusLg,
    padding: 16,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: colors.emergency,
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: layout.radiusFull,
    overflow: 'hidden',
  },
  detectedText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.emergencyDark,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.emergencyDark,
    lineHeight: 24,
  },
  body: {
    fontSize: 14,
    color: '#7F1D1D',
    lineHeight: 21,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  call119Btn: {
    minHeight: 48,
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.emergency,
    borderRadius: layout.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  call119Text: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  erToggleBtn: {
    minHeight: 48,
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.emergencyBorder,
    borderRadius: layout.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  erToggleText: {
    color: colors.emergencyDark,
    fontSize: 14,
    fontWeight: '700',
  },
  erList: {
    gap: 8,
    marginTop: 4,
  },
  erCard: {
    backgroundColor: colors.white,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  erInfo: {
    flex: 1,
    gap: 3,
  },
  erName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  erMeta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  erNote: {
    fontSize: 12,
    color: colors.emergencyDark,
    fontWeight: '600',
  },
  erCallBtn: {
    minHeight: 40,
    minWidth: 56,
    backgroundColor: colors.emergencyBg,
    borderWidth: 1,
    borderColor: colors.emergencyBorder,
    borderRadius: layout.radiusSm,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  erCallText: {
    color: colors.emergencyDark,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
