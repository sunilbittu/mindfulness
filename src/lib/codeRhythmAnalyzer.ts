/**
 * Intelligent Code Rhythm Detection System
 * Advanced algorithms for analyzing developer coding patterns, rhythm, and behavioral indicators
 */

export interface KeystrokePattern {
  timestamp: number;
  key: string;
  keyCode: number;
  dwellTime: number; // Time key is held down
  flightTime: number; // Time between key releases
  pressure?: number; // Keyboard pressure if available
  contextType: 'typing' | 'navigation' | 'editing' | 'debugging';
}

export interface TypingRhythmMetrics {
  wordsPerMinute: number;
  charactersPerMinute: number;
  rhythmStability: number; // 0-100, how consistent the typing rhythm is
  burstiness: number; // 0-100, tendency to type in bursts vs steady flow
  pausePatterns: number; // Analysis of pause durations and frequencies
  cognitiveLoad: number; // Estimated mental effort based on typing patterns
  fatigueLevel: number; // Typing-based fatigue detection
  flowState: number; // Typing rhythm indicates flow state
}

export interface CodeContextAnalysis {
  language: string;
  complexity: number; // Code complexity being written
  taskType: 'implementation' | 'debugging' | 'refactoring' | 'exploration' | 'documentation';
  focusLevel: number; // Derived from rhythm patterns
  creativityIndex: number; // Novel patterns in coding approach
  problemSolvingMode: 'analytical' | 'creative' | 'methodical' | 'exploratory';
}

export interface RhythmInsights {
  optimalCodingTime: string; // When developer performs best
  breakRecommendations: string[];
  productivityTrends: Array<{ time: string; productivity: number }>;
  personalizedTips: string[];
  rhythmScore: number; // Overall rhythm health score
  adaptiveRecommendations: string[];
}

export interface CodingSession {
  startTime: number;
  endTime?: number;
  keystrokes: KeystrokePattern[];
  rhythmMetrics: TypingRhythmMetrics;
  contextAnalysis: CodeContextAnalysis;
  productivityScore: number;
  flowStateDetected: boolean;
  interruptionsCount: number;
}

export class CodeRhythmAnalyzer {
  private keystrokeBuffer: KeystrokePattern[] = [];
  private sessionHistory: CodingSession[] = [];
  private personalBaseline: TypingRhythmMetrics | null = null;
  private circadianPatterns: Map<number, number> = new Map(); // Hour -> productivity score
  private lastAnalysisTime: number = 0;
  private readonly bufferSize = 1000;
  private readonly analysisInterval = 10000; // 10 seconds

  constructor() {
    this.loadPersonalBaseline();
  }

  /**
   * Add keystroke data for analysis
   */
  addKeystroke(pattern: KeystrokePattern): void {
    this.keystrokeBuffer.push(pattern);
    
    // Maintain buffer size
    if (this.keystrokeBuffer.length > this.bufferSize) {
      this.keystrokeBuffer.shift();
    }

    // Perform analysis if enough time has passed
    const now = Date.now();
    if (now - this.lastAnalysisTime > this.analysisInterval) {
      this.performRealTimeAnalysis();
      this.lastAnalysisTime = now;
    }
  }

  /**
   * Analyze current typing rhythm and patterns
   */
  analyzeTypingRhythm(): TypingRhythmMetrics {
    if (this.keystrokeBuffer.length < 10) {
      return this.getDefaultMetrics();
    }

    const recentKeystrokes = this.keystrokeBuffer.slice(-100); // Last 100 keystrokes
    const timeSpan = recentKeystrokes[recentKeystrokes.length - 1].timestamp - recentKeystrokes[0].timestamp;
    
    // Calculate basic metrics
    const wordsPerMinute = this.calculateWPM(recentKeystrokes, timeSpan);
    const charactersPerMinute = this.calculateCPM(recentKeystrokes, timeSpan);
    
    // Advanced rhythm analysis
    const rhythmStability = this.calculateRhythmStability(recentKeystrokes);
    const burstiness = this.calculateBurstiness(recentKeystrokes);
    const pausePatterns = this.analyzePausePatterns(recentKeystrokes);
    
    // Cognitive analysis
    const cognitiveLoad = this.estimateCognitiveLoad(recentKeystrokes);
    const fatigueLevel = this.detectFatigue(recentKeystrokes);
    const flowState = this.detectFlowState(recentKeystrokes);

    return {
      wordsPerMinute,
      charactersPerMinute,
      rhythmStability,
      burstiness,
      pausePatterns,
      cognitiveLoad,
      fatigueLevel,
      flowState
    };
  }

  /**
   * Analyze code context and complexity
   */
  analyzeCodeContext(recentCode: string, language: string): CodeContextAnalysis {
    const complexity = this.calculateCodeComplexity(recentCode, language);
    const taskType = this.detectTaskType(recentCode);
    const focusLevel = this.calculateFocusLevel();
    const creativityIndex = this.measureCreativity(recentCode);
    const problemSolvingMode = this.detectProblemSolvingMode();

    return {
      language,
      complexity,
      taskType,
      focusLevel,
      creativityIndex,
      problemSolvingMode
    };
  }

  /**
   * Generate personalized insights and recommendations
   */
  generateInsights(): RhythmInsights {
    const currentMetrics = this.analyzeTypingRhythm();
    const productivityTrends = this.analyzeProductivityTrends();
    const optimalTimes = this.findOptimalCodingTimes();
    
    return {
      optimalCodingTime: optimalTimes[0] || '10:00 AM',
      breakRecommendations: this.generateBreakRecommendations(currentMetrics),
      productivityTrends,
      personalizedTips: this.generatePersonalizedTips(currentMetrics),
      rhythmScore: this.calculateOverallRhythmScore(currentMetrics),
      adaptiveRecommendations: this.generateAdaptiveRecommendations(currentMetrics)
    };
  }

  /**
   * Detect developer's current state based on rhythm analysis
   */
  detectDeveloperState(): {
    state: 'flow' | 'focused' | 'distracted' | 'fatigued' | 'creative' | 'debugging';
    confidence: number;
    recommendations: string[];
  } {
    const metrics = this.analyzeTypingRhythm();
    
    // Advanced state detection algorithm
    if (metrics.flowState > 80 && metrics.rhythmStability > 70) {
      return {
        state: 'flow',
        confidence: 0.9,
        recommendations: ['Continue current work', 'Minimize interruptions', 'Stay hydrated']
      };
    }
    
    if (metrics.cognitiveLoad > 80) {
      return {
        state: 'debugging',
        confidence: 0.8,
        recommendations: ['Take a short break', 'Use rubber duck debugging', 'Consider pair programming']
      };
    }
    
    if (metrics.fatigueLevel > 70) {
      return {
        state: 'fatigued',
        confidence: 0.85,
        recommendations: ['Take a longer break', 'Get some fresh air', 'Stay hydrated']
      };
    }
    
    if (metrics.burstiness > 60 && metrics.rhythmStability < 40) {
      return {
        state: 'creative',
        confidence: 0.75,
        recommendations: ['Embrace the creative flow', 'Document ideas quickly', 'Minimize structure']
      };
    }
    
    return {
      state: 'focused',
      confidence: 0.6,
      recommendations: ['Maintain current rhythm', 'Set small goals', 'Track progress']
    };
  }

  // Private helper methods

  private performRealTimeAnalysis(): void {
    const metrics = this.analyzeTypingRhythm();
    this.updatePersonalBaseline(metrics);
    this.updateCircadianPatterns();
  }

  private calculateWPM(keystrokes: KeystrokePattern[], timeSpan: number): number {
    const words = keystrokes.filter(k => k.key === ' ').length;
    return Math.round((words / (timeSpan / 60000)) || 0);
  }

  private calculateCPM(keystrokes: KeystrokePattern[], timeSpan: number): number {
    const chars = keystrokes.filter(k => k.key.length === 1 && k.key !== ' ').length;
    return Math.round((chars / (timeSpan / 60000)) || 0);
  }

  private calculateRhythmStability(keystrokes: KeystrokePattern[]): number {
    if (keystrokes.length < 5) return 0;
    
    const intervals = keystrokes.slice(1).map((stroke, i) => 
      stroke.timestamp - keystrokes[i].timestamp
    );
    
    const mean = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - mean, 2), 0) / intervals.length;
    const standardDeviation = Math.sqrt(variance);
    
    // Convert to 0-100 scale (lower deviation = higher stability)
    const stability = Math.max(0, 100 - (standardDeviation / mean) * 100);
    return Math.round(stability);
  }

  private calculateBurstiness(keystrokes: KeystrokePattern[]): number {
    if (keystrokes.length < 10) return 0;
    
    // Analyze typing bursts vs pauses
    const intervals = keystrokes.slice(1).map((stroke, i) => 
      stroke.timestamp - keystrokes[i].timestamp
    );
    
    const shortIntervals = intervals.filter(i => i < 200).length;
    const longPauses = intervals.filter(i => i > 1000).length;
    
    const burstiness = (longPauses / intervals.length) * 100;
    return Math.round(burstiness);
  }

  private analyzePausePatterns(keystrokes: KeystrokePattern[]): number {
    if (keystrokes.length < 5) return 0;
    
    const pauses = keystrokes.slice(1)
      .map((stroke, i) => stroke.timestamp - keystrokes[i].timestamp)
      .filter(interval => interval > 500); // Pauses longer than 500ms
    
    const averagePause = pauses.reduce((sum, pause) => sum + pause, 0) / pauses.length || 0;
    
    // Normalize to 0-100 scale
    return Math.min(100, Math.round(averagePause / 100));
  }

  private estimateCognitiveLoad(keystrokes: KeystrokePattern[]): number {
    if (keystrokes.length < 10) return 0;
    
    // Factors indicating high cognitive load:
    // - Frequent backspaces/deletions
    // - Long pauses between keystrokes
    // - Irregular typing patterns
    
    const deletions = keystrokes.filter(k => k.keyCode === 8 || k.keyCode === 46).length;
    const totalKeys = keystrokes.length;
    const deletionRatio = deletions / totalKeys;
    
    const intervals = keystrokes.slice(1).map((stroke, i) => 
      stroke.timestamp - keystrokes[i].timestamp
    );
    const longPauses = intervals.filter(i => i > 2000).length;
    const pauseRatio = longPauses / intervals.length;
    
    const cognitiveLoad = (deletionRatio * 50) + (pauseRatio * 50);
    return Math.round(Math.min(100, cognitiveLoad * 100));
  }

  private detectFatigue(keystrokes: KeystrokePattern[]): number {
    if (keystrokes.length < 20) return 0;
    
    // Fatigue indicators:
    // - Decreasing typing speed over time
    // - Increasing dwell times
    // - Less consistent rhythm
    
    const first10 = keystrokes.slice(0, 10);
    const last10 = keystrokes.slice(-10);
    
    const firstSpeed = this.calculateTypingSpeed(first10);
    const lastSpeed = this.calculateTypingSpeed(last10);
    const speedDecrease = Math.max(0, (firstSpeed - lastSpeed) / firstSpeed);
    
    const avgDwellTime = keystrokes.reduce((sum, k) => sum + k.dwellTime, 0) / keystrokes.length;
    const dwellFactor = Math.min(1, avgDwellTime / 200); // Normalize around 200ms
    
    const fatigue = (speedDecrease * 60) + (dwellFactor * 40);
    return Math.round(Math.min(100, fatigue));
  }

  private detectFlowState(keystrokes: KeystrokePattern[]): number {
    const rhythm = this.calculateRhythmStability(keystrokes);
    const burstiness = this.calculateBurstiness(keystrokes);
    const cognitiveLoad = this.estimateCognitiveLoad(keystrokes);
    
    // Flow state characteristics:
    // - High rhythm stability
    // - Moderate burstiness
    // - Balanced cognitive load (not too low, not too high)
    
    let flowScore = 0;
    
    if (rhythm > 60) flowScore += 30;
    if (burstiness > 20 && burstiness < 60) flowScore += 25;
    if (cognitiveLoad > 30 && cognitiveLoad < 70) flowScore += 25;
    
    // Bonus for sustained performance
    if (keystrokes.length > 50) flowScore += 20;
    
    return Math.round(Math.min(100, flowScore));
  }

  private calculateTypingSpeed(keystrokes: KeystrokePattern[]): number {
    if (keystrokes.length < 2) return 0;
    const timeSpan = keystrokes[keystrokes.length - 1].timestamp - keystrokes[0].timestamp;
    return keystrokes.length / (timeSpan / 1000); // Keys per second
  }

  private calculateCodeComplexity(code: string, language: string): number {
    // Simplified complexity analysis
    const complexityIndicators = [
      /if\s*\(/g, /else/g, /for\s*\(/g, /while\s*\(/g, /switch\s*\(/g,
      /try\s*{/g, /catch\s*\(/g, /function\s+\w+/g, /=>\s*{/g,
      /class\s+\w+/g, /interface\s+\w+/g, /async\s+/g, /await\s+/g
    ];
    
    let complexity = 0;
    complexityIndicators.forEach(pattern => {
      const matches = code.match(pattern);
      if (matches) complexity += matches.length;
    });
    
    return Math.min(100, Math.round(complexity * 5)); // Normalize to 0-100
  }

  private detectTaskType(code: string): CodeContextAnalysis['taskType'] {
    if (code.includes('console.log') || code.includes('debug') || code.includes('print')) {
      return 'debugging';
    }
    if (code.includes('refactor') || code.includes('TODO') || code.includes('FIXME')) {
      return 'refactoring';
    }
    if (code.includes('/**') || code.includes('//') || code.includes('README')) {
      return 'documentation';
    }
    if (code.includes('explore') || code.includes('experiment') || code.includes('test')) {
      return 'exploration';
    }
    return 'implementation';
  }

  private calculateFocusLevel(): number {
    const metrics = this.analyzeTypingRhythm();
    return Math.round((metrics.rhythmStability + metrics.flowState) / 2);
  }

  private measureCreativity(code: string): number {
    // Measure novel patterns, unique variable names, creative solutions
    const uniquePatterns = new Set(code.split(/\W+/)).size;
    const codeLength = code.length;
    return Math.min(100, Math.round((uniquePatterns / codeLength) * 1000));
  }

  private detectProblemSolvingMode(): CodeContextAnalysis['problemSolvingMode'] {
    const metrics = this.analyzeTypingRhythm();
    
    if (metrics.burstiness > 70) return 'creative';
    if (metrics.cognitiveLoad > 70) return 'analytical';
    if (metrics.rhythmStability > 70) return 'methodical';
    return 'exploratory';
  }

  private analyzeProductivityTrends(): Array<{ time: string; productivity: number }> {
    const trends = [];
    for (let hour = 6; hour < 23; hour++) {
      const productivity = this.circadianPatterns.get(hour) || 50;
      trends.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        productivity
      });
    }
    return trends;
  }

  private findOptimalCodingTimes(): string[] {
    const sortedTimes = Array.from(this.circadianPatterns.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => `${hour.toString().padStart(2, '0')}:00`);
    
    return sortedTimes.length > 0 ? sortedTimes : ['09:00', '14:00', '16:00'];
  }

  private generateBreakRecommendations(metrics: TypingRhythmMetrics): string[] {
    const recommendations = [];
    
    if (metrics.fatigueLevel > 60) {
      recommendations.push('Take a 10-minute break to rest your hands and eyes');
    }
    if (metrics.cognitiveLoad > 70) {
      recommendations.push('Step away from the screen and take deep breaths');
    }
    if (metrics.rhythmStability < 40) {
      recommendations.push('Do some light stretching to improve focus');
    }
    
    return recommendations.length > 0 ? recommendations : ['Stay hydrated and maintain good posture'];
  }

  private generatePersonalizedTips(metrics: TypingRhythmMetrics): string[] {
    const tips = [];
    
    if (metrics.wordsPerMinute < 40) {
      tips.push('Practice touch typing to improve your coding speed');
    }
    if (metrics.burstiness > 70) {
      tips.push('Try to maintain a more consistent typing rhythm for better flow');
    }
    if (metrics.flowState < 50) {
      tips.push('Consider using focus music or noise-cancelling headphones');
    }
    
    return tips.length > 0 ? tips : ['Keep up the great work! Your rhythm looks healthy.'];
  }

  private calculateOverallRhythmScore(metrics: TypingRhythmMetrics): number {
    const weights = {
      rhythmStability: 0.25,
      flowState: 0.30,
      cognitiveLoad: 0.20, // Inverse weight (lower is better)
      fatigueLevel: 0.15, // Inverse weight
      burstiness: 0.10
    };
    
    const score = 
      (metrics.rhythmStability * weights.rhythmStability) +
      (metrics.flowState * weights.flowState) +
      ((100 - metrics.cognitiveLoad) * weights.cognitiveLoad) +
      ((100 - metrics.fatigueLevel) * weights.fatigueLevel) +
      (metrics.burstiness * weights.burstiness);
    
    return Math.round(score);
  }

  private generateAdaptiveRecommendations(metrics: TypingRhythmMetrics): string[] {
    const recommendations = [];
    
    if (metrics.flowState > 70) {
      recommendations.push('You\'re in a great flow state! Consider tackling complex tasks now.');
    } else if (metrics.fatigueLevel > 60) {
      recommendations.push('Your typing shows signs of fatigue. Consider simpler tasks or a break.');
    } else if (metrics.cognitiveLoad > 80) {
      recommendations.push('High mental load detected. Break down complex problems into smaller steps.');
    }
    
    return recommendations;
  }

  private getDefaultMetrics(): TypingRhythmMetrics {
    return {
      wordsPerMinute: 0,
      charactersPerMinute: 0,
      rhythmStability: 0,
      burstiness: 0,
      pausePatterns: 0,
      cognitiveLoad: 0,
      fatigueLevel: 0,
      flowState: 0
    };
  }

  private loadPersonalBaseline(): void {
    // In a real implementation, this would load from localStorage or database
    this.personalBaseline = null;
  }

  private updatePersonalBaseline(metrics: TypingRhythmMetrics): void {
    if (!this.personalBaseline) {
      this.personalBaseline = { ...metrics };
    } else {
      // Exponential moving average for baseline adaptation
      const alpha = 0.1;
      Object.keys(metrics).forEach(key => {
        const k = key as keyof TypingRhythmMetrics;
        this.personalBaseline![k] = this.personalBaseline![k] * (1 - alpha) + metrics[k] * alpha;
      });
    }
  }

  private updateCircadianPatterns(): void {
    const hour = new Date().getHours();
    const currentMetrics = this.analyzeTypingRhythm();
    const productivity = this.calculateOverallRhythmScore(currentMetrics);
    
    // Update circadian pattern with exponential moving average
    const current = this.circadianPatterns.get(hour) || 50;
    this.circadianPatterns.set(hour, current * 0.9 + productivity * 0.1);
  }

  /**
   * Get current session statistics
   */
  getCurrentSession(): CodingSession | null {
    if (this.keystrokeBuffer.length === 0) return null;
    
    const startTime = this.keystrokeBuffer[0].timestamp;
    const rhythmMetrics = this.analyzeTypingRhythm();
    const contextAnalysis = this.analyzeCodeContext('', 'typescript'); // Default context
    
    return {
      startTime,
      keystrokes: [...this.keystrokeBuffer],
      rhythmMetrics,
      contextAnalysis,
      productivityScore: this.calculateOverallRhythmScore(rhythmMetrics),
      flowStateDetected: rhythmMetrics.flowState > 70,
      interruptionsCount: 0 // Would be calculated based on pause patterns
    };
  }

  /**
   * Export analytics data for insights
   */
  exportAnalytics(): {
    personalBaseline: TypingRhythmMetrics | null;
    circadianPatterns: Array<{ hour: number; productivity: number }>;
    recentSessions: CodingSession[];
  } {
    return {
      personalBaseline: this.personalBaseline,
      circadianPatterns: Array.from(this.circadianPatterns.entries()).map(([hour, productivity]) => ({
        hour,
        productivity
      })),
      recentSessions: this.sessionHistory.slice(-10) // Last 10 sessions
    };
  }
}

// Global instance
export const codeRhythmAnalyzer = new CodeRhythmAnalyzer();