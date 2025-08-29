import * as tf from '@tensorflow/tfjs';
import { Matrix } from 'ml-matrix';
import {
  KeystrokeEvent,
  RhythmMetrics,
  PauseAnalysis,
  TypingBurst,
  CorrectionMetrics,
  IndividualBaseline,
  PersonalRhythmProfile,
  FlowStateLevel,
  CodeContext,
  TaskType
} from '@/types';

/**
 * Advanced Keystroke Rhythm Detection Engine
 * Analyzes typing patterns to detect flow states and predict optimal coding conditions
 */
export class RhythmDetectionEngine {
  private keystrokeBuffer: KeystrokeEvent[] = [];
  private historicalData: RhythmMetrics[] = [];
  private personalBaseline: IndividualBaseline | null = null;
  private mlModel: tf.LayersModel | null = null;
  private readonly bufferSize = 1000; // Maximum keystroke events to keep in memory
  private readonly analysisWindow = 60000; // 1 minute analysis window in ms

  constructor() {
    this.initializeEngine();
  }

  /**
   * Initialize the rhythm detection engine
   */
  private async initializeEngine(): Promise<void> {
    try {
      // Initialize TensorFlow.js
      await tf.ready();
      
      // Load or create ML model for rhythm analysis
      await this.initializeMLModel();
      
      // Set up keystroke event listeners
      this.setupKeystrokeListeners();
      
      console.log('Rhythm Detection Engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Rhythm Detection Engine:', error);
    }
  }

  /**
   * Initialize machine learning model for rhythm prediction
   */
  private async initializeMLModel(): Promise<void> {
    try {
      // Try to load existing model from localStorage or create new one
      const modelData = localStorage.getItem('rhythm_model');
      
      if (modelData) {
        // Load existing model
        const model = JSON.parse(modelData);
        this.mlModel = await tf.loadLayersModel(tf.io.fromMemory(model));
      } else {
        // Create new model architecture
        this.mlModel = this.createRhythmModel();
      }
    } catch (error) {
      console.error('Error initializing ML model:', error);
      // Fallback to basic rhythm analysis without ML
      this.mlModel = null;
    }
  }

  /**
   * Create TensorFlow model for rhythm analysis
   */
  private createRhythmModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [10], // 10 rhythm features
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({
          units: 16,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 5, // 5 flow state levels
          activation: 'softmax'
        })
      ]
    });

    model.compile({
      optimizer: 'adam',
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  /**
   * Set up keystroke event listeners
   */
  private setupKeystrokeListeners(): void {
    if (typeof window !== 'undefined') {
      let lastKeystroke = 0;
      let keyDownTime: Record<string, number> = {};

      // Key down event
      window.addEventListener('keydown', (event) => {
        const now = Date.now();
        keyDownTime[event.code] = now;
        
        // Capture basic context
        const context = this.getCurrentCodeContext();
        
        // Don't record if interval is too long (likely user was away)
        const interval = now - lastKeystroke;
        if (interval < 10000) { // Less than 10 seconds
          const keystrokeEvent: Partial<KeystrokeEvent> = {
            timestamp: now,
            key: event.code,
            interval,
            context
          };
          
          this.recordPartialKeystroke(keystrokeEvent);
        }
        
        lastKeystroke = now;
      });

      // Key up event
      window.addEventListener('keyup', (event) => {
        const now = Date.now();
        const keyDown = keyDownTime[event.code];
        
        if (keyDown) {
          const duration = now - keyDown;
          this.completeKeystroke(event.code, duration);
          delete keyDownTime[event.code];
        }
      });
    }
  }

  /**
   * Get current code context (simplified for demo)
   */
  private getCurrentCodeContext(): CodeContext {
    // In a real implementation, this would analyze the current editor state
    return {
      currentFile: 'unknown',
      language: 'typescript',
      lineNumber: 0,
      functionContext: 'unknown',
      complexityLevel: 5,
      taskType: TaskType.IMPLEMENTATION,
      codeStructure: {
        nestingLevel: 0,
        functionLength: 0,
        variableComplexity: 0,
        logicComplexity: 0,
        designPatterns: []
      }
    };
  }

  /**
   * Record partial keystroke data
   */
  private recordPartialKeystroke(partial: Partial<KeystrokeEvent>): void {
    // Store partial keystroke for completion
    this.pendingKeystrokes.set(partial.key!, partial);
  }

  private pendingKeystrokes = new Map<string, Partial<KeystrokeEvent>>();

  /**
   * Complete keystroke recording with duration and pressure
   */
  private completeKeystroke(key: string, duration: number): void {
    const partial = this.pendingKeystrokes.get(key);
    
    if (partial) {
      const complete: KeystrokeEvent = {
        ...partial,
        duration,
        pressure: Math.min(100, duration * 2), // Approximate pressure from duration
      } as KeystrokeEvent;

      this.addKeystroke(complete);
      this.pendingKeystrokes.delete(key);
    }
  }

  /**
   * Add keystroke event to buffer and trigger analysis
   */
  public addKeystroke(keystroke: KeystrokeEvent): void {
    this.keystrokeBuffer.push(keystroke);
    
    // Maintain buffer size
    if (this.keystrokeBuffer.length > this.bufferSize) {
      this.keystrokeBuffer = this.keystrokeBuffer.slice(-this.bufferSize);
    }

    // Trigger analysis if we have enough data
    if (this.keystrokeBuffer.length >= 10) {
      this.analyzeRhythm();
    }
  }

  /**
   * Analyze current rhythm from keystroke buffer
   */
  public analyzeRhythm(): RhythmMetrics {
    if (this.keystrokeBuffer.length < 5) {
      return this.getDefaultRhythmMetrics();
    }

    const now = Date.now();
    const windowData = this.keystrokeBuffer.filter(
      k => now - k.timestamp <= this.analysisWindow
    );

    if (windowData.length < 5) {
      return this.getDefaultRhythmMetrics();
    }

    const tempo = this.calculateTempo(windowData);
    const consistency = this.calculateConsistency(windowData);
    const acceleration = this.calculateAcceleration(windowData);
    const pausePattern = this.analyzePauses(windowData);
    const typingBursts = this.identifyTypingBursts(windowData);
    const errorRate = this.calculateErrorRate(windowData);
    const correctionPattern = this.analyzeCorrectionPattern(windowData);

    const metrics: RhythmMetrics = {
      tempo,
      consistency,
      acceleration,
      pausePattern,
      typingBursts,
      errorRate,
      correctionPattern
    };

    // Store metrics for historical analysis
    this.historicalData.push(metrics);
    if (this.historicalData.length > 1000) {
      this.historicalData = this.historicalData.slice(-1000);
    }

    return metrics;
  }

  /**
   * Calculate typing tempo (keystrokes per minute)
   */
  private calculateTempo(keystrokes: KeystrokeEvent[]): number {
    if (keystrokes.length < 2) return 0;
    
    const timeSpan = keystrokes[keystrokes.length - 1].timestamp - keystrokes[0].timestamp;
    const minutes = timeSpan / 60000;
    
    return minutes > 0 ? keystrokes.length / minutes : 0;
  }

  /**
   * Calculate rhythm consistency (0-100)
   */
  private calculateConsistency(keystrokes: KeystrokeEvent[]): number {
    if (keystrokes.length < 3) return 0;

    const intervals = keystrokes.slice(1).map((k, i) => 
      k.timestamp - keystrokes[i].timestamp
    );

    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => 
      sum + Math.pow(interval - mean, 2), 0
    ) / intervals.length;
    
    const standardDeviation = Math.sqrt(variance);
    const coefficientOfVariation = mean > 0 ? standardDeviation / mean : 1;
    
    // Convert to consistency score (lower CV = higher consistency)
    return Math.max(0, Math.min(100, 100 - (coefficientOfVariation * 50)));
  }

  /**
   * Calculate typing acceleration
   */
  private calculateAcceleration(keystrokes: KeystrokeEvent[]): number {
    if (keystrokes.length < 10) return 0;

    const windowSize = Math.floor(keystrokes.length / 2);
    const firstHalf = keystrokes.slice(0, windowSize);
    const secondHalf = keystrokes.slice(-windowSize);

    const firstTempo = this.calculateTempo(firstHalf);
    const secondTempo = this.calculateTempo(secondHalf);

    return secondTempo - firstTempo;
  }

  /**
   * Analyze pause patterns
   */
  private analyzePauses(keystrokes: KeystrokeEvent[]): PauseAnalysis {
    const intervals = keystrokes.slice(1).map((k, i) => 
      k.timestamp - keystrokes[i].timestamp
    );

    const shortPauses = intervals.filter(i => i < 2000).length;
    const mediumPauses = intervals.filter(i => i >= 2000 && i < 10000).length;
    const longPauses = intervals.filter(i => i >= 10000).length;

    const thinkingTime = intervals
      .filter(i => i >= 2000 && i < 10000)
      .reduce((sum, interval) => sum + interval, 0) / (mediumPauses || 1);

    const averagePauseLength = intervals.reduce((a, b) => a + b, 0) / intervals.length;

    return {
      shortPauses,
      mediumPauses,
      longPauses,
      thinkingTime,
      averagePauseLength
    };
  }

  /**
   * Identify typing bursts
   */
  private identifyTypingBursts(keystrokes: KeystrokeEvent[]): TypingBurst[] {
    const bursts: TypingBurst[] = [];
    let currentBurst: KeystrokeEvent[] = [];
    const burstThreshold = 2000; // 2 second gap ends a burst

    for (let i = 0; i < keystrokes.length; i++) {
      const current = keystrokes[i];
      
      if (currentBurst.length === 0) {
        currentBurst = [current];
      } else {
        const lastInBurst = currentBurst[currentBurst.length - 1];
        
        if (current.timestamp - lastInBurst.timestamp <= burstThreshold) {
          currentBurst.push(current);
        } else {
          // End current burst and start new one
          if (currentBurst.length >= 3) {
            bursts.push(this.createTypingBurst(currentBurst));
          }
          currentBurst = [current];
        }
      }
    }

    // Handle final burst
    if (currentBurst.length >= 3) {
      bursts.push(this.createTypingBurst(currentBurst));
    }

    return bursts;
  }

  /**
   * Create typing burst from keystroke sequence
   */
  private createTypingBurst(keystrokes: KeystrokeEvent[]): TypingBurst {
    const startTime = keystrokes[0].timestamp;
    const duration = keystrokes[keystrokes.length - 1].timestamp - startTime;
    const charactersTyped = keystrokes.length;
    const tempo = duration > 0 ? (charactersTyped / duration) * 60000 : 0;
    
    // Determine context based on keystroke patterns
    const context = this.determineBurstContext(keystrokes);

    return {
      startTime,
      duration,
      charactersTyped,
      tempo,
      context
    };
  }

  /**
   * Determine the context of a typing burst
   */
  private determineBurstContext(keystrokes: KeystrokeEvent[]): 'coding' | 'commenting' | 'debugging' | 'refactoring' {
    // Simple heuristic based on task type and pattern
    const hasCommentPatterns = keystrokes.some(k => k.key.includes('Slash'));
    const hasDebuggingPatterns = keystrokes.some(k => k.key.includes('F12') || k.key === 'F5');
    
    if (hasCommentPatterns) return 'commenting';
    if (hasDebuggingPatterns) return 'debugging';
    
    // Default based on rhythm patterns
    const avgInterval = keystrokes.slice(1).reduce((sum, k, i) => 
      sum + (k.timestamp - keystrokes[i].timestamp), 0
    ) / (keystrokes.length - 1);

    return avgInterval < 200 ? 'coding' : 'refactoring';
  }

  /**
   * Calculate error rate from backspace patterns
   */
  private calculateErrorRate(keystrokes: KeystrokeEvent[]): number {
    const backspaces = keystrokes.filter(k => k.key === 'Backspace').length;
    const totalKeys = keystrokes.length;
    
    return totalKeys > 0 ? (backspaces / totalKeys) * 100 : 0;
  }

  /**
   * Analyze correction patterns
   */
  private analyzeCorrectionPattern(keystrokes: KeystrokeEvent[]): CorrectionMetrics {
    const backspaces = keystrokes.filter(k => k.key === 'Backspace');
    const backspaceFrequency = backspaces.length;
    
    const deletionPatterns = this.analyzeDeletionPatterns(keystrokes);
    const totalChars = keystrokes.length;
    const correctedChars = backspaces.length;
    const rewriteRatio = totalChars > 0 ? (correctedChars / totalChars) * 100 : 0;
    
    const errorTypes = this.categorizeErrors(keystrokes);

    return {
      backspaceFrequency,
      deletionPatterns,
      rewriteRatio,
      errorTypes
    };
  }

  /**
   * Analyze deletion patterns
   */
  private analyzeDeletionPatterns(keystrokes: KeystrokeEvent[]) {
    // Implementation would analyze sequences of backspaces to determine deletion types
    return [];
  }

  /**
   * Categorize error types
   */
  private categorizeErrors(keystrokes: KeystrokeEvent[]) {
    // Implementation would analyze context around corrections to categorize errors
    return [];
  }

  /**
   * Get default rhythm metrics
   */
  private getDefaultRhythmMetrics(): RhythmMetrics {
    return {
      tempo: 0,
      consistency: 0,
      acceleration: 0,
      pausePattern: {
        shortPauses: 0,
        mediumPauses: 0,
        longPauses: 0,
        thinkingTime: 0,
        averagePauseLength: 0
      },
      typingBursts: [],
      errorRate: 0,
      correctionPattern: {
        backspaceFrequency: 0,
        deletionPatterns: [],
        rewriteRatio: 0,
        errorTypes: []
      }
    };
  }

  /**
   * Predict flow state based on rhythm metrics
   */
  public predictFlowState(metrics: RhythmMetrics): FlowStateLevel {
    if (this.mlModel && this.personalBaseline) {
      return this.mlPredictFlowState(metrics);
    }
    
    return this.heuristicFlowPrediction(metrics);
  }

  /**
   * ML-based flow state prediction
   */
  private async mlPredictFlowState(metrics: RhythmMetrics): Promise<FlowStateLevel> {
    if (!this.mlModel) return FlowStateLevel.DISTRACTED;

    try {
      const features = this.extractFeatures(metrics);
      const prediction = await this.mlModel.predict(tf.tensor2d([features])) as tf.Tensor;
      const probabilities = await prediction.data();
      
      const maxIndex = probabilities.indexOf(Math.max(...probabilities));
      const flowLevels = [
        FlowStateLevel.DISTRACTED,
        FlowStateLevel.FOCUSED,
        FlowStateLevel.DEEP_FOCUS,
        FlowStateLevel.FLOW,
        FlowStateLevel.PEAK_FLOW
      ];
      
      return flowLevels[maxIndex];
    } catch (error) {
      console.error('ML prediction failed:', error);
      return this.heuristicFlowPrediction(metrics);
    }
  }

  /**
   * Extract features for ML model
   */
  private extractFeatures(metrics: RhythmMetrics): number[] {
    return [
      metrics.tempo / 300, // Normalized tempo
      metrics.consistency / 100,
      Math.tanh(metrics.acceleration / 100), // Normalized acceleration
      metrics.pausePattern.shortPauses / 50,
      metrics.pausePattern.mediumPauses / 20,
      metrics.pausePattern.longPauses / 5,
      Math.min(1, metrics.errorRate / 20), // Normalized error rate
      metrics.typingBursts.length / 10,
      Math.min(1, metrics.pausePattern.averagePauseLength / 5000),
      metrics.correctionPattern.rewriteRatio / 100
    ];
  }

  /**
   * Heuristic-based flow state prediction
   */
  private heuristicFlowPrediction(metrics: RhythmMetrics): FlowStateLevel {
    const score = this.calculateFlowScore(metrics);
    
    if (score >= 85) return FlowStateLevel.PEAK_FLOW;
    if (score >= 75) return FlowStateLevel.FLOW;
    if (score >= 60) return FlowStateLevel.DEEP_FOCUS;
    if (score >= 40) return FlowStateLevel.FOCUSED;
    return FlowStateLevel.DISTRACTED;
  }

  /**
   * Calculate flow score from rhythm metrics
   */
  private calculateFlowScore(metrics: RhythmMetrics): number {
    let score = 0;
    
    // Tempo score (optimal around 200 KPM)
    const tempoScore = Math.max(0, 100 - Math.abs(metrics.tempo - 200) / 2);
    score += tempoScore * 0.3;
    
    // Consistency score
    score += metrics.consistency * 0.25;
    
    // Error rate penalty
    const errorPenalty = Math.min(30, metrics.errorRate * 2);
    score -= errorPenalty;
    
    // Typing burst bonus
    const burstBonus = Math.min(20, metrics.typingBursts.length * 2);
    score += burstBonus;
    
    // Pause pattern scoring
    const pauseScore = this.scorePausePattern(metrics.pausePattern);
    score += pauseScore * 0.2;
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Score pause pattern for flow indication
   */
  private scorePausePattern(pausePattern: PauseAnalysis): number {
    // Optimal pause pattern has moderate thinking time but not too many long pauses
    let score = 50;
    
    // Penalize too many long pauses (indicates distraction)
    if (pausePattern.longPauses > 5) {
      score -= pausePattern.longPauses * 5;
    }
    
    // Reward appropriate thinking time (2-5 seconds indicates deliberate thought)
    if (pausePattern.thinkingTime >= 2000 && pausePattern.thinkingTime <= 5000) {
      score += 20;
    }
    
    // Penalize very short average pauses (may indicate rushed typing)
    if (pausePattern.averagePauseLength < 500) {
      score -= 10;
    }
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Get historical rhythm data
   */
  public getHistoricalData(): RhythmMetrics[] {
    return [...this.historicalData];
  }

  /**
   * Update personal baseline
   */
  public updatePersonalBaseline(baseline: IndividualBaseline): void {
    this.personalBaseline = baseline;
    
    // Save to localStorage
    localStorage.setItem('personal_baseline', JSON.stringify(baseline));
  }

  /**
   * Get current personal baseline
   */
  public getPersonalBaseline(): IndividualBaseline | null {
    if (!this.personalBaseline) {
      const stored = localStorage.getItem('personal_baseline');
      if (stored) {
        this.personalBaseline = JSON.parse(stored);
      }
    }
    
    return this.personalBaseline;
  }

  /**
   * Reset rhythm data and start fresh
   */
  public reset(): void {
    this.keystrokeBuffer = [];
    this.historicalData = [];
    this.personalBaseline = null;
    localStorage.removeItem('personal_baseline');
  }
}

// Singleton instance
export const rhythmDetectionEngine = new RhythmDetectionEngine();