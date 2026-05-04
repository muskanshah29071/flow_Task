export const AGE_OPTIONS = ['18-24', '25-34', '35-44', '45+'];

export const GOAL_OPTIONS = [
  'Lose Weight',
  'Build Muscle',
  'Improve Energy',
];

export const WORKOUT_OPTIONS = ['Home', 'Gym', 'Outdoor'];

export const DAY_OPTIONS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const EXPERIENCE_OPTIONS = [
  { value: 'beginner', label: 'Beginner (new to training)' },
  { value: 'intermediate', label: 'Intermediate (6–24 months)' },
  { value: 'advanced', label: 'Advanced (2+ years)' },
];

export const NUTRITION_OPTIONS = [
  'Calorie Tracking',
  'High Protein',
  'Balanced Meals',
];

export const STEP_LABELS = {
  age: 'Age range',
  goal: 'Goal selection',
  preferences: 'Preferences',
  nutrition: 'Nutrition focus',
  summary: 'Summary',
};

export const INITIAL_ANSWERS = {
  ageRange: '',
  goal: '',
  experienceLevel: '',
  workoutType: '',
  workoutDays: [],
  nutritionFocus: '',
  nutritionChallenge: '',
  notes: '',
};

export const INITIAL_PROGRESS = {
  currentStepId: 'age',
  answers: INITIAL_ANSWERS,
  completed: false,
  updatedAt: null,
};

export function getFlowSteps(progress) {
  const steps = [
    {
      id: 'age',
      label: STEP_LABELS.age,
      validate: (answers) => Boolean(answers.ageRange),
    },
    {
      id: 'goal',
      label: STEP_LABELS.goal,
      validate: (answers) => Boolean(answers.goal),
    },
    {
      id: 'preferences',
      label: STEP_LABELS.preferences,
      validate: (answers) =>
        Boolean(answers.experienceLevel && answers.workoutType && answers.workoutDays.length),
    },
  ];

  if (progress.answers.goal === 'Lose Weight') {
    steps.push({
      id: 'nutrition',
      label: STEP_LABELS.nutrition,
      validate: (answers) => Boolean(answers.nutritionFocus),
    });
  }

  steps.push({
    id: 'summary',
    label: STEP_LABELS.summary,
    validate: () => true,
  });

  return steps;
}

export function getStepIndex(steps, stepId) {
  const index = steps.findIndex((step) => step.id === stepId);
  return index === -1 ? 0 : index;
}

const experienceLabel = (value) =>
  EXPERIENCE_OPTIONS.find((o) => o.value === value)?.label || value || 'Not set';

export function getSummaryRows(answers) {
  return [
    { label: 'Age range', value: answers.ageRange || 'Not set', editStepId: 'age' },
    { label: 'Goal', value: answers.goal || 'Not set', editStepId: 'goal' },
    {
      label: 'Experience',
      value: answers.experienceLevel ? experienceLabel(answers.experienceLevel) : 'Not set',
      editStepId: 'preferences',
    },
    { label: 'Workout type', value: answers.workoutType || 'Not set', editStepId: 'preferences' },
    {
      label: 'Workout days',
      value: answers.workoutDays.length ? answers.workoutDays.join(', ') : 'Not set',
      editStepId: 'preferences',
    },
    {
      label: 'Nutrition focus',
      value: answers.nutritionFocus || 'Skipped',
      editStepId: answers.goal === 'Lose Weight' ? 'nutrition' : 'goal',
    },
    {
      label: 'Nutrition challenge',
      value: answers.nutritionChallenge || 'None',
      editStepId: answers.goal === 'Lose Weight' ? 'nutrition' : 'goal',
    },
    { label: 'Notes', value: answers.notes || 'None', editStepId: 'preferences' },
  ];
}
