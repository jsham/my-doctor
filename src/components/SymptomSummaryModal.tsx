import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, layout } from '../theme';

interface SymptomSummaryModalProps {
  visible: boolean;
  onClose: () => void;
  symptomLabel: string;
  hospitalName: string;
  department: string;
}

export function SymptomSummaryModal({
  visible,
  onClose,
  symptomLabel,
  hospitalName,
  department,
}: SymptomSummaryModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>진료실 보여주기 모드</Text>
              <Text style={styles.title}>내 증상 요약 카드</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>닫기</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <View style={styles.block}>
              <Text style={styles.blockLabel}>방문 예정 병원 · 진료과</Text>
              <Text style={styles.blockValue}>
                {hospitalName} ({department})
              </Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.blockLabel}>주요 증상</Text>
              <Text style={styles.blockHighlight}>{symptomLabel}</Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.blockLabel}>진료 전 메모 (예시)</Text>
              <Text style={styles.blockText}>
                • 증상 시작 시점: 어제 저녁부터 점차 심해짐{'\n'}
                • 현재 복용 중인 약: 없음 (해열·진통제 복용 시 시간 기록){'\n'}
                • 약물 알레르기 여부: 특이사항 없음
              </Text>
            </View>

            <Text style={styles.notice}>
              진료실에서 의사에게 이 화면을 그대로 보여주시면 증상을 빠뜨리지 않고 전달할 수 있습니다.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '85%',
    backgroundColor: colors.white,
    borderRadius: layout.radiusLg,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryBorder,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
    marginTop: 2,
  },
  closeBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: layout.radiusFull,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  body: {
    padding: 20,
    gap: 16,
  },
  block: {
    backgroundColor: colors.background,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
  },
  blockLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
  },
  blockValue: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  blockHighlight: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.primaryDark,
    lineHeight: 30,
  },
  blockText: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 25,
  },
  notice: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.85,
  },
});
