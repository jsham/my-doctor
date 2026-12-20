import React, { useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MOCK_HOSPITALS, SYMPTOM_CARDS } from './src/data/mockData';
import { DetailScreen } from './src/screens/DetailScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ResultsScreen } from './src/screens/ResultsScreen';
import { colors } from './src/theme';
import { PresetId, ScoredHospital, SymptomCard } from './src/types';
import {
  analyzeSymptom,
  detectRedFlag,
  scoreAndSortHospitals,
} from './src/utils/recommendation';

type ScreenName = 'home' | 'results' | 'detail';

function getInitialWebState(): {
  screen: ScreenName;
  query: string;
  card: SymptomCard | null;
  preset: PresetId;
} {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const cardParam = params.get('card');
    const qParam = params.get('q') ?? '';
    const presetParam = params.get('preset');
    const screenParam = params.get('screen');

    const matchedCard = cardParam
      ? SYMPTOM_CARDS.find((c) => c.id === cardParam) ?? null
      : null;

    const validPreset: PresetId =
      presetParam === 'urgent' || presetParam === 'doctor'
        ? presetParam
        : 'balanced';

    const initialScreen: ScreenName =
      screenParam === 'results' || matchedCard ? 'results' : 'home';

    return {
      screen: initialScreen,
      query: qParam,
      card: matchedCard,
      preset: validPreset,
    };
  }

  return {
    screen: 'home',
    query: '',
    card: null,
    preset: 'balanced',
  };
}

export default function App() {
  const initial = useMemo(() => getInitialWebState(), []);

  const [screen, setScreen] = useState<ScreenName>(initial.screen);
  const [query, setQuery] = useState<string>(initial.query);
  const [selectedCard, setSelectedCard] = useState<SymptomCard | null>(
    initial.card
  );
  const [preset, setPreset] = useState<PresetId>(initial.preset);
  const [openOnly, setOpenOnly] = useState<boolean>(true);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string | null>(
    null
  );

  const redFlag = useMemo(() => detectRedFlag(query), [query]);

  const analysis = useMemo(
    () => analyzeSymptom(query, selectedCard),
    [query, selectedCard]
  );

  const scoredHospitals = useMemo(
    () => scoreAndSortHospitals(MOCK_HOSPITALS, analysis, preset, openOnly),
    [analysis, preset, openOnly]
  );

  const selectedScoredHospital: ScoredHospital | null = useMemo(() => {
    if (!selectedHospitalId) return null;
    const fromCurrent = scoredHospitals.find(
      (item) => item.hospital.id === selectedHospitalId
    );
    if (fromCurrent) return fromCurrent;

    const allScored = scoreAndSortHospitals(
      MOCK_HOSPITALS,
      analysis,
      preset,
      false
    );
    return (
      allScored.find((item) => item.hospital.id === selectedHospitalId) ?? null
    );
  }, [selectedHospitalId, scoredHospitals, analysis, preset]);

  const handleChangeQuery = (text: string) => {
    setQuery(text);
    if (selectedCard) {
      setSelectedCard(null);
    }
  };

  const handleSubmitSearch = () => {
    if (redFlag.isEmergency) return;
    setSelectedCard(null);
    setScreen('results');
  };

  const handleSelectCard = (card: SymptomCard) => {
    setSelectedCard(card);
    setQuery('');
    setScreen('results');
  };

  const handleSelectHospital = (item: ScoredHospital) => {
    setSelectedHospitalId(item.hospital.id);
    setScreen('detail');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar style="dark" />
        <View style={styles.root}>
          {screen === 'home' && (
            <HomeScreen
              query={query}
              onChangeQuery={handleChangeQuery}
              preset={preset}
              onChangePreset={setPreset}
              redFlag={redFlag}
              onSubmitSearch={handleSubmitSearch}
              onSelectCard={handleSelectCard}
            />
          )}

          {screen === 'results' && (
            <ResultsScreen
              analysis={analysis}
              preset={preset}
              onChangePreset={setPreset}
              openOnly={openOnly}
              onToggleOpenOnly={() => setOpenOnly((prev) => !prev)}
              results={scoredHospitals}
              redFlag={redFlag}
              onBack={() => setScreen('home')}
              onSelectHospital={handleSelectHospital}
            />
          )}

          {screen === 'detail' && selectedScoredHospital && (
            <DetailScreen
              item={selectedScoredHospital}
              symptomLabel={analysis.queryLabel}
              onBack={() => setScreen('results')}
            />
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
