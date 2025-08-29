import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { 
  DeveloperState, 
  FlowStateLevel, 
  BiometricData, 
  WellnessMetrics,
  ProductivityMetrics,
  PostureAlert,
  BreakType,
  Exercise
} from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Flow State Analysis
export function calculateFlowScore(state: DeveloperState, biometrics?: BiometricData): number {
  let score = 0;
  
  // Base score from focus and energy
  score += state.focusLevel * 0.4;
  score += state.energyLevel * 0.2;
  score += (100 - state.stressLevel) * 0.2;
  score += state.creativityScore * 0.2;
  
  // Biometric adjustments
  if (biometrics) {
    // Heart rate variability indicates calm focus
    if (biometrics.heartRate && biometrics.heartRate >= 60 && biometrics.heartRate <= 80) {
      score += 5;
    }
    
    // Good posture indicates engagement
    if (biometrics.posture.spinalAlignment > 80) {
      score += 5;
    }
    
    // Consistent typing rhythm indicates flow
    if (biometrics.keyboardDynamics.rhythm > 80) {
      score += 10;
    }
  }
  
  return Math.min(100, Math.max(0, score));
}

export function getFlowStateFromScore(score: number): FlowStateLevel {
  if (score >= 95) return FlowStateLevel.PEAK_FLOW;
  if (score >= 80) return FlowStateLevel.FLOW;
  if (score >= 60) return FlowStateLevel.DEEP_FOCUS;
  if (score >= 40) return FlowStateLevel.FOCUSED;
  return FlowStateLevel.DISTRACTED;
}

// Wellness Calculations
export function calculateEyeStrain(
  screenTime: number, 
  blinkRate?: number, 
  screenDistance?: number
): number {
  let strain = Math.min(screenTime / 60 * 10, 80); // Base strain from screen time
  
  if (blinkRate && blinkRate < 15) {
    strain += 20; // Low blink rate increases strain
  }
  
  if (screenDistance && screenDistance < 50) {
    strain += 15; // Too close to screen
  }
  
  return Math.min(100, strain);
}

export function calculateMentalFatigue(
  sessionDuration: number,
  complexityScore: number,
  stressLevel: number
): number {
  const baseFatigue = (sessionDuration / 60) * 5; // 5 points per hour
  const complexityFatigue = (complexityScore / 100) * 20;
  const stressFatigue = (stressLevel / 100) * 15;
  
  return Math.min(100, baseFatigue + complexityFatigue + stressFatigue);
}

export function getPostureAlert(posture: any): PostureAlert {
  const { spinalAlignment, shoulderLevel, headPosition } = posture;
  const avgScore = (spinalAlignment + shoulderLevel + headPosition) / 3;
  
  if (avgScore >= 85) return PostureAlert.GOOD;
  if (avgScore >= 70) return PostureAlert.CAUTION;
  if (avgScore >= 50) return PostureAlert.WARNING;
  return PostureAlert.CRITICAL;
}

// Break Recommendations
export function generateBreakRecommendations(
  wellness: WellnessMetrics,
  sessionDuration: number,
  lastBreakTime: Date
): Array<{ type: BreakType; urgency: string; reason: string }> {
  const recommendations = [];
  const minutesSinceBreak = (Date.now() - lastBreakTime.getTime()) / (1000 * 60);
  
  // Eye strain check
  if (wellness.eyeStrainLevel > 70) {
    recommendations.push({
      type: BreakType.SHORT,
      urgency: 'high',
      reason: 'High eye strain detected - Look away from screen'
    });
  }
  
  // Mental fatigue check
  if (wellness.mentalFatigue > 80) {
    recommendations.push({
      type: BreakType.MEDIUM,
      urgency: 'high',
      reason: 'Mental fatigue is high - Take a refreshing break'
    });
  }
  
  // Time-based recommendations
  if (minutesSinceBreak > 50) {
    recommendations.push({
      type: BreakType.MEDIUM,
      urgency: 'medium',
      reason: 'It\'s been over 50 minutes - Time for a break'
    });
  } else if (minutesSinceBreak > 25) {
    recommendations.push({
      type: BreakType.MICRO,
      urgency: 'low',
      reason: 'Quick micro-break recommended'
    });
  }
  
  // Hydration check
  if (wellness.hydrationLevel < 40) {
    recommendations.push({
      type: BreakType.MICRO,
      urgency: 'medium',
      reason: 'Hydration level is low - Drink some water'
    });
  }
  
  return recommendations;
}

// Exercise Recommendations
export function getExercisesForBreakType(type: BreakType): Exercise[] {
  const microExercises: Exercise[] = [
    {
      name: "20-20-20 Rule",
      description: "Look at something 20 feet away for 20 seconds",
      duration: 20,
      bodyPart: ["eyes"]
    },
    {
      name: "Blink Exercise",
      description: "Close eyes tightly for 2 seconds, then open. Repeat 10 times.",
      duration: 30,
      bodyPart: ["eyes"]
    },
    {
      name: "Shoulder Rolls",
      description: "Roll shoulders backward 10 times, then forward 10 times",
      duration: 30,
      bodyPart: ["shoulders", "neck"]
    }
  ];
  
  const shortExercises: Exercise[] = [
    ...microExercises,
    {
      name: "Neck Stretch",
      description: "Gently tilt head to each side, hold for 15 seconds",
      duration: 60,
      bodyPart: ["neck"]
    },
    {
      name: "Wrist Circles",
      description: "Rotate wrists clockwise and counterclockwise",
      duration: 45,
      bodyPart: ["wrists", "hands"]
    },
    {
      name: "Spinal Twist",
      description: "Sit up straight and gently twist torso left and right",
      duration: 60,
      bodyPart: ["spine", "core"]
    }
  ];
  
  const mediumExercises: Exercise[] = [
    ...shortExercises,
    {
      name: "Walk Around",
      description: "Take a 5-minute walk, preferably outdoors or by a window",
      duration: 300,
      bodyPart: ["legs", "cardiovascular"]
    },
    {
      name: "Deep Breathing",
      description: "4-7-8 breathing: Inhale 4s, hold 7s, exhale 8s. Repeat 4 times.",
      duration: 120,
      bodyPart: ["lungs", "mind"]
    },
    {
      name: "Hip Flexor Stretch",
      description: "Stand and bring knee to chest, hold for 30 seconds each leg",
      duration: 90,
      bodyPart: ["hips", "legs"]
    }
  ];
  
  switch (type) {
    case BreakType.MICRO:
      return microExercises;
    case BreakType.SHORT:
      return shortExercises;
    case BreakType.MEDIUM:
    case BreakType.LONG:
      return mediumExercises;
    default:
      return microExercises;
  }
}

// Productivity Analysis
export function calculateProductivityScore(metrics: ProductivityMetrics): number {
  const weights = {
    linesOfCodePerHour: 0.15,
    bugFixRate: 0.25,
    featureCompletionRate: 0.20,
    codeQualityScore: 0.25,
    collaborationScore: 0.10,
    learningVelocity: 0.05
  };
  
  return Object.entries(weights).reduce((score, [key, weight]) => {
    const value = metrics[key as keyof ProductivityMetrics] as number;
    return score + (value * weight);
  }, 0);
}

export function getProductivityTrend(
  current: ProductivityMetrics, 
  previous: ProductivityMetrics
): 'improving' | 'declining' | 'stable' {
  const currentScore = calculateProductivityScore(current);
  const previousScore = calculateProductivityScore(previous);
  
  const difference = currentScore - previousScore;
  
  if (Math.abs(difference) < 2) return 'stable';
  return difference > 0 ? 'improving' : 'declining';
}

// Time and Date Utilities
export function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export function getTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

export function isInQuietHours(quietHours: [string, string]): boolean {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTime = currentHour * 60 + currentMinute;
  
  const [startTime, endTime] = quietHours;
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;
  
  if (start <= end) {
    return currentTime >= start && currentTime <= end;
  } else {
    // Quiet hours cross midnight
    return currentTime >= start || currentTime <= end;
  }
}

// Color and Theme Utilities
export function getFlowStateColor(flowState: FlowStateLevel): string {
  switch (flowState) {
    case FlowStateLevel.PEAK_FLOW:
      return '#10B981'; // Green
    case FlowStateLevel.FLOW:
      return '#3B82F6'; // Blue
    case FlowStateLevel.DEEP_FOCUS:
      return '#8B5CF6'; // Purple
    case FlowStateLevel.FOCUSED:
      return '#F59E0B'; // Amber
    case FlowStateLevel.DISTRACTED:
      return '#EF4444'; // Red
    default:
      return '#6B7280'; // Gray
  }
}

export function getMetricColor(value: number, type: 'good' | 'bad' = 'good'): string {
  if (type === 'good') {
    if (value >= 80) return '#10B981'; // Green
    if (value >= 60) return '#F59E0B'; // Amber
    return '#EF4444'; // Red
  } else {
    if (value >= 80) return '#EF4444'; // Red
    if (value >= 60) return '#F59E0B'; // Amber
    return '#10B981'; // Green
  }
}

// Data Processing Utilities
export function smoothDataPoints(data: number[], windowSize: number = 3): number[] {
  if (data.length < windowSize) return data;
  
  const smoothed = [];
  const halfWindow = Math.floor(windowSize / 2);
  
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - halfWindow);
    const end = Math.min(data.length, i + halfWindow + 1);
    const window = data.slice(start, end);
    const average = window.reduce((sum, val) => sum + val, 0) / window.length;
    smoothed.push(average);
  }
  
  return smoothed;
}

export function generateMockBiometricData(): BiometricData {
  return {
    heartRate: 65 + Math.random() * 20,
    eyeBlinkRate: 12 + Math.random() * 8,
    posture: {
      spinalAlignment: 70 + Math.random() * 25,
      shoulderLevel: 75 + Math.random() * 20,
      headPosition: 80 + Math.random() * 15,
      alertLevel: PostureAlert.GOOD
    },
    keyboardDynamics: {
      typingSpeed: 40 + Math.random() * 40,
      rhythm: 60 + Math.random() * 30,
      pressure: 50 + Math.random() * 30,
      consistency: 70 + Math.random() * 25
    },
    mouseMovement: {
      velocity: 30 + Math.random() * 40,
      acceleration: 20 + Math.random() * 30,
      jitter: Math.random() * 10,
      precision: 80 + Math.random() * 15
    },
    screenDistance: 45 + Math.random() * 20
  };
}

// Local Storage Utilities
export function saveToLocalStorage(key: string, data: any): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return defaultValue;
  }
}