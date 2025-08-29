import { 
  EnhancedBiometricData, 
  DeveloperState, 
  WorkSession, 
  UserPattern, 
  StressPattern, 
  StressIndicator,
  EnhancedBreakRecommendation,
  BreakType,
  Exercise,
  FlowStateLevel
} from '../types';

interface BreakPrediction {
  optimalTiming: Date;
  confidence: number;
  reasoning: string[];
  breakType: BreakType;
  duration: number;
  priority: number;
}

interface PersonalizedMetrics {
  productivityRhythm: number[];
  stressTriggers: StressPattern[];
  optimalBreakInterval: number;
  preferredBreakTypes: BreakType[];
  breakEffectiveness: Map<BreakType, number>;
}

/**
 * AI-Powered Break Engine
 * Analyzes user patterns, current state, and biometric data to recommend optimal break timing
 */
export class AIBreakEngine {
  private userMetrics: PersonalizedMetrics;
  private sessionHistory: WorkSession[] = [];
  private currentSession: WorkSession | null = null;
  private lastBreakTime: Date | null = null;
  
  // Learning parameters
  private readonly LEARNING_WINDOW = 30; // days
  private readonly MIN_SESSIONS_FOR_PATTERN = 10;
  private readonly STRESS_WEIGHT = 0.4;
  private readonly PRODUCTIVITY_WEIGHT = 0.3;
  private readonly BIOMETRIC_WEIGHT = 0.3;

  constructor() {
    this.userMetrics = {
      productivityRhythm: new Array(24).fill(70), // Default productivity by hour
      stressTriggers: [],
      optimalBreakInterval: 25 * 60 * 1000, // 25 minutes default
      preferredBreakTypes: [BreakType.MICRO, BreakType.SHORT],
      breakEffectiveness: new Map()
    };

    this.initializeBreakEffectiveness();
  }

  /**
   * Initialize default break effectiveness scores
   */
  private initializeBreakEffectiveness(): void {
    this.userMetrics.breakEffectiveness.set(BreakType.MICRO, 75);
    this.userMetrics.breakEffectiveness.set(BreakType.SHORT, 85);
    this.userMetrics.breakEffectiveness.set(BreakType.MEDIUM, 90);
    this.userMetrics.breakEffectiveness.set(BreakType.LONG, 95);
  }

  /**
   * Analyze user patterns from session history
   */
  analyzeUserPatterns(sessions: WorkSession[]): UserPattern {
    this.sessionHistory = sessions.slice(-100); // Keep last 100 sessions
    
    if (sessions.length < this.MIN_SESSIONS_FOR_PATTERN) {
      return this.getDefaultPattern();
    }

    // Analyze productivity rhythm
    const productivityByHour = this.analyzeProductivityRhythm(sessions);
    
    // Identify stress patterns
    const stressPatterns = this.identifyStressPatterns(sessions);
    
    // Calculate optimal session length
    const optimalSessionLength = this.calculateOptimalSessionLength(sessions);
    
    // Determine preferred break duration
    const preferredBreakDuration = this.calculatePreferredBreakDuration(sessions);
    
    // Update internal metrics
    this.userMetrics.productivityRhythm = productivityByHour;
    this.userMetrics.stressTriggers = stressPatterns;
    this.userMetrics.optimalBreakInterval = optimalSessionLength * 60 * 1000;

    return {
      optimalSessionLength,
      preferredBreakDuration,
      productivityRhythm: productivityByHour,
      stressPatterns,
      breakPreferences: Array.from(this.userMetrics.breakEffectiveness.keys())
        .sort((a, b) => (this.userMetrics.breakEffectiveness.get(b) || 0) - 
                       (this.userMetrics.breakEffectiveness.get(a) || 0))
    };
  }

  /**
   * Calculate optimal break timing based on current state
   */
  calculateOptimalBreakTiming(
    currentState: DeveloperState,
    biometricData: EnhancedBiometricData,
    workHistory: WorkSession[]
  ): BreakPrediction {
    // Update patterns
    const userPattern = this.analyzeUserPatterns(workHistory);
    
    // Assess current stress
    const currentStress = this.assessCurrentStress(biometricData, currentState);
    
    // Calculate time factors
    const timeSinceLastBreak = this.lastBreakTime ? 
      Date.now() - this.lastBreakTime.getTime() : 
      Date.now() - currentState.codingSessionStart.getTime();
    
    // Predict optimal timing
    const prediction = this.predictOptimalTiming(
      currentState,
      currentStress,
      timeSinceLastBreak,
      userPattern
    );

    return prediction;
  }

  /**
   * Assess current stress level from multiple indicators
   */
  private assessCurrentStress(
    biometricData: EnhancedBiometricData,
    developerState: DeveloperState
  ): number {
    const indicators: StressIndicator[] = [];

    // Physiological indicators
    if (biometricData.heartRate) {
      indicators.push({
        type: 'physiological',
        metric: 'heart_rate',
        value: biometricData.heartRate,
        threshold: 80,
        weight: 0.3
      });
    }

    // Posture indicators
    indicators.push({
      type: 'physiological',
      metric: 'posture_score',
      value: 100 - biometricData.postureAnalysis.upperBodyAlignment,
      threshold: 30,
      weight: 0.2
    });

    // Eye strain indicators
    indicators.push({
      type: 'physiological',
      metric: 'eye_strain',
      value: biometricData.eyeHealth.strainLevel,
      threshold: 60,
      weight: 0.2
    });

    // Behavioral indicators
    indicators.push({
      type: 'behavioral',
      metric: 'keyboard_rhythm',
      value: 100 - biometricData.keyboardDynamics.consistency,
      threshold: 40,
      weight: 0.1
    });

    // Developer state indicators
    indicators.push({
      type: 'behavioral',
      metric: 'stress_level',
      value: developerState.stressLevel,
      threshold: 50,
      weight: 0.2
    });

    // Calculate weighted stress score
    let totalStress = 0;
    let totalWeight = 0;

    indicators.forEach(indicator => {
      const normalizedValue = Math.min(100, Math.max(0, 
        (indicator.value - indicator.threshold) / indicator.threshold * 100
      ));
      totalStress += normalizedValue * indicator.weight;
      totalWeight += indicator.weight;
    });

    return totalWeight > 0 ? Math.max(0, totalStress / totalWeight) : 0;
  }

  /**
   * Predict optimal break timing using ML-like approach
   */
  private predictOptimalTiming(
    currentState: DeveloperState,
    stressLevel: number,
    timeSinceLastBreak: number,
    userPattern: UserPattern
  ): BreakPrediction {
    const currentHour = new Date().getHours();
    const productivity = userPattern.productivityRhythm[currentHour] || 70;
    
    // Calculate urgency factors
    const timeUrgency = this.calculateTimeUrgency(timeSinceLastBreak, userPattern.optimalSessionLength);
    const stressUrgency = stressLevel / 100;
    const flowStateImpact = this.calculateFlowStateImpact(currentState.flowState);
    
    // Combine factors with weights
    const urgencyScore = (
      timeUrgency * 0.4 +
      stressUrgency * 0.4 +
      flowStateImpact * 0.2
    );

    // Determine break type based on urgency and patterns
    const breakType = this.determineOptimalBreakType(urgencyScore, stressLevel, currentState);
    
    // Calculate timing
    let minutesUntilBreak = 0;
    if (urgencyScore > 0.8) {
      minutesUntilBreak = 0; // Immediate break
    } else if (urgencyScore > 0.6) {
      minutesUntilBreak = 2; // Very soon
    } else if (urgencyScore > 0.4) {
      minutesUntilBreak = 5; // Soon
    } else {
      // Calculate based on optimal interval
      const remainingTime = userPattern.optimalSessionLength - (timeSinceLastBreak / 60000);
      minutesUntilBreak = Math.max(5, remainingTime);
    }

    const optimalTiming = new Date(Date.now() + minutesUntilBreak * 60000);
    
    return {
      optimalTiming,
      confidence: this.calculateConfidence(urgencyScore, productivity),
      reasoning: this.generateReasoning(urgencyScore, stressLevel, timeSinceLastBreak, breakType),
      breakType,
      duration: this.calculateBreakDuration(breakType, urgencyScore),
      priority: Math.min(10, Math.round(urgencyScore * 10))
    };
  }

  /**
   * Calculate time-based urgency
   */
  private calculateTimeUrgency(timeSinceLastBreak: number, optimalInterval: number): number {
    const minutes = timeSinceLastBreak / 60000;
    const optimalMinutes = optimalInterval;
    
    if (minutes < optimalMinutes * 0.5) return 0;
    if (minutes < optimalMinutes) return (minutes - optimalMinutes * 0.5) / (optimalMinutes * 0.5) * 0.3;
    if (minutes < optimalMinutes * 1.5) return 0.3 + (minutes - optimalMinutes) / (optimalMinutes * 0.5) * 0.4;
    return Math.min(1, 0.7 + (minutes - optimalMinutes * 1.5) / optimalMinutes * 0.3);
  }

  /**
   * Calculate flow state impact on break timing
   */
  private calculateFlowStateImpact(flowState: FlowStateLevel): number {
    switch (flowState) {
      case FlowStateLevel.PEAK_FLOW:
        return -0.3; // Delay break during peak flow
      case FlowStateLevel.FLOW:
        return -0.1; // Slightly delay break
      case FlowStateLevel.DEEP_FOCUS:
        return 0; // Neutral
      case FlowStateLevel.FOCUSED:
        return 0.1; // Slight urgency
      case FlowStateLevel.DISTRACTED:
        return 0.4; // Higher urgency for distracted state
      default:
        return 0;
    }
  }

  /**
   * Determine optimal break type
   */
  private determineOptimalBreakType(
    urgencyScore: number,
    stressLevel: number,
    currentState: DeveloperState
  ): BreakType {
    // High urgency or stress = longer break
    if (urgencyScore > 0.8 || stressLevel > 80) {
      return BreakType.MEDIUM;
    }
    
    // Medium urgency = short break
    if (urgencyScore > 0.5 || stressLevel > 60) {
      return BreakType.SHORT;
    }

    // Low urgency but some time passed = micro break
    if (urgencyScore > 0.3) {
      return BreakType.MICRO;
    }

    // Default to micro break
    return BreakType.MICRO;
  }

  /**
   * Calculate break duration
   */
  private calculateBreakDuration(breakType: BreakType, urgencyScore: number): number {
    const baseDurations = {
      [BreakType.MICRO]: 0.5,
      [BreakType.SHORT]: 5,
      [BreakType.MEDIUM]: 15,
      [BreakType.LONG]: 30
    };

    const baseDuration = baseDurations[breakType];
    const urgencyMultiplier = 1 + (urgencyScore * 0.5); // Up to 50% longer for high urgency
    
    return Math.round(baseDuration * urgencyMultiplier);
  }

  /**
   * Generate reasoning for break recommendation
   */
  private generateReasoning(
    urgencyScore: number,
    stressLevel: number,
    timeSinceLastBreak: number,
    breakType: BreakType
  ): string[] {
    const reasons: string[] = [];
    const minutes = Math.round(timeSinceLastBreak / 60000);

    if (urgencyScore > 0.8) {
      reasons.push('High urgency detected - immediate break recommended');
    }

    if (stressLevel > 70) {
      reasons.push('Elevated stress levels detected');
    }

    if (minutes > 45) {
      reasons.push(`Extended work session (${minutes} minutes) without break`);
    }

    if (breakType === BreakType.MEDIUM || breakType === BreakType.LONG) {
      reasons.push('Longer break recommended for better recovery');
    }

    if (reasons.length === 0) {
      reasons.push('Maintaining optimal productivity rhythm');
    }

    return reasons;
  }

  /**
   * Calculate confidence in recommendation
   */
  private calculateConfidence(urgencyScore: number, productivity: number): number {
    // Higher confidence for extreme urgency scores
    const urgencyConfidence = urgencyScore > 0.8 || urgencyScore < 0.2 ? 0.9 : 0.6;
    
    // Factor in productivity patterns
    const productivityConfidence = productivity > 50 ? 0.8 : 0.6;
    
    return Math.min(100, (urgencyConfidence + productivityConfidence) / 2 * 100);
  }

  /**
   * Generate break recommendation with exercises
   */
  generateBreakRecommendation(prediction: BreakPrediction): EnhancedBreakRecommendation {
    const exercises = this.selectExercises(prediction.breakType, prediction.duration);
    
    return {
      type: prediction.breakType,
      timing: prediction.optimalTiming,
      duration: prediction.duration,
      exerciseList: exercises,
      reason: prediction.reasoning.join('; '),
      priority: prediction.priority
    };
  }

  /**
   * Select appropriate exercises for break type
   */
  private selectExercises(breakType: BreakType, duration: number): Exercise[] {
    const exerciseLibrary: { [key in BreakType]: Exercise[] } = {
      [BreakType.MICRO]: [
        {
          name: 'Deep Breathing',
          description: 'Take 5 deep breaths to reset focus',
          duration: 30,
          bodyPart: ['respiratory']
        },
        {
          name: 'Eye Exercises',
          description: 'Look away from screen and blink rapidly',
          duration: 20,
          bodyPart: ['eyes']
        }
      ],
      [BreakType.SHORT]: [
        {
          name: 'Neck Stretches',
          description: 'Gentle neck rolls and stretches',
          duration: 60,
          bodyPart: ['neck', 'shoulders']
        },
        {
          name: 'Shoulder Shrugs',
          description: 'Roll shoulders backward and forward',
          duration: 30,
          bodyPart: ['shoulders']
        },
        {
          name: 'Wrist Circles',
          description: 'Rotate wrists to prevent strain',
          duration: 30,
          bodyPart: ['wrists', 'forearms']
        }
      ],
      [BreakType.MEDIUM]: [
        {
          name: 'Walking',
          description: 'Take a walk around the office or outside',
          duration: 300,
          bodyPart: ['legs', 'cardiovascular']
        },
        {
          name: 'Full Body Stretch',
          description: 'Complete stretching routine',
          duration: 180,
          bodyPart: ['full body']
        },
        {
          name: 'Posture Reset',
          description: 'Stand, stretch, and adjust workstation',
          duration: 120,
          bodyPart: ['spine', 'posture']
        }
      ],
      [BreakType.LONG]: [
        {
          name: 'Physical Activity',
          description: 'Light exercise or yoga session',
          duration: 900,
          bodyPart: ['full body', 'cardiovascular']
        },
        {
          name: 'Meditation',
          description: 'Mindfulness or relaxation session',
          duration: 600,
          bodyPart: ['mental']
        }
      ]
    };

    return exerciseLibrary[breakType] || exerciseLibrary[BreakType.MICRO];
  }

  /**
   * Learn from break effectiveness
   */
  updateBreakEffectiveness(
    breakType: BreakType,
    duration: number,
    effectivenessRating: number
  ): void {
    const currentEffectiveness = this.userMetrics.breakEffectiveness.get(breakType) || 50;
    const learningRate = 0.1;
    
    const newEffectiveness = currentEffectiveness + 
      (effectivenessRating - currentEffectiveness) * learningRate;
    
    this.userMetrics.breakEffectiveness.set(breakType, newEffectiveness);
  }

  /**
   * Analyze productivity rhythm from session history
   */
  private analyzeProductivityRhythm(sessions: WorkSession[]): number[] {
    const hourlyProductivity = new Array(24).fill(0);
    const hourlyCounts = new Array(24).fill(0);

    sessions.forEach(session => {
      if (session.productivity) {
        const hour = new Date(session.startTime).getHours();
        hourlyProductivity[hour] += session.productivity;
        hourlyCounts[hour]++;
      }
    });

    // Average the productivity for each hour
    return hourlyProductivity.map((total, hour) => 
      hourlyCounts[hour] > 0 ? total / hourlyCounts[hour] : 70 // Default value
    );
  }

  /**
   * Identify stress patterns
   */
  private identifyStressPatterns(sessions: WorkSession[]): StressPattern[] {
    const patterns: StressPattern[] = [];
    
    // Group sessions by hour and analyze stress levels
    const hourlyStress = new Map<number, number[]>();
    
    sessions.forEach(session => {
      if (session.stressLevel !== undefined) {
        const hour = new Date(session.startTime).getHours();
        if (!hourlyStress.has(hour)) {
          hourlyStress.set(hour, []);
        }
        hourlyStress.get(hour)!.push(session.stressLevel);
      }
    });

    // Identify hours with consistently high stress
    hourlyStress.forEach((stressLevels, hour) => {
      const avgStress = stressLevels.reduce((sum, stress) => sum + stress, 0) / stressLevels.length;
      
      if (avgStress > 70 && stressLevels.length > 3) {
        patterns.push({
          trigger: `High stress during ${hour}:00 hour`,
          timeOfDay: hour,
          severity: avgStress,
          duration: 60,
          recovery: 15
        });
      }
    });

    return patterns;
  }

  /**
   * Calculate optimal session length
   */
  private calculateOptimalSessionLength(sessions: WorkSession[]): number {
    const sessionLengths = sessions
      .filter(session => session.endTime)
      .map(session => (session.endTime!.getTime() - session.startTime.getTime()) / 60000);

    if (sessionLengths.length === 0) return 25; // Default

    // Find the session length that correlates with highest productivity
    const lengthProductivityMap = new Map<number, number[]>();
    
    sessions.forEach(session => {
      if (session.endTime && session.productivity) {
        const length = Math.round((session.endTime.getTime() - session.startTime.getTime()) / 60000 / 5) * 5;
        if (!lengthProductivityMap.has(length)) {
          lengthProductivityMap.set(length, []);
        }
        lengthProductivityMap.get(length)!.push(session.productivity);
      }
    });

    let bestLength = 25;
    let bestProductivity = 0;

    lengthProductivityMap.forEach((productivityScores, length) => {
      if (productivityScores.length >= 3) {
        const avgProductivity = productivityScores.reduce((sum, p) => sum + p, 0) / productivityScores.length;
        if (avgProductivity > bestProductivity) {
          bestProductivity = avgProductivity;
          bestLength = length;
        }
      }
    });

    return Math.max(15, Math.min(60, bestLength));
  }

  /**
   * Calculate preferred break duration
   */
  private calculatePreferredBreakDuration(sessions: WorkSession[]): number {
    // Analyze break durations from session history
    // For now, return a reasonable default
    return 5;
  }

  /**
   * Get default pattern for new users
   */
  private getDefaultPattern(): UserPattern {
    return {
      optimalSessionLength: 25,
      preferredBreakDuration: 5,
      productivityRhythm: [
        50, 45, 40, 35, 40, 50, 65, 75, 85, 90, 88, 85,
        80, 82, 88, 90, 85, 80, 75, 70, 65, 60, 55, 50
      ],
      stressPatterns: [],
      breakPreferences: [BreakType.MICRO, BreakType.SHORT]
    };
  }

  /**
   * Update last break time
   */
  setLastBreakTime(time: Date): void {
    this.lastBreakTime = time;
  }

  /**
   * Get current metrics for analytics
   */
  getPersonalizedMetrics(): PersonalizedMetrics {
    return { ...this.userMetrics };
  }
}

// Singleton instance
export const aiBreakEngine = new AIBreakEngine();