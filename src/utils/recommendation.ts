import {
  PRESET_OPTIONS,
  RED_FLAG_RULES,
  SYMPTOM_CARDS,
} from '../data/mockData';
import {
  ClinicStatus,
  Department,
  Hospital,
  PresetId,
  RedFlagResult,
  ScoredHospital,
  SymptomAnalysis,
  SymptomCard,
} from '../types';

export function detectRedFlag(query: string): RedFlagResult {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { isEmergency: false, matchedKeywords: [], guidance: '' };
  }

  const matchedLabels = new Set<string>();
  for (const rule of RED_FLAG_RULES) {
    if (normalized.includes(rule.keyword)) {
      matchedLabels.add(rule.label);
    }
  }

  const matchedKeywords = Array.from(matchedLabels);
  if (matchedKeywords.length === 0) {
    return { isEmergency: false, matchedKeywords: [], guidance: '' };
  }

  return {
    isEmergency: true,
    matchedKeywords,
    guidance:
      '입력하신 증상은 즉각적인 응급 평가가 필요할 수 있는 위험 신호입니다. 일반 의원 탐색보다 119 신고 또는 가까운 24시 응급실 방문을 우선 권장합니다.',
  };
}

export function analyzeSymptom(
  query: string,
  selectedCard?: SymptomCard | null
): SymptomAnalysis {
  if (selectedCard) {
    return {
      queryLabel: selectedCard.title,
      primaryDepartments: selectedCard.primaryDepartments,
      secondaryDepartments: selectedCard.secondaryDepartments,
      recommendedEquipment: selectedCard.equipmentTags,
      matchedKeywords: [selectedCard.title],
      isDefaultAll: false,
    };
  }

  const trimmed = query.trim();
  if (!trimmed) {
    return {
      queryLabel: '주변 전체 병원',
      primaryDepartments: ['내과', '이비인후과'],
      secondaryDepartments: ['소화기내과', '정형외과', '피부과', '치과', '신경과', '소아청소년과'],
      recommendedEquipment: [],
      matchedKeywords: [],
      isDefaultAll: true,
    };
  }

  const lower = trimmed.toLowerCase();
  const primarySet = new Set<Department>();
  const secondarySet = new Set<Department>();
  const equipmentSet = new Set<string>();
  const matchedKeywords: string[] = [];

  for (const card of SYMPTOM_CARDS) {
    const hits = card.keywords.filter((kw) => lower.includes(kw));
    if (hits.length > 0) {
      matchedKeywords.push(...hits);
      card.primaryDepartments.forEach((d) => primarySet.add(d));
      card.secondaryDepartments.forEach((d) => secondarySet.add(d));
      card.equipmentTags.forEach((eq) => equipmentSet.add(eq));
    }
  }

  if (lower.includes('아이') || lower.includes('소아') || lower.includes('아기') || lower.includes('어린이')) {
    primarySet.add('소아청소년과');
  }

  if (primarySet.size === 0) {
    primarySet.add('내과');
    secondarySet.add('이비인후과');
    secondarySet.add('정형외과');
  }

  const primaryDepartments = Array.from(primarySet);
  const secondaryDepartments = Array.from(secondarySet).filter(
    (d) => !primarySet.has(d)
  );

  return {
    queryLabel: trimmed,
    primaryDepartments,
    secondaryDepartments,
    recommendedEquipment: Array.from(equipmentSet).slice(0, 4),
    matchedKeywords: Array.from(new Set(matchedKeywords)),
    isDefaultAll: false,
  };
}

function getStatusScore(status: ClinicStatus): number {
  switch (status) {
    case 'open':
      return 100;
    case 'closing_soon':
      return 74;
    case 'lunch':
      return 48;
    case 'closed':
      return 10;
  }
}

function getDistanceScore(distanceMeters: number): number {
  const clamped = Math.min(Math.max(distanceMeters, 100), 1200);
  return Math.round(((1200 - clamped) / 1100) * 100);
}

function getSymptomScore(hospital: Hospital, analysis: SymptomAnalysis): number {
  if (analysis.isDefaultAll) {
    return 80;
  }

  let deptScore = 25;
  if (analysis.primaryDepartments.includes(hospital.department)) {
    deptScore = 92;
  } else if (
    hospital.subDepartments?.some((d) => analysis.primaryDepartments.includes(d))
  ) {
    deptScore = 80;
  } else if (analysis.secondaryDepartments.includes(hospital.department)) {
    deptScore = 68;
  }

  const equipmentMatches = analysis.recommendedEquipment.filter((eq) =>
    hospital.equipment.includes(eq)
  ).length;
  const equipmentBonus = Math.min(equipmentMatches * 4, 8);

  return Math.min(100, deptScore + equipmentBonus);
}

function buildOneLineReason(
  hospital: Hospital,
  analysis: SymptomAnalysis,
  presetId: PresetId
): string {
  const statusPhrase =
    hospital.status === 'open'
      ? '지금 바로 진료 가능'
      : hospital.status === 'closing_soon'
        ? '접수 마감 임박'
        : hospital.status === 'lunch'
          ? '14:00 진료 재개'
          : '내일 오전 진료 시작';

  if (presetId === 'urgent') {
    return `도보 ${hospital.walkMinutes}분(${hospital.distanceMeters}m) · ${statusPhrase} · ${hospital.department} 진료`;
  }

  if (presetId === 'doctor') {
    const sub = hospital.doctor.subspecialty
      ? `${hospital.doctor.subspecialty}`
      : hospital.doctor.specialty;
    return `${sub}(경력 ${hospital.doctor.experienceYears}년) · ${hospital.doctor.training.split(' ')[0]} 수련`;
  }

  const matchedEquip = analysis.recommendedEquipment.find((eq) =>
    hospital.equipment.includes(eq)
  );
  if (matchedEquip) {
    return `${hospital.doctor.specialty}(${hospital.doctor.experienceYears}년) · ${matchedEquip} 보유 · 도보 ${hospital.walkMinutes}분`;
  }

  return `${hospital.doctor.specialty}(${hospital.doctor.experienceYears}년) · 도보 ${hospital.walkMinutes}분 · ${statusPhrase}`;
}

function buildDetailReasons(
  hospital: Hospital,
  analysis: SymptomAnalysis
): string[] {
  const reasons: string[] = [];

  if (!analysis.isDefaultAll) {
    if (analysis.primaryDepartments.includes(hospital.department)) {
      reasons.push(
        `'${analysis.queryLabel}' 증상에 1순위로 매핑된 ${hospital.department} 전문 진료기관입니다.`
      );
    } else {
      reasons.push(
        `'${analysis.queryLabel}' 관련 연관 진료과(${hospital.department})로 진료를 받을 수 있습니다.`
      );
    }
  } else {
    reasons.push(`현재 위치(강남구 역삼동) 기준 도보 ${hospital.walkMinutes}분 거리에 있습니다.`);
  }

  reasons.push(
    `도보 ${hospital.walkMinutes}분(${hospital.distanceMeters}m) 거리이며, ${hospital.arrivalNotice}입니다.`
  );

  reasons.push(
    `${hospital.doctor.name} ${hospital.doctor.title}은 ${hospital.doctor.specialty}(경력 ${hospital.doctor.experienceYears}년)으로 ${hospital.doctor.focusAreas.slice(0, 2).join(', ')} 분야를 집중 진료합니다.`
  );

  return reasons;
}

export function scoreAndSortHospitals(
  hospitals: Hospital[],
  analysis: SymptomAnalysis,
  presetId: PresetId,
  openOnly: boolean
): ScoredHospital[] {
  const preset =
    PRESET_OPTIONS.find((p) => p.id === presetId) ?? PRESET_OPTIONS[0];

  const relevantHospitals = analysis.isDefaultAll
    ? hospitals
    : hospitals.filter((h) => {
        const allDepts = [
          ...analysis.primaryDepartments,
          ...analysis.secondaryDepartments,
        ];
        return (
          allDepts.includes(h.department) ||
          Boolean(h.subDepartments?.some((d) => allDepts.includes(d)))
        );
      });

  const baseList = relevantHospitals.length > 0 ? relevantHospitals : hospitals;

  const filtered = openOnly
    ? baseList.filter(
        (h) => h.status === 'open' || h.status === 'closing_soon'
      )
    : baseList;

  const scored: ScoredHospital[] = filtered.map((hospital) => {
    const symptomScore = getSymptomScore(hospital, analysis);
    const accessScore =
      getStatusScore(hospital.status) * 0.6 +
      getDistanceScore(hospital.distanceMeters) * 0.4;
    const doctorScore = hospital.careerIndex;

    const totalScore =
      symptomScore * preset.weights.symptom +
      accessScore * preset.weights.access +
      doctorScore * preset.weights.doctor;

    return {
      hospital,
      score: Math.round(totalScore * 10) / 10,
      oneLineReason: buildOneLineReason(hospital, analysis, presetId),
      detailReasons: buildDetailReasons(hospital, analysis),
    };
  });

  return scored.sort((a, b) => b.score - a.score);
}
