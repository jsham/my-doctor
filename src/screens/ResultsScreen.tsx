import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { PresetSelector } from '../components/PresetSelector';
import { StatusBadge } from '../components/StatusBadge';
import { colors, layout } from '../theme';
import {
  PresetId,
  RedFlagResult,
  ScoredHospital,
  SymptomAnalysis,
} from '../types';

interface ResultsScreenProps {
  analysis: SymptomAnalysis;
  preset: PresetId;
  onChangePreset: (preset: PresetId) => void;
  openOnly: boolean;
  onToggleOpenOnly: () => void;
  results: ScoredHospital[];
  redFlag: RedFlagResult;
  onBack: () => void;
  onSelectHospital: (item: ScoredHospital) => void;
}

export function ResultsScreen({
  analysis,
  preset,
  onChangePreset,
  openOnly,
  onToggleOpenOnly,
  results,
  redFlag,
  onBack,
  onSelectHospital,
}: ResultsScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.backBtnText}>← 홈으로</Text>
          </Pressable>
          <Text style={styles.topTitle} numberOfLines={1}>
            {analysis.queryLabel}
          </Text>
          <View style={styles.countPill}>
            <Text style={styles.countText}>{results.length}곳</Text>
          </View>
        </View>

        <EmergencyBanner redFlag={redFlag} />

        <View style={styles.analysisCard}>
          <View style={styles.deptRow}>
            <Text style={styles.analysisLabel}>추천 진료과</Text>
            <View style={styles.tagWrap}>
              {analysis.primaryDepartments.map((dept, idx) => (
                <View key={dept} style={styles.primaryDeptPill}>
                  <Text style={styles.primaryDeptText}>
                    {idx + 1}순위 · {dept}
                  </Text>
                </View>
              ))}
              {analysis.secondaryDepartments.slice(0, 2).map((dept) => (
                <View key={dept} style={styles.secondaryDeptPill}>
                  <Text style={styles.secondaryDeptText}>{dept}</Text>
                </View>
              ))}
            </View>
          </View>

          {analysis.recommendedEquipment.length > 0 && (
            <View style={styles.deptRow}>
              <Text style={styles.analysisLabel}>참고 검사·장비</Text>
              <View style={styles.tagWrap}>
                {analysis.recommendedEquipment.map((eq) => (
                  <View key={eq} style={styles.equipPill}>
                    <Text style={styles.equipText}>{eq}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={styles.controlsCard}>
          <PresetSelector
            selected={preset}
            onSelect={onChangePreset}
            showDescription
          />

          <View style={styles.filterRow}>
            <Pressable
              onPress={onToggleOpenOnly}
              style={({ pressed }) => [
                styles.toggleBtn,
                openOnly && styles.toggleBtnActive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="switch"
              accessibilityState={{ checked: openOnly }}
            >
              <View
                style={[styles.checkbox, openOnly && styles.checkboxChecked]}
              >
                {openOnly && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text
                style={[
                  styles.toggleText,
                  openOnly && styles.toggleTextActive,
                ]}
              >
                지금 진료 가능한 곳만 보기 (진료중·마감임박)
              </Text>
            </Pressable>
          </View>
        </View>

        {results.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              현재 조건에 맞는 진료 중인 병원이 없습니다
            </Text>
            <Text style={styles.emptySubtitle}>
              아래 버튼을 눌러 점심시간·진료종료 병원까지 포함해 확인해 보세요.
            </Text>
            <Pressable
              onPress={onToggleOpenOnly}
              style={({ pressed }) => [
                styles.showAllBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.showAllBtnText}>전체 병원 보기</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {results.map((item) => {
              const { hospital } = item;
              return (
                <Pressable
                  key={hospital.id}
                  onPress={() => onSelectHospital(item)}
                  style={({ pressed }) => [
                    styles.hospitalCard,
                    pressed && styles.hospitalCardPressed,
                  ]}
                >
                  <View style={styles.cardTopRow}>
                    <StatusBadge status={hospital.status} />
                    <Text style={styles.distanceText}>
                      도보 {hospital.walkMinutes}분 ({hospital.distanceMeters}m)
                    </Text>
                  </View>

                  <View style={styles.hospitalHeader}>
                    <Text style={styles.hospitalName}>{hospital.name}</Text>
                    <View style={styles.deptBadge}>
                      <Text style={styles.deptBadgeText}>
                        {hospital.department}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.reasonBox}>
                    <Text style={styles.reasonLabel}>추천 사유</Text>
                    <Text style={styles.reasonText}>{item.oneLineReason}</Text>
                  </View>

                  <View style={styles.doctorRow}>
                    <View style={styles.doctorAvatar}>
                      <Text style={styles.doctorAvatarText}>
                        {hospital.doctor.name.slice(0, 1)}
                      </Text>
                    </View>
                    <View style={styles.doctorInfo}>
                      <Text style={styles.doctorName}>
                        {hospital.doctor.name} {hospital.doctor.title} ·{' '}
                        {hospital.doctor.specialty} (경력{' '}
                        {hospital.doctor.experienceYears}년)
                      </Text>
                      <Text style={styles.doctorEdu} numberOfLines={1}>
                        {hospital.doctor.education} · {hospital.doctor.training}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.arrivalText}>
                      {hospital.arrivalNotice}
                    </Text>
                    <Text style={styles.detailLink}>상세 보기 →</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            본 정보는 의학적 진단이 아닌 병원 탐색 보조 정보입니다. 병원 접수 가능 여부는 현장 상황에 따라 달라질 수 있으므로 방문 전 전화 확인을 권장합니다.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: layout.radiusMd,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  topTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  countPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: layout.radiusFull,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  analysisCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  deptRow: {
    gap: 6,
  },
  analysisLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  primaryDeptPill: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: layout.radiusFull,
  },
  primaryDeptText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  secondaryDeptPill: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: layout.radiusFull,
  },
  secondaryDeptText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  equipPill: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: layout.radiusSm,
  },
  equipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  controlsCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
  },
  filterRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  toggleBtn: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toggleBtnActive: {},
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  toggleTextActive: {
    color: colors.textPrimary,
  },
  list: {
    gap: 12,
  },
  hospitalCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusLg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 11,
  },
  hospitalCardPressed: {
    borderColor: colors.primary,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  hospitalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  hospitalName: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  deptBadge: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: layout.radiusSm,
  },
  deptBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  reasonBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: layout.radiusMd,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  reasonLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },
  reasonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
    lineHeight: 20,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  doctorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorAvatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  doctorInfo: {
    flex: 1,
    gap: 2,
  },
  doctorName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  doctorEdu: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    gap: 8,
  },
  arrivalText: {
    flex: 1,
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '600',
  },
  detailLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusLg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  showAllBtn: {
    minHeight: 46,
    paddingHorizontal: 20,
    backgroundColor: colors.primary,
    borderRadius: layout.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  showAllBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  disclaimerBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: layout.radiusMd,
    padding: 14,
  },
  disclaimerText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.85,
  },
});
