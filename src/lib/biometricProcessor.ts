// Advanced Biometric Data Processing Engine
// Real-time sensor integration, signal processing, and health analytics

import { BiometricData, WellnessMetrics, PostureAlert } from '@/types';

export interface ProcessedBiometricData extends BiometricData {
  timestamp: Date;
  quality: DataQuality;
  processed: {
    heartRateVariability: number;
    stressIndex: number;
    fatigueLevel: number;
    alertnessScore: number;
    postureHealth: number;
    eyeHealthIndex: number;
  };
}

export interface DataQuality {
  overall: number; // 0-100
  heartRate: number;
  eyeTracking: number;
  posture: number;
  keyboard: number;
  mouse: number;
}

export interface BiometricThresholds {
  heartRate: { min: number; max: number; optimal: [number, number] };
  blinkRate: { min: number; max: number; optimal: [number, number] };
  postureScore: { critical: number; warning: number; good: number };
  stressLevel: { low: number; moderate: number; high: number };
}

export interface HealthAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: 'cardiovascular' | 'eye_strain' | 'posture' | 'stress' | 'fatigue';
  message: string;
  recommendation: string;
  timestamp: Date;
  persistent: boolean;
}

export class BiometricProcessor {
  private dataBuffer: BiometricData[] = [];
  private processedHistory: ProcessedBiometricData[] = [];
  private personalBaselines: Map<string, number> = new Map();
  private activeAlerts: HealthAlert[] = [];
  
  // Configurable thresholds based on user profile
  private thresholds: BiometricThresholds = {
    heartRate: { min: 50, max: 100, optimal: [60, 80] },
    blinkRate: { min: 10, max: 30, optimal: [15, 20] },
    postureScore: { critical: 30, warning: 50, good: 75 },
    stressLevel: { low: 30, moderate: 60, high: 80 }
  };

  constructor(userProfile?: { age: number; fitnessLevel: number }) {
    if (userProfile) {
      this.calibrateThresholds(userProfile);
    }
    this.initializeBaselines();
  }

  // Real-time data processing with quality assessment
  async processBiometricData(rawData: BiometricData): Promise<ProcessedBiometricData> {
    // Add to buffer for temporal analysis
    this.dataBuffer.push(rawData);
    if (this.dataBuffer.length > 100) {
      this.dataBuffer = this.dataBuffer.slice(-100);
    }

    // Calculate data quality
    const quality = this.assessDataQuality(rawData);
    
    // Process individual metrics
    const processed = {
      heartRateVariability: this.calculateHRV(rawData.heartRate),
      stressIndex: this.calculateStressIndex(rawData, quality),
      fatigueLevel: this.calculateFatigueLevel(rawData),
      alertnessScore: this.calculateAlertnessScore(rawData),
      postureHealth: this.calculatePostureHealth(rawData.posture),
      eyeHealthIndex: this.calculateEyeHealthIndex(rawData)
    };

    const processedData: ProcessedBiometricData = {
      ...rawData,
      timestamp: new Date(),
      quality,
      processed
    };

    // Store in history
    this.processedHistory.push(processedData);
    if (this.processedHistory.length > 1000) {
      this.processedHistory = this.processedHistory.slice(-1000);
    }

    // Update personal baselines
    this.updateBaselines(processedData);

    // Generate health alerts
    this.generateHealthAlerts(processedData);

    return processedData;
  }

  // Advanced signal processing for heart rate variability
  private calculateHRV(heartRate?: number): number {
    if (!heartRate || this.dataBuffer.length < 10) return 50;

    const recentHeartRates = this.dataBuffer
      .slice(-10)
      .map(d => d.heartRate)
      .filter(hr => hr !== undefined) as number[];

    if (recentHeartRates.length < 5) return 50;

    // Calculate RMSSD (Root Mean Square of Successive Differences)
    const differences = [];
    for (let i = 1; i < recentHeartRates.length; i++) {
      differences.push(Math.pow(recentHeartRates[i] - recentHeartRates[i-1], 2));
    }

    const rmssd = Math.sqrt(differences.reduce((sum, diff) => sum + diff, 0) / differences.length);
    
    // Convert to 0-100 scale (higher HRV = better autonomic function)
    return Math.min(100, Math.max(0, 100 - (rmssd * 2)));
  }

  // Multi-factor stress index calculation
  private calculateStressIndex(data: BiometricData, quality: DataQuality): number {
    let stressFactors = [];

    // Heart rate stress component
    if (data.heartRate) {
      const hrStress = this.getHeartRateStress(data.heartRate);
      stressFactors.push({ value: hrStress, weight: 0.3 });
    }

    // Eye strain stress component  
    if (data.eyeBlinkRate) {
      const eyeStress = this.getEyeStrainStress(data.eyeBlinkRate);
      stressFactors.push({ value: eyeStress, weight: 0.25 });
    }

    // Postural stress component
    if (data.posture) {
      const postureStress = this.getPosturalStress(data.posture);
      stressFactors.push({ value: postureStress, weight: 0.25 });
    }

    // Keyboard dynamics stress (typing irregularity indicates stress)
    if (data.keyboardDynamics) {
      const typingStress = this.getTypingStress(data.keyboardDynamics);
      stressFactors.push({ value: typingStress, weight: 0.2 });
    }

    // Calculate weighted stress index
    const totalWeight = stressFactors.reduce((sum, factor) => sum + factor.weight, 0);
    const weightedStress = stressFactors.reduce((sum, factor) => 
      sum + (factor.value * factor.weight), 0) / totalWeight;

    // Apply quality modifier
    const qualityModifier = quality.overall / 100;
    
    return Math.round(weightedStress * qualityModifier);
  }

  // Fatigue detection using multiple indicators
  private calculateFatigueLevel(data: BiometricData): number {
    const indicators = [];

    // Blink rate fatigue indicator (increased blinks = fatigue)
    if (data.eyeBlinkRate) {
      const blinkFatigue = Math.max(0, (data.eyeBlinkRate - 17) * 3);
      indicators.push(blinkFatigue);
    }

    // Typing speed degradation
    if (data.keyboardDynamics) {
      const typingFatigue = Math.max(0, 100 - data.keyboardDynamics.consistency);
      indicators.push(typingFatigue);
    }

    // Mouse movement precision loss
    if (data.mouseMovement) {
      const mouseFatigue = Math.max(0, 100 - data.mouseMovement.precision);
      indicators.push(mouseFatigue);
    }

    // Postural degradation
    if (data.posture) {
      const posturalFatigue = Math.max(0, 100 - data.posture.spinalAlignment);
      indicators.push(posturalFatigue);
    }

    return indicators.length > 0 
      ? Math.round(indicators.reduce((sum, val) => sum + val, 0) / indicators.length)
      : 30;
  }

  // Alertness calculation based on response patterns
  private calculateAlertnessScore(data: BiometricData): number {
    let alertnessScore = 70; // Base alertness

    // Heart rate alertness (moderate increase indicates alertness)
    if (data.heartRate) {
      const baseline = this.personalBaselines.get('heartRate') || 70;
      const hrDiff = data.heartRate - baseline;
      if (hrDiff > 5 && hrDiff < 20) {
        alertnessScore += 15; // Optimal alertness range
      } else if (hrDiff > 20) {
        alertnessScore -= 10; // Overstimulation
      }
    }

    // Eye tracking alertness (steady gaze = good alertness)
    if (data.eyeBlinkRate) {
      const blinkOptimal = data.eyeBlinkRate >= 15 && data.eyeBlinkRate <= 20;
      alertnessScore += blinkOptimal ? 10 : -5;
    }

    // Typing rhythm consistency (consistent = alert)
    if (data.keyboardDynamics) {
      alertnessScore += (data.keyboardDynamics.consistency - 50) * 0.3;
    }

    return Math.round(Math.max(0, Math.min(100, alertnessScore)));
  }

  // Comprehensive posture health assessment
  private calculatePostureHealth(posture: BiometricData['posture']): number {
    if (!posture) return 50;

    const spinalHealth = posture.spinalAlignment;
    const shoulderHealth = posture.shoulderLevel;  
    const headHealth = posture.headPosition;

    // Weighted average with spinal alignment being most important
    const postureScore = (
      spinalHealth * 0.5 +
      shoulderHealth * 0.3 +
      headHealth * 0.2
    );

    // Apply alert level modifier
    const alertModifier = this.getPostureAlertModifier(posture.alertLevel);
    
    return Math.round(Math.max(0, Math.min(100, postureScore * alertModifier)));
  }

  // Eye health index combining multiple factors
  private calculateEyeHealthIndex(data: BiometricData): number {
    let eyeHealth = 80; // Base eye health

    // Blink rate health (optimal range 15-20 blinks/minute)
    if (data.eyeBlinkRate) {
      const blinkOptimal = data.eyeBlinkRate >= 15 && data.eyeBlinkRate <= 20;
      if (blinkOptimal) {
        eyeHealth += 10;
      } else {
        const deviation = Math.abs(data.eyeBlinkRate - 17.5);
        eyeHealth -= deviation * 2;
      }
    }

    // Screen distance factor
    if (data.screenDistance) {
      const optimalDistance = data.screenDistance >= 50 && data.screenDistance <= 70; // cm
      eyeHealth += optimalDistance ? 10 : -15;
    }

    // Time-based strain (longer sessions = more strain)
    const sessionTime = this.getSessionDuration();
    if (sessionTime > 60) { // More than 1 hour
      eyeHealth -= Math.min(20, (sessionTime - 60) * 0.5);
    }

    return Math.round(Math.max(0, Math.min(100, eyeHealth)));
  }

  // Data quality assessment for reliability scoring
  private assessDataQuality(data: BiometricData): DataQuality {
    const quality: DataQuality = {
      overall: 0,
      heartRate: data.heartRate ? this.validateHeartRate(data.heartRate) : 0,
      eyeTracking: data.eyeBlinkRate ? this.validateBlinkRate(data.eyeBlinkRate) : 0,
      posture: data.posture ? this.validatePosture(data.posture) : 0,
      keyboard: data.keyboardDynamics ? this.validateKeyboard(data.keyboardDynamics) : 0,
      mouse: data.mouseMovement ? this.validateMouse(data.mouseMovement) : 0
    };

    // Calculate overall quality as weighted average
    const weights = { heartRate: 0.25, eyeTracking: 0.2, posture: 0.25, keyboard: 0.15, mouse: 0.15 };
    quality.overall = Math.round(
      quality.heartRate * weights.heartRate +
      quality.eyeTracking * weights.eyeTracking +
      quality.posture * weights.posture +
      quality.keyboard * weights.keyboard +
      quality.mouse * weights.mouse
    );

    return quality;
  }

  // Generate intelligent health alerts
  private generateHealthAlerts(data: ProcessedBiometricData): void {
    // Clear expired alerts
    this.activeAlerts = this.activeAlerts.filter(alert => 
      alert.persistent || (Date.now() - alert.timestamp.getTime()) < 300000 // 5 minutes
    );

    // Check for critical conditions
    this.checkCriticalAlerts(data);
    
    // Check for warning conditions
    this.checkWarningAlerts(data);
    
    // Check for informational recommendations
    this.checkInfoAlerts(data);
  }

  private checkCriticalAlerts(data: ProcessedBiometricData): void {
    // Critical heart rate
    if (data.heartRate && (data.heartRate > this.thresholds.heartRate.max || data.heartRate < this.thresholds.heartRate.min)) {
      this.addAlert({
        id: 'critical-heart-rate',
        type: 'critical',
        category: 'cardiovascular',
        message: `Heart rate ${data.heartRate} BPM is outside safe range`,
        recommendation: 'Take immediate break and consider consulting healthcare provider',
        timestamp: new Date(),
        persistent: true
      });
    }

    // Critical stress level
    if (data.processed.stressIndex > this.thresholds.stressLevel.high) {
      this.addAlert({
        id: 'critical-stress',
        type: 'critical', 
        category: 'stress',
        message: 'Extremely high stress levels detected',
        recommendation: 'Stop current activity and engage in stress reduction techniques',
        timestamp: new Date(),
        persistent: false
      });
    }
  }

  private checkWarningAlerts(data: ProcessedBiometricData): void {
    // Poor posture warning
    if (data.processed.postureHealth < this.thresholds.postureScore.warning) {
      this.addAlert({
        id: 'posture-warning',
        type: 'warning',
        category: 'posture',
        message: 'Poor posture detected for extended period',
        recommendation: 'Adjust your seating position and take a posture break',
        timestamp: new Date(),
        persistent: false
      });
    }

    // Eye strain warning
    if (data.processed.eyeHealthIndex < 40) {
      this.addAlert({
        id: 'eye-strain-warning',
        type: 'warning',
        category: 'eye_strain',
        message: 'Significant eye strain detected',
        recommendation: 'Follow the 20-20-20 rule: look at something 20 feet away for 20 seconds',
        timestamp: new Date(),
        persistent: false
      });
    }
  }

  private checkInfoAlerts(data: ProcessedBiometricData): void {
    // Fatigue information
    if (data.processed.fatigueLevel > 70) {
      this.addAlert({
        id: 'fatigue-info',
        type: 'info',
        category: 'fatigue',
        message: 'Elevated fatigue levels detected',
        recommendation: 'Consider taking a longer break or switching to lighter tasks',
        timestamp: new Date(),
        persistent: false
      });
    }
  }

  // Helper methods for stress calculations
  private getHeartRateStress(heartRate: number): number {
    const baseline = this.personalBaselines.get('heartRate') || 70;
    const deviation = Math.abs(heartRate - baseline);
    return Math.min(100, deviation * 2);
  }

  private getEyeStrainStress(blinkRate: number): number {
    const optimalRate = 17;
    const deviation = Math.abs(blinkRate - optimalRate);
    return Math.min(100, deviation * 5);
  }

  private getPosturalStress(posture: any): number {
    return Math.max(0, 100 - posture.spinalAlignment);
  }

  private getTypingStress(keyboard: any): number {
    return Math.max(0, 100 - keyboard.consistency);
  }

  private getPostureAlertModifier(alertLevel: PostureAlert): number {
    switch (alertLevel) {
      case PostureAlert.GOOD: return 1.0;
      case PostureAlert.CAUTION: return 0.8;
      case PostureAlert.WARNING: return 0.6;
      case PostureAlert.CRITICAL: return 0.3;
      default: return 1.0;
    }
  }

  // Validation methods for data quality
  private validateHeartRate(hr: number): number {
    if (hr < 30 || hr > 200) return 0; // Invalid range
    if (hr < 50 || hr > 120) return 50; // Questionable range
    return 100; // Good range
  }

  private validateBlinkRate(rate: number): number {
    if (rate < 5 || rate > 40) return 0;
    return 100;
  }

  private validatePosture(posture: any): number {
    if (!posture.spinalAlignment || posture.spinalAlignment < 0 || posture.spinalAlignment > 100) return 0;
    return 100;
  }

  private validateKeyboard(keyboard: any): number {
    return keyboard.consistency && keyboard.consistency >= 0 && keyboard.consistency <= 100 ? 100 : 0;
  }

  private validateMouse(mouse: any): number {
    return mouse.precision && mouse.precision >= 0 && mouse.precision <= 100 ? 100 : 0;
  }

  // Utility methods
  private calibrateThresholds(profile: { age: number; fitnessLevel: number }): void {
    // Age-based heart rate adjustments
    const maxHR = 220 - profile.age;
    this.thresholds.heartRate.max = Math.round(maxHR * 0.85);
    
    // Fitness level adjustments
    const fitnessModifier = 1 + (profile.fitnessLevel - 50) / 100;
    this.thresholds.heartRate.optimal = [
      Math.round(60 * fitnessModifier),
      Math.round(80 * fitnessModifier)
    ];
  }

  private initializeBaselines(): void {
    this.personalBaselines.set('heartRate', 70);
    this.personalBaselines.set('blinkRate', 17);
    this.personalBaselines.set('typingSpeed', 50);
  }

  private updateBaselines(data: ProcessedBiometricData): void {
    // Use exponential moving average to update baselines
    const alpha = 0.1; // Learning rate
    
    if (data.heartRate) {
      const current = this.personalBaselines.get('heartRate') || data.heartRate;
      this.personalBaselines.set('heartRate', current * (1 - alpha) + data.heartRate * alpha);
    }
    
    if (data.eyeBlinkRate) {
      const current = this.personalBaselines.get('blinkRate') || data.eyeBlinkRate;
      this.personalBaselines.set('blinkRate', current * (1 - alpha) + data.eyeBlinkRate * alpha);
    }
  }

  private addAlert(alert: HealthAlert): void {
    // Avoid duplicate alerts
    const existingAlert = this.activeAlerts.find(a => a.id === alert.id);
    if (!existingAlert) {
      this.activeAlerts.push(alert);
    }
  }

  private getSessionDuration(): number {
    // Calculate session duration in minutes
    if (this.processedHistory.length === 0) return 0;
    
    const firstEntry = this.processedHistory[0];
    const lastEntry = this.processedHistory[this.processedHistory.length - 1];
    
    return (lastEntry.timestamp.getTime() - firstEntry.timestamp.getTime()) / (1000 * 60);
  }

  // Public API methods
  public getActiveAlerts(): HealthAlert[] {
    return [...this.activeAlerts];
  }

  public getDataQualityReport(): DataQuality | null {
    if (this.processedHistory.length === 0) return null;
    return this.processedHistory[this.processedHistory.length - 1].quality;
  }

  public getPersonalBaselines(): Map<string, number> {
    return new Map(this.personalBaselines);
  }

  public exportProcessedData(): ProcessedBiometricData[] {
    return [...this.processedHistory];
  }

  public resetBaselines(): void {
    this.initializeBaselines();
    this.activeAlerts = [];
  }
}

// Export singleton instance
export const biometricProcessor = new BiometricProcessor();