import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { PresetSelector } from '../components/PresetSelector';
import { SYMPTOM_CARDS } from '../data/mockData';
import { colors, layout } from '../theme';
import { PresetId, RedFlagResult, SymptomCard } from '../types';

interface HomeScreenProps {
  query: string;
  onChangeQuery: (text: string) => void;
  preset: PresetId;
  onChangePreset: (preset: PresetId) => void;
  redFlag: RedFlagResult;
  onSubmitSearch: () => void;
  onSelectCard: (card: SymptomCard) => void;
}

const QUICK_EXAMPLES = [
  '목이 붓고 열이 나요',
  '어금니가 욱신거려요',
  '흉통과 호흡곤란',
];

export function HomeScreen({
  query,
  onChangeQuery,
  preset,
  onChangePreset,
  redFlag,
  onSubmitSearch,
  onSelectCard,
}: HomeScreenProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 640;

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.brandGroup}>
            <View style={styles.brandDot} />
            <Text style={styles.brandName}>my-doctor</Text>
          </View>
          <View style={styles.locationPill}>
            <Text style={styles.locationText}>서울 강남구 역삼동 · 현위치</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>어디가 불편하신가요?</Text>
          <Text style={styles.heroSubtitle}>
            증상을 입력하거나 대표 카드를 누르면, 지금 갈 수 있고 믿을 수 있는 주변 병원과 의사를 바로 추천해 드립니다.
          </Text>
        </View>

        <EmergencyBanner redFlag={redFlag} />

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>자유 증상 입력</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={query}
              onChangeText={onChangeQuery}
              onSubmitEditing={onSubmitSearch}
              returnKeyType="search"
              placeholder="예: 어제부터 목이 아프고 열이 나요 (흉통·호흡곤란 시 응급 안내)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              accessibilityLabel="증상 입력창"
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => onChangeQuery('')}
                style={styles.clearBtn}
                accessibilityLabel="입력 지우기"
              >
                <Text style={styles.clearBtnText}>지우기</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.exampleRow}>
            <Text style={styles.examplePrefix}>빠른 예시:</Text>
            {QUICK_EXAMPLES.map((example) => (
              <Pressable
                key={example}
                onPress={() => onChangeQuery(example)}
                style={({ pressed }) => [
                  styles.exampleChip,
                  example.includes('흉통') && styles.exampleChipEmergency,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.exampleChipText,
                    example.includes('흉통') && styles.exampleChipEmergencyText,
                  ]}
                >
                  {example}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>추천 우선순위 프리셋</Text>
          <PresetSelector selected={preset} onSelect={onChangePreset} />

          <Pressable
            onPress={onSubmitSearch}
            disabled={redFlag.isEmergency}
            style={({ pressed }) => [
              styles.primaryBtn,
              redFlag.isEmergency && styles.primaryBtnDisabled,
              pressed && !redFlag.isEmergency && styles.pressed,
            ]}
          >
            <Text style={styles.primaryBtnText}>
              {redFlag.isEmergency
                ? '응급 증상 감지 — 상단 119/응급실 안내를 우선 확인하세요'
                : query.trim()
                  ? '입력한 증상으로 맞춤 병원 찾기'
                  : '내 주변 추천 병원 바로 보기'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>주요 병명 · 대표 증상 원탭 추천</Text>
          <Text style={styles.sectionHint}>1탭으로 즉시 진료과·병원 추천</Text>
        </View>

        <View style={styles.grid}>
          {SYMPTOM_CARDS.map((card) => (
            <Pressable
              key={card.id}
              onPress={() => onSelectCard(card)}
              style={({ pressed }) => [
                styles.symptomCard,
                isWide ? styles.symptomCardWide : styles.symptomCardMobile,
                pressed && styles.symptomCardPressed,
              ]}
            >
              <View style={styles.deptTag}>
                <Text style={styles.deptTagText}>
                  {card.primaryDepartments[0]}
                </Text>
              </View>
              <Text style={styles.symptomTitle}>{card.title}</Text>
              <Text style={styles.symptomSubtitle}>{card.subtitle}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.footerDisclaimer}>
          <Text style={styles.footerTitle}>비로그인 즉시 탐색 · 광고 없는 객관 추천</Text>
          <Text style={styles.footerText}>
            본 정보는 의학적 진단이 아닌 병원 탐색 보조 정보입니다. 별점·순위 대신 전문의 자격과 객관적 경력 출처를 기준으로 안내합니다.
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
    paddingVertical: 20,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primaryDark,
    letterSpacing: -0.3,
  },
  locationPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: layout.radiusFull,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  hero: {
    gap: 6,
    paddingTop: 2,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusLg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: layout.radiusMd,
    paddingHorizontal: 14,
    minHeight: 52,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: 12,
  },
  clearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  exampleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  examplePrefix: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginRight: 2,
  },
  exampleChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: layout.radiusFull,
  },
  exampleChipEmergency: {
    backgroundColor: colors.emergencyBg,
    borderWidth: 1,
    borderColor: colors.emergencyBorder,
  },
  exampleChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  exampleChipEmergencyText: {
    color: colors.emergencyDark,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  primaryBtn: {
    minHeight: 52,
    backgroundColor: colors.primary,
    borderRadius: layout.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 4,
  },
  primaryBtnDisabled: {
    backgroundColor: colors.textMuted,
  },
  primaryBtnText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  sectionHint: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  symptomCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    minHeight: 108,
    justifyContent: 'space-between',
    gap: 6,
  },
  symptomCardMobile: {
    width: '48.4%',
  },
  symptomCardWide: {
    width: '23.8%',
  },
  symptomCardPressed: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  deptTag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: layout.radiusFull,
  },
  deptTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  symptomTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  symptomSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
  footerDisclaimer: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: layout.radiusMd,
    padding: 14,
    gap: 4,
    marginTop: 4,
  },
  footerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  footerText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.85,
  },
});
