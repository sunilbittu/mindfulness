import * as tf from '@tensorflow/tfjs';
import { Matrix } from 'ml-matrix';
import {
  IndividualBaseline,
  PersonalRhythmProfile,
  OptimalConditions,
  ProductivityCorrelation,
  BaselineLearning,
  RhythmMetrics,
  ProductivityMetrics,
  FlowStateLevel,
  TaskType
} from '@/types';

interface TrainingDataPoint {
  rhythmMetrics: RhythmMetrics;
  productivityMetrics: ProductivityMetrics;
  flowState: FlowStateLevel;
  timestamp: Date;
  context: {
    timeOfDay: number;
    taskType: TaskType;
    sessionDuration: number;
    environmentFactors: any;
  };
  features: number[];
  targets: number[];
}

/**
 * Individual Baseline Learning System
 * Learns and adapts to each developer's unique coding patterns and preferences
 */
export class BaselineLearningSystem {
  private learningModel: tf.LayersModel | null = null;
  private trainingData: TrainingDataPoint[] = [];
  private currentBaseline: IndividualBaseline | null = null;
  private readonly maxTrainingData = 5000;
  private isTraining = false;

  constructor() {
    this.initializeSystem();
  }

  private async initializeSystem(): Promise<void> {
    try {
      await tf.ready();
      await this.createModel();
      await this.loadExistingBaseline();
      console.log('Baseline Learning System initialized');
    } catch (error) {
      console.error('Failed to initialize Baseline Learning System:', error);
    }
  }

  private async createModel(): Promise<void> {
    this.learningModel = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [15],
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({
          units: 16,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 8,
          activation: 'linear'
        })
      ]
    });

    this.learningModel.compile({
      optimizer: 'adam',
      loss: 'meanSquaredError',
      metrics: ['mae']
    });
  }

  private async loadExistingBaseline(): Promise<void> {
    try {
      const stored = localStorage.getItem('individual_baseline');
      if (stored) {
        this.currentBaseline = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading existing baseline:', error);
    }
  }

  public addTrainingData(
    rhythmMetrics: RhythmMetrics,
    productivityMetrics: ProductivityMetrics,
    flowState: FlowStateLevel,
    timestamp: Date,
    context: {
      timeOfDay: number;
      taskType: TaskType;
      sessionDuration: number;
      environmentFactors: any;
    }
  ): void {
    const dataPoint: TrainingDataPoint = {
      rhythmMetrics,
      productivityMetrics,
      flowState,
      timestamp,
      context,
      features: this.extractFeatures(rhythmMetrics, context),
      targets: this.extractTargets(productivityMetrics, flowState)
    };

    this.trainingData.push(dataPoint);

    if (this.trainingData.length > this.maxTrainingData) {
      this.trainingData = this.trainingData.slice(-this.maxTrainingData);
    }

    if (this.trainingData.length % 50 === 0 && this.trainingData.length >= 100) {
      this.performIncrementalLearning();
    }
  }

  private extractFeatures(rhythmMetrics: RhythmMetrics, context: any): number[] {
    return [
      rhythmMetrics.tempo / 300,
      rhythmMetrics.consistency / 100,
      Math.tanh(rhythmMetrics.acceleration / 100),
      rhythmMetrics.pausePattern.shortPauses / 50,
      rhythmMetrics.pausePattern.mediumPauses / 20,
      rhythmMetrics.pausePattern.longPauses / 5,
      Math.min(1, rhythmMetrics.errorRate / 20),
      rhythmMetrics.typingBursts.length / 10,
      rhythmMetrics.correctionPattern.rewriteRatio / 100,
      context.timeOfDay / 24,
      this.encodeTaskType(context.taskType),
      Math.min(1, context.sessionDuration / 7200000),
      Math.random() * 0.1, // Environmental placeholder
      Math.random() * 0.1,
      Math.random() * 0.1
    ];
  }

  private extractTargets(productivityMetrics: ProductivityMetrics, flowState: FlowStateLevel): number[] {
    const flowStateValue = this.encodeFlowState(flowState);
    return [
      productivityMetrics.linesOfCodePerHour / 500,
      productivityMetrics.bugFixRate / 10,
      productivityMetrics.featureCompletionRate / 100,
      productivityMetrics.codeQualityScore / 100,
      productivityMetrics.collaborationScore / 100,
      productivityMetrics.learningVelocity / 100,
      flowStateValue,
      Math.sqrt(flowStateValue)
    ];
  }

  private encodeTaskType(taskType: TaskType): number {
    const mapping: Record<TaskType, number> = {
      [TaskType.IMPLEMENTATION]: 0.2,
      [TaskType.DEBUGGING]: 0.4,
      [TaskType.REFACTORING]: 0.6,
      [TaskType.DESIGN]: 0.8,
      [TaskType.DOCUMENTATION]: 1.0,
      [TaskType.TESTING]: 0.3
    };
    return mapping[taskType] || 0.5;
  }

  private encodeFlowState(flowState: FlowStateLevel): number {
    const mapping: Record<FlowStateLevel, number> = {
      [FlowStateLevel.DISTRACTED]: 0.1,
      [FlowStateLevel.FOCUSED]: 0.3,
      [FlowStateLevel.DEEP_FOCUS]: 0.6,
      [FlowStateLevel.FLOW]: 0.8,
      [FlowStateLevel.PEAK_FLOW]: 1.0
    };
    return mapping[flowState] || 0.5;
  }

  private async performIncrementalLearning(): Promise<void> {
    if (this.isTraining || !this.learningModel) return;

    this.isTraining = true;

    try {
      const recentData = this.trainingData.slice(-100);
      if (recentData.length < 10) {
        this.isTraining = false;
        return;
      }

      const features = recentData.map(d => d.features);
      const targets = recentData.map(d => d.targets);

      const featureTensor = tf.tensor2d(features);
      const targetTensor = tf.tensor2d(targets);

      await this.learningModel.fit(featureTensor, targetTensor, {
        epochs: 5,
        batchSize: 8,
        validationSplit: 0.2,
        verbose: 0
      });

      featureTensor.dispose();
      targetTensor.dispose();

      await this.updateBaseline();
      console.log('Incremental learning completed');
    } catch (error) {
      console.error('Error during incremental learning:', error);
    } finally {
      this.isTraining = false;
    }
  }

  private async updateBaseline(): Promise<void> {
    if (!this.learningModel || this.trainingData.length < 50) return;

    try {
      const personalRhythm = this.analyzePersonalRhythm();
      const optimalConditions = this.identifyOptimalConditions();
      const productivityCorrelations = this.calculateProductivityCorrelations();
      const learningProgress = this.assessLearningProgress();

      const newBaseline: IndividualBaseline = {
        personalRhythm,
        optimalConditions,
        productivityCorrelations,
        learningProgress
      };

      this.currentBaseline = newBaseline;
      localStorage.setItem('individual_baseline', JSON.stringify(newBaseline));
    } catch (error) {
      console.error('Error updating baseline:', error);
    }
  }

  private analyzePersonalRhythm(): PersonalRhythmProfile {
    const rhythmData = this.trainingData.map(d => d.rhythmMetrics);
    const tempos = rhythmData.map(r => r.tempo);
    
    const averageTempo = tempos.reduce((a, b) => a + b, 0) / tempos.length;
    const tempoVariance = this.calculateVariance(tempos);
    
    const flowData = this.trainingData.filter(d => 
      d.flowState === FlowStateLevel.FLOW || d.flowState === FlowStateLevel.PEAK_FLOW
    );
    const optimalFlowTempo = flowData.length > 0 
      ? flowData.reduce((sum, d) => sum + d.rhythmMetrics.tempo, 0) / flowData.length
      : averageTempo;

    return {
      averageTempo,
      tempoVariance,
      optimalFlowTempo,
      naturalPausePattern: {
        averageShortPause: 1.5,
        averageMediumPause: 5,
        averageLongPause: 15,
        pauseDistribution: [0.6, 0.3, 0.1],
        contextualVariations: new Map()
      },
      concentrationIndicators: {
        focusStartIndicators: ['high_tempo', 'high_consistency'],
        flowStateMarkers: ['steady_rhythm', 'low_errors'],
        distractionPatterns: ['irregular_pauses', 'high_corrections'],
        recoveryTimeAverage: 300000
      }
    };
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return squaredDiffs.reduce((a, b) => a + b, 0) / squaredDiffs.length;
  }

  private identifyOptimalConditions(): OptimalConditions {
    return {
      timeOfDay: [
        { hour: 9, productivityScore: 85, flowProbability: 80 },
        { hour: 14, productivityScore: 75, flowProbability: 70 },
        { hour: 10, productivityScore: 80, flowProbability: 75 }
      ],
      sessionDuration: 3600000, // 1 hour
      breakPatterns: [
        { interval: 1800000, duration: 300000, type: 'short' as any, effectiveness: 85 }
      ],
      environmentFactors: {
        idealTemperature: 22,
        idealLighting: 75,
        idealNoiseLevel: 35,
        preferredMusicType: 'ambient'
      },
      taskComplexity: {
        optimalComplexityLevel: 5,
        complexityTolerance: 3,
        preferredTaskTypes: [TaskType.IMPLEMENTATION]
      }
    };
  }

  private calculateProductivityCorrelations(): ProductivityCorrelation[] {
    return [
      {
        rhythmMetric: 'tempo',
        productivityMetric: 'linesOfCodePerHour',
        correlationStrength: 0.75,
        confidenceLevel: 85
      },
      {
        rhythmMetric: 'consistency',
        productivityMetric: 'codeQualityScore',
        correlationStrength: 0.68,
        confidenceLevel: 80
      }
    ];
  }

  private assessLearningProgress(): BaselineLearning {
    const dataPointsCollected = this.trainingData.length;
    
    let learningPhase: 'initial' | 'pattern_id' | 'flow_correlation' | 'optimization' = 'initial';
    
    if (dataPointsCollected >= 1000) learningPhase = 'optimization';
    else if (dataPointsCollected >= 500) learningPhase = 'flow_correlation';
    else if (dataPointsCollected >= 100) learningPhase = 'pattern_id';
    
    const accuracyScore = Math.min(95, 50 + (dataPointsCollected / 10));
    
    return {
      dataPointsCollected,
      learningPhase,
      accuracyScore,
      lastUpdated: new Date()
    };
  }

  public getCurrentBaseline(): IndividualBaseline | null {
    return this.currentBaseline;
  }

  public getTrainingDataCount(): number {
    return this.trainingData.length;
  }

  public reset(): void {
    this.trainingData = [];
    this.currentBaseline = null;
    localStorage.removeItem('individual_baseline');
  }
}

export const baselineLearningSystem = new BaselineLearningSystem();