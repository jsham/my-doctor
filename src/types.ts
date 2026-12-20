export type PresetId = 'balanced' | 'urgent' | 'doctor';

export type ClinicStatus = 'open' | 'closing_soon' | 'lunch' | 'closed';

export type Department =
  | '이비인후과'
  | '내과'
  | '소화기내과'
  | '소아청소년과'
  | '정형외과'
  | '치과'
  | '신경과'
  | '피부과';

export interface PresetOption {
  id: PresetId;
  label: string;
  shortDesc: string;
  weights: {
    symptom: number;
    access: number;
    doctor: number;
  };
}

export interface SymptomCard {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  primaryDepartments: Department[];
  secondaryDepartments: Department[];
  equipmentTags: string[];
  keywords: string[];
  sampleQuery: string;
}

export interface DoctorProfile {
  name: string;
  title: string;
  specialty: string;
  subspecialty?: string;
  experienceYears: number;
  education: string;
  training: string;
  careerHighlights: string[];
  focusAreas: string[];
  publicationsCount: number;
  sourceName: string;
  verifiedDate: string;
}

export interface Hospital {
  id: string;
  name: string;
  department: Department;
  subDepartments?: Department[];
  status: ClinicStatus;
  statusDetail: string;
  arrivalNotice: string;
  distanceMeters: number;
  walkMinutes: number;
  address: string;
  phone: string;
  hours: {
    weekday: string;
    saturday: string;
    lunch: string;
    receptionCutoff: string;
  };
  equipment: string[];
  doctor: DoctorProfile;
  /** 0~100 객관 경력 지표 (내부 스코어링 전용, UI에는 점수/순위 미노출) */
  careerIndex: number;
  isNightOrHoliday?: boolean;
}

export interface SymptomAnalysis {
  queryLabel: string;
  primaryDepartments: Department[];
  secondaryDepartments: Department[];
  recommendedEquipment: string[];
  matchedKeywords: string[];
  isDefaultAll: boolean;
}

export interface ScoredHospital {
  hospital: Hospital;
  score: number;
  oneLineReason: string;
  detailReasons: string[];
}

export interface EmergencyHospital {
  id: string;
  name: string;
  distanceText: string;
  phone: string;
  address: string;
  note: string;
}

export interface RedFlagResult {
  isEmergency: boolean;
  matchedKeywords: string[];
  guidance: string;
}
