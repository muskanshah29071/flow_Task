import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import ChoiceChip from './src/components/ChoiceChip';
import PrimaryButton from './src/components/PrimaryButton';
import ProgressHeader from './src/components/ProgressHeader';
import SimpleDropdown from './src/components/SimpleDropdown';
import { loadProgress as loadRemoteProgress, saveProgress } from './src/api';
import {
  AGE_OPTIONS,
  DAY_OPTIONS,
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  INITIAL_PROGRESS,
  NUTRITION_OPTIONS,
  WORKOUT_OPTIONS,
  getFlowSteps,
  getStepIndex,
  getSummaryRows,
} from './src/flow';
import { getOrCreateClientId, loadLocalProgress, saveLocalProgress } from './src/storage';

function progressReducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return {
        ...state,
        ...action.payload,
      };
    case 'set-answer':
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.field]: action.value,
        },
      };
    case 'toggle-day': {
      const isSelected = state.answers.workoutDays.includes(action.day);
      return {
        ...state,
        answers: {
          ...state.answers,
          workoutDays: isSelected
            ? state.answers.workoutDays.filter((day) => day !== action.day)
            : [...state.answers.workoutDays, action.day],
        },
      };
    }
    case 'set-step':
      return {
        ...state,
        currentStepId: action.stepId,
      };
    case 'complete':
      return {
        ...state,
        completed: true,
      };
    default:
      return state;
  }
}

function buildPayload(progress) {
  return {
    ...progress,
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [progress, dispatch] = useReducer(progressReducer, INITIAL_PROGRESS);
  const [loading, setLoading] = useState(true);
  const [needsSyncRetry, setNeedsSyncRetry] = useState(false);
  const clientIdRef = useRef(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const steps = useMemo(() => getFlowSteps(progress), [progress]);
  const currentStepIndex = getStepIndex(steps, progress.currentStepId);
  const currentStep = steps[currentStepIndex] || steps[0];
  const totalSteps = steps.length;

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const clientId = await getOrCreateClientId();
        if (isMounted) {
          clientIdRef.current = clientId;
        }

        const localProgress = await loadLocalProgress();
        if (localProgress && isMounted) {
          dispatch({
            type: 'hydrate',
            payload: {
              ...INITIAL_PROGRESS,
              ...localProgress,
              answers: {
                ...INITIAL_PROGRESS.answers,
                ...(localProgress.answers || {}),
              },
            },
          });
          await Promise.resolve();
        }

        try {
          const remoteProgress = await loadRemoteProgress(clientIdRef.current);
          if (isMounted) {
            setNeedsSyncRetry(false);
          }
          if (remoteProgress && isMounted) {
            const localUpdatedAt = localProgress?.updatedAt ? new Date(localProgress.updatedAt).getTime() : 0;
            const remoteUpdatedAt = remoteProgress?.updatedAt ? new Date(remoteProgress.updatedAt).getTime() : 0;

            if (!localProgress || remoteUpdatedAt >= localUpdatedAt) {
              dispatch({
                type: 'hydrate',
                payload: {
                  ...INITIAL_PROGRESS,
                  ...remoteProgress,
                  answers: {
                    ...INITIAL_PROGRESS.answers,
                    ...(remoteProgress.answers || {}),
                  },
                },
              });
              await Promise.resolve();
            }
          }
        } catch {
          if (isMounted && !localProgress) {
            setNeedsSyncRetry(true);
          }
        }
      } catch {
        /* hydrate continues with defaults */
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save locally on every progress change (no debounce) so reopen always has latest step + answers.
  useEffect(() => {
    if (loading || !clientIdRef.current) {
      return;
    }
    const payload = buildPayload(progress);
    saveLocalProgress(payload).catch(() => {});
  }, [loading, progress]);

  // Debounce remote only — avoids spamming the server while typing.
  useEffect(() => {
    if (loading || !clientIdRef.current) {
      return;
    }

    const timeoutId = setTimeout(async () => {
      const payload = buildPayload(progressRef.current);
      try {
        await saveProgress(clientIdRef.current, payload);
        setNeedsSyncRetry(false);
      } catch {
        setNeedsSyncRetry(true);
      }
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [loading, progress]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'background' && state !== 'inactive') {
        return;
      }
      if (!clientIdRef.current) {
        return;
      }
      const payload = buildPayload(progressRef.current);
      saveLocalProgress(payload).catch(() => {});
      saveProgress(clientIdRef.current, payload).catch(() => {});
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!steps.some((step) => step.id === progress.currentStepId)) {
      let nextId = steps[0].id;
      if (progress.currentStepId === 'nutrition') {
        nextId = steps.find((s) => s.id === 'preferences')?.id ?? steps[0].id;
      }
      dispatch({ type: 'set-step', stepId: nextId });
    }
  }, [loading, progress.currentStepId, steps]);

  function updateAnswer(field, value) {
    dispatch({ type: 'set-answer', field, value });
  }

  function canProceed() {
    return currentStep.validate(progress.answers);
  }

  function goNext() {
    if (!canProceed()) {
      Alert.alert('Complete this step', 'Please finish the required field before continuing.');
      return;
    }

    const nextStep = steps[currentStepIndex + 1];
    if (nextStep) {
      dispatch({ type: 'set-step', stepId: nextStep.id });
      return;
    }

    dispatch({ type: 'complete' });
  }

  function goBack() {
    const previousStep = steps[currentStepIndex - 1];
    if (previousStep) {
      dispatch({ type: 'set-step', stepId: previousStep.id });
    }
  }

  async function retryRemoteSync() {
    if (!clientIdRef.current) {
      clientIdRef.current = await getOrCreateClientId();
    }
    const id = clientIdRef.current;
    let failed = false;
    try {
      const remoteProgress = await loadRemoteProgress(id);
      if (remoteProgress) {
        const localProgress = await loadLocalProgress();
        const localUpdatedAt = localProgress?.updatedAt ? new Date(localProgress.updatedAt).getTime() : 0;
        const remoteUpdatedAt = remoteProgress?.updatedAt ? new Date(remoteProgress.updatedAt).getTime() : 0;
        if (!localProgress || remoteUpdatedAt >= localUpdatedAt) {
          dispatch({
            type: 'hydrate',
            payload: {
              ...INITIAL_PROGRESS,
              ...remoteProgress,
              answers: {
                ...INITIAL_PROGRESS.answers,
                ...(remoteProgress.answers || {}),
              },
            },
          });
        }
      }
    } catch {
      failed = true;
    }
    try {
      await saveProgress(id, buildPayload(progressRef.current));
    } catch {
      failed = true;
    }
    setNeedsSyncRetry(failed);
  }

  function renderStepContent() {
    switch (currentStep.id) {
      case 'age':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select your age range</Text>
            <View style={styles.optionGrid}>
              {AGE_OPTIONS.map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={progress.answers.ageRange === option}
                  onPress={() => updateAnswer('ageRange', option)}
                />
              ))}
            </View>
          </View>
        );
      case 'goal':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What is your main goal?</Text>
            <View style={styles.optionStack}>
              {GOAL_OPTIONS.map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={progress.answers.goal === option}
                  onPress={() => updateAnswer('goal', option)}
                />
              ))}
            </View>
          </View>
        );
      case 'preferences':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Workout preferences</Text>
            <View style={styles.sectionGap}>
              <SimpleDropdown
                label="Training experience"
                value={progress.answers.experienceLevel}
                placeholder="Select your experience level"
                options={EXPERIENCE_OPTIONS}
                onChange={(value) => updateAnswer('experienceLevel', value)}
              />
            </View>
            <View style={styles.sectionGap}>
              <Text style={styles.groupLabel}>Workout style</Text>
              <View style={styles.optionGrid}>
                {WORKOUT_OPTIONS.map((option) => (
                  <ChoiceChip
                    key={option}
                    label={option}
                    selected={progress.answers.workoutType === option}
                    onPress={() => updateAnswer('workoutType', option)}
                  />
                ))}
              </View>
            </View>
            <View style={styles.sectionGap}>
              <Text style={styles.groupLabel}>Preferred days</Text>
              <View style={styles.wrapGrid}>
                {DAY_OPTIONS.map((day) => (
                  <ChoiceChip
                    key={day}
                    label={day}
                    compact
                    selected={progress.answers.workoutDays.includes(day)}
                    onPress={() => dispatch({ type: 'toggle-day', day })}
                  />
                ))}
              </View>
            </View>
            <View style={styles.sectionGap}>
              <Text style={styles.groupLabel}>Notes</Text>
              <TextInput
                value={progress.answers.notes}
                onChangeText={(value) => updateAnswer('notes', value)}
                placeholder="Anything else we should know?"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                multiline
              />
            </View>
          </View>
        );
      case 'nutrition':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Nutrition focus</Text>
            <View style={styles.optionStack}>
              {NUTRITION_OPTIONS.map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={progress.answers.nutritionFocus === option}
                  onPress={() => updateAnswer('nutritionFocus', option)}
                />
              ))}
            </View>
            <View style={styles.sectionGap}>
              <Text style={styles.groupLabel}>Biggest challenge</Text>
              <TextInput
                value={progress.answers.nutritionChallenge}
                onChangeText={(value) => updateAnswer('nutritionChallenge', value)}
                placeholder="For example: late-night snacking"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />
            </View>
          </View>
        );
      case 'summary':
      default:
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <View style={styles.summaryList}>
              {getSummaryRows(progress.answers).map((row) => (
                <Pressable
                  key={row.label}
                  onPress={() => dispatch({ type: 'set-step', stepId: row.editStepId })}
                  style={({ pressed }) => [styles.summaryRow, pressed && styles.summaryRowPressed]}
                >
                  <View style={styles.summaryRowHeader}>
                    <Text style={styles.summaryLabel}>{row.label}</Text>
                    <Text style={styles.summaryTapHint}>Edit</Text>
                  </View>
                  <Text style={styles.summaryValue}>{row.value}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        );
    }
  }

  return (
    <KeyboardAvoidingView style={styles.app} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.brand}>Onboarding</Text>
          <ProgressHeader current={currentStepIndex + 1} total={totalSteps} title={currentStep.label} />

          {needsSyncRetry ? (
            <View style={styles.syncStrip}>
              <Text style={styles.syncStripText}>
                Could not reach the server.{' '}
                <Text style={styles.syncStripAction} onPress={retryRemoteSync}>
                  Retry
                </Text>
              </Text>
            </View>
          ) : null}

          {loading ? (
            <View style={styles.loadingState}>
              <Text style={styles.loadingTitle}>Loading…</Text>
            </View>
          ) : (
            renderStepContent()
          )}

          {!loading ? (
            <View style={styles.navigationRow}>
              <PrimaryButton label="Back" variant="secondary" onPress={goBack} disabled={currentStepIndex === 0} />
              <PrimaryButton
                label={
                  currentStep.id === 'summary'
                    ? progress.completed
                      ? 'Done'
                      : 'Finish'
                    : 'Next'
                }
                onPress={goNext}
                disabled={
                  (currentStep.id !== 'summary' && !canProceed()) || (currentStep.id === 'summary' && progress.completed)
                }
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 48,
    gap: 16,
  },
  brand: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  syncStrip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  syncStripText: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
  },
  syncStripAction: {
    color: '#2F80ED',
    fontWeight: '800',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 18,
    gap: 20,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  loadingState: {
    paddingVertical: 20,
  },
  loadingTitle: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '600',
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    color: '#0F172A',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
  },
  groupLabel: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionGap: {
    gap: 10,
  },
  optionGrid: {
    gap: 10,
  },
  optionStack: {
    gap: 10,
  },
  wrapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D9E1EC',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#0F172A',
    fontSize: 15,
  },
  summaryList: {
    gap: 12,
  },
  summaryRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E8EEF5',
  },
  summaryRowPressed: {
    opacity: 0.88,
    backgroundColor: '#EEF6FF',
  },
  summaryRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryTapHint: {
    color: '#2F80ED',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  summaryLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  navigationRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
