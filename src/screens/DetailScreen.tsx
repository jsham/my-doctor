import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBadge } from '../components/StatusBadge';
import { SymptomSummaryModal } from '../components/SymptomSummaryModal';
import { colors, layout } from '../theme';
import { ScoredHospital } from '../types';

interface DetailScreenProps {
  item: ScoredHospital;
  symptomLabel: string;
  onBack: () => void;
}

const CHECKLIST_ITEMS = [
  '신분증 또는 모바일 건강보험증 지참',
  '현재 복용 중인 약 이름·복용 시각 확인',
  '약물·음식 알레르기 여부 확인',
];

export function DetailScreen({
  item,
  symptomLabel,
  onBack,
}: DetailScreenProps) {
  const { hospital, detailReasons } = item;
  const { doctor } = hospital;
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [summaryVisible, setSummaryVisible] = useState(false);

  const toggleCheck = (index: number) => {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleCall = () => {
    Linking.openURL(`tel:${hospital.phone.replace(/[^0-9]/g, '')}`).catch(
      () => {}
    );
  };

  const handleDirections = () => {
    const encoded = encodeURIComponent(`${hospital.name} ${hospital.address}`);
    Linking.openURL(`https://map.naver.com/p/search/${encoded}`).catch(
      () => {}
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Pressable
              onPress={onBack}
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backBtnText}>← 추천 목록</Text>
            </Pressable>
            <Text style={styles.topTitle} numberOfLines={1}>
              병원 · 의사 상세
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.statusRow}>
              <StatusBadge status={hospital.status} />
              <Text style={styles.statusDetail}>{hospital.statusDetail}</Text>
            </View>

            <Text style={styles.hospitalName}>{hospital.name}</Text>
            <Text style={styles.departmentLine}>
              {hospital.department}
              {hospital.subDepartments && hospital.subDepartments.length > 0
                ? ` · ${hospital.subDepartments.join(', ')}`
                : ''}
            </Text>

            <View style={styles.metaList}>
              <Text style={styles.metaText}>
                위치: {hospital.address} (도보 {hospital.walkMinutes}분 ·{' '}
                {hospital.distanceMeters}m)
              </Text>
              <Text style={styles.metaText}>전화: {hospital.phone}</Text>
              <Text style={styles.arrivalHighlight}>
                도착 안내: {hospital.arrivalNotice}
              </Text>
            </View>
          </View>

          <View style={styles.reasonCard}>
            <Text style={styles.reasonCardTitle}>이 병원을 추천한 이유</Text>
            {detailReasons.map((reason) => (
              <Text key={reason} style={styles.reasonBullet}>
                • {reason}
              </Text>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>진료 시간 및 보유 장비</Text>
            <View style={styles.hoursGrid}>
              <View style={styles.hoursRow}>
                <Text style={styles.hoursLabel}>평일 진료</Text>
                <Text style={styles.hoursValue}>{hospital.hours.weekday}</Text>
              </View>
              <View style={styles.hoursRow}>
                <Text style={styles.hoursLabel}>토요일</Text>
                <Text style={styles.hoursValue}>{hospital.hours.saturday}</Text>
              </View>
              <View style={styles.hoursRow}>
                <Text style={styles.hoursLabel}>점심시간</Text>
                <Text style={styles.hoursValue}>{hospital.hours.lunch}</Text>
              </View>
              <View style={styles.hoursRow}>
                <Text style={styles.hoursLabel}>접수 마감</Text>
                <Text style={styles.hoursValue}>
                  {hospital.hours.receptionCutoff}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.subLabel}>주요 보유 장비 · 검사</Text>
            <View style={styles.tagWrap}>
              {hospital.equipment.map((eq) => (
                <View key={eq} style={styles.tag}>
                  <Text style={styles.tagText}>{eq}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.doctorHeaderRow}>
              <Text style={styles.sectionTitle}>대표 의료진 객관 경력</Text>
              <Text style={styles.verifiedBadge}>
                확인일 {doctor.verifiedDate}
              </Text>
            </View>

            <View style={styles.doctorTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {doctor.name.slice(0, 1)}
                </Text>
              </View>
              <View style={styles.doctorTopInfo}>
                <Text style={styles.doctorName}>
                  {doctor.name} {doctor.title}
                </Text>
                <Text style={styles.doctorSpecialty}>
                  {doctor.specialty}
                  {doctor.subspecialty ? ` · ${doctor.subspecialty}` : ''} ·
                  임상 경력 {doctor.experienceYears}년
                </Text>
              </View>
            </View>

            <View style={styles.careerBlock}>
              <Text style={styles.careerItem}>• 학력: {doctor.education}</Text>
              <Text style={styles.careerItem}>• 수련: {doctor.training}</Text>
              {doctor.careerHighlights.map((highlight) => (
                <Text key={highlight} style={styles.careerItem}>
                  • {highlight}
                </Text>
              ))}
              <Text style={styles.careerItem}>
                • 학술 활동: 관련 논문 {doctor.publicationsCount}편 확인
              </Text>
            </View>

            <Text style={styles.subLabel}>세부 진료 분야</Text>
            <View style={styles.tagWrap}>
              {doctor.focusAreas.map((area) => (
                <View key={area} style={styles.focusTag}>
                  <Text style={styles.focusTagText}>{area}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sourceBox}>
              <Text style={styles.sourceText}>
                출처: {doctor.sourceName} (최종 확인: {doctor.verifiedDate})
              </Text>
              <Text style={styles.sourceNote}>
                별점·서열화 없이 객관적 자격과 경력 정보만 표기하며, 의료진 본인 요청 시 즉시 정정·비공개 처리됩니다.
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>진료 전 3초 체크리스트</Text>
            {CHECKLIST_ITEMS.map((label, idx) => {
              const isDone = Boolean(checked[idx]);
              return (
                <Pressable
                  key={label}
                  onPress={() => toggleCheck(idx)}
                  style={styles.checkRow}
                >
                  <View
                    style={[styles.checkbox, isDone && styles.checkboxChecked]}
                  >
                    {isDone && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text
                    style={[styles.checkText, isDone && styles.checkTextDone]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.legalCard}>
            <Text style={styles.legalTitle}>의료법 안내</Text>
            <Text style={styles.legalText}>
              본 정보는 의학적 진단이 아닌 병원 탐색 보조 정보입니다. 정확한 진단과 치료는 반드시 의료기관에서 의료진과 상담하시기 바랍니다.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBarWrapper}>
        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleCall}
            style={({ pressed }) => [
              styles.secondaryAction,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryActionText}>전화하기</Text>
          </Pressable>

          <Pressable
            onPress={handleDirections}
            style={({ pressed }) => [
              styles.secondaryAction,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryActionText}>길찾기</Text>
          </Pressable>

          <Pressable
            onPress={() => setSummaryVisible(true)}
            style={({ pressed }) => [
              styles.primaryAction,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryActionText}>내 증상 카드</Text>
          </Pressable>
        </View>
      </View>

      <SymptomSummaryModal
        visible={summaryVisible}
        onClose={() => setSummaryVisible(false)}
        symptomLabel={symptomLabel}
        hospitalName={hospital.name}
        department={hospital.department}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 100,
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
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusLg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusDetail: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  hospitalName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  departmentLine: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    marginTop: -6,
  },
  metaList: {
    gap: 5,
    paddingTop: 4,
  },
  metaText: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  arrivalHighlight: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
    marginTop: 2,
  },
  reasonCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: layout.radiusLg,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    padding: 16,
    gap: 8,
  },
  reasonCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  reasonBullet: {
    fontSize: 14,
    color: colors.primaryDark,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  hoursGrid: {
    gap: 8,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  hoursLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
    minWidth: 72,
  },
  hoursValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: layout.radiusSm,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  doctorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  verifiedBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  doctorTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  doctorTopInfo: {
    flex: 1,
    gap: 3,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  doctorSpecialty: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  careerBlock: {
    backgroundColor: colors.background,
    borderRadius: layout.radiusMd,
    padding: 14,
    gap: 6,
  },
  careerItem: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 21,
  },
  focusTag: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: layout.radiusFull,
  },
  focusTagText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  sourceBox: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    gap: 4,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  sourceNote: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 40,
  },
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
  checkText: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  checkTextDone: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  legalCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 4,
  },
  legalTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  legalText: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
  },
  bottomBarWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bottomBar: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    flexDirection: 'row',
    gap: 8,
  },
  secondaryAction: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: layout.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryActionText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  primaryAction: {
    flex: 1.3,
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: layout.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
