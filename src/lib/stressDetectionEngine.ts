import {
  EnhancedBiometricData,
  DeveloperState,
  StressIndicator,
  StressAnalysis,
  StressIntervention,
  WorkSession,
  KeyboardDynamics,
  MouseMovement,
  PostureAnalysis,
  EyeHealthMetrics
} from '../types';

interface BehaviorData {
  typingPatterns: {
    speed: number;
    rhythm: number;
    consistency: number;
    errorRate: number;
    pauseFrequency: number;
  };
  mouseActivity: {
    clickRate: number;
    movementJitter: number;
    scrollBehavior: number;
    precisionScore: number;
  };
  codeActivity: {
    linesPerMinute: number;
    deletionRate: number;
    undoFrequency: number;
    taskSwitching: number;
  };
  sessionMetrics: {
    focusTime: number;
    breakTaken: boolean;
    interruptionCount: number;
  };
}

interface EnvironmentalFactors {
  noiseLevel: number;
  lightingConditions: number;
  temperature: number;
  timeOfDay: number;
  workload: number;
  deadlinePressure: number;
}

interface StressPattern {
  timeOfDay: number;
  dayOfWeek: number;
  stressLevel: number;
  triggers: string[];
  duration: number;
  recovery: number;
}

interface StressProfile {
  baselineStress: number;
  stressTriggers: string[];
  stressPatterns: StressPattern[];
  recoveryMethods: string[];
  preferredInterventions: string[];
}

/**
 * Advanced Stress Detection Engine
 * Multi-modal analysis using physiological, behavioral, and environmental data
 */
export class StressDetectionEngine {
  private stressProfile: StressProfile;
  private stressHistory: StressAnalysis[] = [];
  private interventionHistory: StressIntervention[] = [];
  private baselineMetrics: Map<string, number> = new Map();
  private learningData: { input: number[], output: number }[] = [];
  
  // Detection thresholds and weights
  private readonly PHYSIOLOGICAL_WEIGHT = 0.4;
  private readonly BEHAVIORAL_WEIGHT = 0.35;
  private readonly ENVIRONMENTAL_WEIGHT = 0.15;
  private readonly TEMPORAL_WEIGHT = 0.1;
  
  // Baseline establishment period
  private readonly BASELINE_SESSIONS = 10;
  private readonly LEARNING_RATE = 0.1;

  constructor() {
    this.stressProfile = this.initializeStressProfile();
    this.initializeBaselines();
  }

  /**
   * Initialize stress profile with defaults
   */
  private initializeStressProfile(): StressProfile {
    return {
      baselineStress: 30,
      stressTriggers: [],
      stressPatterns: [],
      recoveryMethods: [],
      preferredInterventions: []
    };
  }

  /**
   * Initialize baseline metrics
   */
  private initializeBaselines(): void {
    this.baselineMetrics.set('heartRate', 72);
    this.baselineMetrics.set('typingSpeed', 60);
    this.baselineMetrics.set('typingRhythm', 80);
    this.baselineMetrics.set('mouseVelocity', 50);
    this.baselineMetrics.set('blinkRate', 15);
    this.baselineMetrics.set('postureScore', 75);
  }

  /**
   * Main stress detection method
   */
  detectStress(
    biometricData: EnhancedBiometricData,
    developerState: DeveloperState,
    behaviorData: BehaviorData,
    environmentalFactors: EnvironmentalFactors
  ): StressAnalysis {
    // Analyze different stress indicators
    const physiologicalStress = this.analyzePhysiologicalIndicators(biometricData);
    const behavioralStress = this.analyzeBehavioralPatterns(behaviorData);
    const environmentalStress = this.analyzeEnvironmentalFactors(environmentalFactors);
    const temporalStress = this.analyzeTemporalFactors();

    // Calculate weighted overall stress
    const overallStress = (
      physiologicalStress.level * this.PHYSIOLOGICAL_WEIGHT +
      behavioralStress.level * this.BEHAVIORAL_WEIGHT +
      environmentalStress.level * this.ENVIRONMENTAL_WEIGHT +
      temporalStress.level * this.TEMPORAL_WEIGHT
    );

    // Combine all indicators
    const allIndicators = [
      ...physiologicalStress.indicators,
      ...behavioralStress.indicators,
      ...environmentalStress.indicators,
      ...temporalStress.indicators
    ];

    // Generate stress analysis
    const analysis: StressAnalysis = {
      stressLevel: Math.min(100, Math.max(0, overallStress)),
      primaryIndicators: this.identifyPrimaryStressors(allIndicators),
      recommendations: this.generateStressRecommendations(overallStress, allIndicators),
      interventions: this.suggestInterventions(overallStress, allIndicators),
      trend: this.calculateStressTrend()
    };

    // Learn from the data
    this.updateLearningModel(allIndicators, overallStress);

    // Store in history
    this.stressHistory.push(analysis);
    if (this.stressHistory.length > 100) {
      this.stressHistory = this.stressHistory.slice(-100);
    }

    return analysis;
  }

  /**
   * Analyze physiological stress indicators
   */
  private analyzePhysiologicalIndicators(biometric: EnhancedBiometricData): {
    level: number;
    indicators: StressIndicator[];
  } {
    const indicators: StressIndicator[] = [];
    let totalStress = 0;
    let totalWeight = 0;

    // Heart Rate Analysis
    if (biometric.heartRate) {
      const baseline = this.baselineMetrics.get('heartRate') || 72;
      const deviation = Math.abs(biometric.heartRate - baseline) / baseline;
      const stressLevel = Math.min(100, deviation * 100);
      
      indicators.push({
        type: 'physiological',
        metric: 'heart_rate',
        value: biometric.heartRate,
        threshold: baseline * 1.2,
        weight: 0.25
      });

      totalStress += stressLevel * 0.25;
      totalWeight += 0.25;
    }

    // Posture Stress Analysis
    const postureStress = this.analyzePostureStress(biometric.postureAnalysis);
    indicators.push({
      type: 'physiological',
      metric: 'posture_deviation',
      value: 100 - postureStress,
      threshold: 70,
      weight: 0.2
    });
    totalStress += postureStress * 0.2;
    totalWeight += 0.2;

    // Eye Health Stress
    const eyeStress = this.analyzeEyeStress(biometric.eyeHealth);
    indicators.push({
      type: 'physiological',
      metric: 'eye_strain',
      value: eyeStress,
      threshold: 60,
      weight: 0.15
    });
    totalStress += eyeStress * 0.15;
    totalWeight += 0.15;

    // Breathing Pattern (simulated based on other metrics)
    const breathingStress = this.estimateBreathingStress(biometric);
    indicators.push({
      type: 'physiological',
      metric: 'breathing_pattern',
      value: breathingStress,
      threshold: 50,
      weight: 0.1
    });
    totalStress += breathingStress * 0.1;
    totalWeight += 0.1;

    return {
      level: totalWeight > 0 ? totalStress / totalWeight : 0,
      indicators
    };
  }

  /**
   * Analyze behavioral stress patterns
   */
  private analyzeBehavioralPatterns(behavior: BehaviorData): {
    level: number;
    indicators: StressIndicator[];
  } {
    const indicators: StressIndicator[] = [];
    let totalStress = 0;
    let totalWeight = 0;

    // Typing Pattern Analysis
    const typingStress = this.analyzeTypingStress(behavior.typingPatterns);
    indicators.push({
      type: 'behavioral',
      metric: 'typing_consistency',
      value: 100 - behavior.typingPatterns.consistency,
      threshold: 40,
      weight: 0.3
    });
    totalStress += typingStress * 0.3;
    totalWeight += 0.3;

    // Mouse Movement Analysis  
    const mouseStress = this.analyzeMouseStress(behavior.mouseActivity);
    indicators.push({
      type: 'behavioral',
      metric: 'mouse_jitter',
      value: behavior.mouseActivity.movementJitter,
      threshold: 30,
      weight: 0.25
    });
    totalStress += mouseStress * 0.25;
    totalWeight += 0.25;

    // Code Activity Analysis
    const codeStress = this.analyzeCodeActivityStress(behavior.codeActivity);
    indicators.push({
      type: 'behavioral',
      metric: 'code_deletion_rate',
      value: behavior.codeActivity.deletionRate,
      threshold: 20,
      weight: 0.2
    });
    totalStress += codeStress * 0.2;
    totalWeight += 0.2;

    // Session Pattern Analysis
    const sessionStress = this.analyzeSessionStress(behavior.sessionMetrics);
    indicators.push({
      type: 'behavioral',
      metric: 'interruption_frequency',
      value: behavior.sessionMetrics.interruptionCount,
      threshold: 5,
      weight: 0.15
    });
    totalStress += sessionStress * 0.15;
    totalWeight += 0.15;

    return {
      level: totalWeight > 0 ? totalStress / totalWeight : 0,
      indicators
    };
  }

  /**
   * Analyze environmental stress factors
   */
  private analyzeEnvironmentalFactors(env: EnvironmentalFactors): {
    level: number;
    indicators: StressIndicator[];
  } {
    const indicators: StressIndicator[] = [];
    let totalStress = 0;
    let totalWeight = 0;

    // Noise Level Analysis
    indicators.push({
      type: 'environmental',
      metric: 'noise_level',
      value: env.noiseLevel,
      threshold: 50,
      weight: 0.3
    });
    const noiseStress = Math.max(0, Math.min(100, (env.noiseLevel - 40) * 2));
    totalStress += noiseStress * 0.3;
    totalWeight += 0.3;

    // Lighting Conditions
    indicators.push({
      type: 'environmental',
      metric: 'lighting_quality',
      value: env.lightingConditions,
      threshold: 70,
      weight: 0.2
    });
    const lightStress = Math.max(0, 70 - env.lightingConditions);
    totalStress += lightStress * 0.2;
    totalWeight += 0.2;

    // Workload Pressure
    indicators.push({
      type: 'environmental',
      metric: 'workload_pressure',
      value: env.workload,
      threshold: 70,
      weight: 0.25
    });
    const workloadStress = Math.max(0, env.workload - 50);
    totalStress += workloadStress * 0.25;
    totalWeight += 0.25;

    // Deadline Pressure
    indicators.push({
      type: 'environmental',
      metric: 'deadline_pressure',
      value: env.deadlinePressure,
      threshold: 60,
      weight: 0.25
    });
    totalStress += env.deadlinePressure * 0.25;
    totalWeight += 0.25;

    return {
      level: totalWeight > 0 ? totalStress / totalWeight : 0,
      indicators
    };
  }

  /**
   * Analyze temporal stress factors
   */
  private analyzeTemporalFactors(): {
    level: number;
    indicators: StressIndicator[];
  } {
    const currentHour = new Date().getHours();
    const currentDay = new Date().getDay();
    
    const indicators: StressIndicator[] = [];
    let temporalStress = 0;

    // Time of day stress patterns
    let timeStress = 0;
    if (currentHour < 9 || currentHour > 18) {
      timeStress = 20; // Working outside normal hours
    } else if (currentHour >= 13 && currentHour <= 15) {
      timeStress = 10; // Afternoon dip
    }

    indicators.push({
      type: 'behavioral',
      metric: 'work_time_stress',
      value: timeStress,
      threshold: 15,
      weight: 0.6
    });

    // Day of week patterns
    let dayStress = 0;
    if (currentDay === 1) dayStress = 25; // Monday
    else if (currentDay === 5) dayStress = 20; // Friday
    else if (currentDay === 0 || currentDay === 6) dayStress = 30; // Weekend work

    indicators.push({
      type: 'behavioral',
      metric: 'day_of_week_stress',
      value: dayStress,
      threshold: 20,
      weight: 0.4
    });

    temporalStress = timeStress * 0.6 + dayStress * 0.4;

    return {
      level: temporalStress,
      indicators
    };
  }

  /**
   * Analyze posture-related stress
   */
  private analyzePostureStress(posture: PostureAnalysis): number {
    const deviations = [
      Math.max(0, 15 - posture.headTilt) / 15 * 100,
      posture.shoulderSymmetry,
      posture.spinalCurvature
    ];

    const averageDeviation = deviations.reduce((sum, dev) => sum + dev, 0) / deviations.length;
    return Math.max(0, 100 - averageDeviation);
  }

  /**
   * Analyze eye health stress indicators
   */
  private analyzeEyeStress(eyeHealth: EyeHealthMetrics): number {
    const stressFactors = [
      eyeHealth.strainLevel,
      eyeHealth.dryness,
      eyeHealth.fatigue,
      Math.max(0, 20 - eyeHealth.blinkRate) * 5 // Low blink rate stress
    ];

    return stressFactors.reduce((sum, factor) => sum + factor, 0) / stressFactors.length;
  }

  /**
   * Estimate breathing pattern stress (simulation)
   */
  private estimateBreathingStress(biometric: EnhancedBiometricData): number {
    // In a real implementation, this would use actual breathing sensors
    // For now, estimate based on other stress indicators
    let breathingStress = 0;
    
    if (biometric.heartRate && biometric.heartRate > 85) {
      breathingStress += 30;
    }
    
    if (biometric.postureAnalysis.upperBodyAlignment < 70) {
      breathingStress += 20; // Poor posture affects breathing
    }

    return Math.min(100, breathingStress);
  }

  /**
   * Analyze typing pattern stress
   */
  private analyzeTypingStress(typing: BehaviorData['typingPatterns']): number {
    const baseline = {
      speed: this.baselineMetrics.get('typingSpeed') || 60,
      rhythm: this.baselineMetrics.get('typingRhythm') || 80
    };

    const speedDeviation = Math.abs(typing.speed - baseline.speed) / baseline.speed;
    const rhythmDeviation = Math.abs(typing.rhythm - baseline.rhythm) / baseline.rhythm;
    
    const stressIndicators = [
      speedDeviation * 50,
      rhythmDeviation * 50,
      (100 - typing.consistency) * 0.8,
      typing.errorRate * 2,
      typing.pauseFrequency * 1.5
    ];

    return Math.min(100, stressIndicators.reduce((sum, stress) => sum + stress, 0) / stressIndicators.length);
  }

  /**
   * Analyze mouse movement stress
   */
  private analyzeMouseStress(mouse: BehaviorData['mouseActivity']): number {
    const stressFactors = [
      mouse.movementJitter * 2,
      Math.max(0, 100 - mouse.precisionScore),
      Math.max(0, mouse.clickRate - 20) * 2 // High click rate indicates stress
    ];

    return Math.min(100, stressFactors.reduce((sum, factor) => sum + factor, 0) / stressFactors.length);
  }

  /**
   * Analyze code activity stress patterns
   */
  private analyzeCodeActivityStress(code: BehaviorData['codeActivity']): number {
    const stressIndicators = [
      code.deletionRate * 3, // High deletion rate indicates uncertainty/stress
      code.undoFrequency * 4, // Frequent undos indicate indecision
      code.taskSwitching * 2, // Frequent task switching
      Math.max(0, 20 - code.linesPerMinute) * 2 // Very low productivity
    ];

    return Math.min(100, stressIndicators.reduce((sum, stress) => sum + stress, 0) / stressIndicators.length);
  }

  /**
   * Analyze session-level stress indicators
   */
  private analyzeSessionStress(session: BehaviorData['sessionMetrics']): number {
    let sessionStress = 0;

    // Long focus periods without breaks
    if (session.focusTime > 90 && !session.breakTaken) {
      sessionStress += 40;
    }

    // High interruption count
    sessionStress += Math.min(40, session.interruptionCount * 8);

    return Math.min(100, sessionStress);
  }

  /**
   * Identify primary stress contributors
   */
  private identifyPrimaryStressors(indicators: StressIndicator[]): StressIndicator[] {
    return indicators
      .filter(indicator => {
        const normalizedValue = indicator.value / indicator.threshold;
        return normalizedValue > 1.2; // 20% above threshold
      })
      .sort((a, b) => (b.value / b.threshold) - (a.value / a.threshold))
      .slice(0, 5); // Top 5 stressors
  }

  /**
   * Generate stress management recommendations
   */
  private generateStressRecommendations(stressLevel: number, indicators: StressIndicator[]): string[] {
    const recommendations: string[] = [];

    if (stressLevel > 80) {
      recommendations.push('Take an immediate 10-15 minute break');
      recommendations.push('Practice deep breathing exercises');
    } else if (stressLevel > 60) {
      recommendations.push('Consider taking a 5-minute micro-break');
      recommendations.push('Check your posture and workspace ergonomics');
    } else if (stressLevel > 40) {
      recommendations.push('Monitor your stress levels closely');
      recommendations.push('Ensure you\'re taking regular breaks');
    }

    // Specific recommendations based on primary stressors
    const primaryStressors = this.identifyPrimaryStressors(indicators);
    primaryStressors.forEach(stressor => {
      switch (stressor.metric) {
        case 'heart_rate':
          recommendations.push('Practice calming techniques to lower heart rate');
          break;
        case 'posture_deviation':
          recommendations.push('Adjust your sitting position and workspace setup');
          break;
        case 'eye_strain':
          recommendations.push('Follow the 20-20-20 rule for eye rest');
          break;
        case 'typing_consistency':
          recommendations.push('Slow down and focus on steady typing rhythm');
          break;
        case 'noise_level':
          recommendations.push('Consider using noise-canceling headphones');
          break;
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  /**
   * Suggest appropriate stress interventions
   */
  private suggestInterventions(stressLevel: number, indicators: StressIndicator[]): StressIntervention[] {
    const interventions: StressIntervention[] = [];

    if (stressLevel > 75) {
      interventions.push({
        type: 'breathing',
        urgency: 'immediate',
        duration: 5,
        effectiveness: 85,
        instructions: [
          'Stop what you\'re doing immediately',
          'Take 10 deep, slow breaths',
          'Focus only on your breathing',
          'Count each breath: in for 4, hold for 4, out for 6'
        ]
      });

      interventions.push({
        type: 'break',
        urgency: 'immediate',
        duration: 15,
        effectiveness: 90,
        instructions: [
          'Step away from your workstation',
          'Take a walk or do light stretching',
          'Avoid screens during this time',
          'Practice mindfulness or meditation'
        ]
      });
    } else if (stressLevel > 50) {
      interventions.push({
        type: 'meditation',
        urgency: 'high',
        duration: 10,
        effectiveness: 75,
        instructions: [
          'Find a comfortable position',
          'Close your eyes and focus on breathing',
          'Use a guided meditation app if helpful',
          'Let thoughts pass without judgment'
        ]
      });

      interventions.push({
        type: 'movement',
        urgency: 'medium',
        duration: 5,
        effectiveness: 70,
        instructions: [
          'Do neck and shoulder rolls',
          'Stretch your arms and wrists',
          'Take a few steps around your workspace',
          'Do some gentle yoga poses'
        ]
      });
    } else if (stressLevel > 30) {
      interventions.push({
        type: 'breathing',
        urgency: 'low',
        duration: 3,
        effectiveness: 60,
        instructions: [
          'Take 5 conscious deep breaths',
          'Focus on exhaling longer than inhaling',
          'Continue working with mindful breathing'
        ]
      });
    }

    return interventions;
  }

  /**
   * Calculate stress trend
   */
  private calculateStressTrend(): 'increasing' | 'stable' | 'decreasing' {
    if (this.stressHistory.length < 3) return 'stable';

    const recent = this.stressHistory.slice(-3);
    const trend = recent[2].stressLevel - recent[0].stressLevel;

    if (trend > 10) return 'increasing';
    if (trend < -10) return 'decreasing';
    return 'stable';
  }

  /**
   * Update machine learning model with new data
   */
  private updateLearningModel(indicators: StressIndicator[], stressLevel: number): void {
    const input = indicators.map(indicator => indicator.value / indicator.threshold);
    this.learningData.push({ input, output: stressLevel });

    // Keep only recent learning data
    if (this.learningData.length > 1000) {
      this.learningData = this.learningData.slice(-1000);
    }
  }

  /**
   * Update user stress profile based on patterns
   */
  updateStressProfile(interventionRating: number, interventionType: string): void {
    // Update preferred interventions based on effectiveness ratings
    if (interventionRating >= 4) {
      if (!this.stressProfile.preferredInterventions.includes(interventionType)) {
        this.stressProfile.preferredInterventions.push(interventionType);
      }
    }
  }

  /**
   * Get stress pattern analysis for the day/week
   */
  getStressPatterns(timeframe: 'day' | 'week' | 'month'): StressPattern[] {
    // Analyze stress history to identify patterns
    const cutoffTime = new Date();
    if (timeframe === 'day') cutoffTime.setHours(cutoffTime.getHours() - 24);
    else if (timeframe === 'week') cutoffTime.setDate(cutoffTime.getDate() - 7);
    else cutoffTime.setMonth(cutoffTime.getMonth() - 1);

    // Group stress data by time periods and identify patterns
    // This would involve more complex analysis in a real implementation
    
    return this.stressProfile.stressPatterns;
  }

  /**
   * Get current stress profile
   */
  getStressProfile(): StressProfile {
    return { ...this.stressProfile };
  }

  /**
   * Get stress history for analysis
   */
  getStressHistory(limit: number = 50): StressAnalysis[] {
    return this.stressHistory.slice(-limit);
  }
}

// Singleton instance
export const stressDetectionEngine = new StressDetectionEngine();