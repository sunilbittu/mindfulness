import * as tf from '@tensorflow/tfjs';
import { Pose, PoseLandmarker, FilesetResolver, DrawingUtils } from '@mediapipe/tasks-vision';
import { 
  PostureAnalysis, 
  PoseKeypoint, 
  PostureAlertData, 
  ErgonomicRecommendation,
  WorkspaceOptimization,
  EyeHealthMetrics,
  BlinkEvent,
  EyeMovement,
  BlinkAnalysis,
  GazeAnalysis,
  GazePoint
} from '../types';

/**
 * Computer Vision Engine for Developer Wellness
 * Handles pose detection, posture analysis, and eye health monitoring
 */
export class ComputerVisionEngine {
  private poseLandmarker: PoseLandmarker | null = null;
  private isInitialized = false;
  private videoElement: HTMLVideoElement | null = null;
  private canvasElement: HTMLCanvasElement | null = null;
  private drawingUtils: DrawingUtils | null = null;
  
  // Calibration data
  private idealPostureBaseline: PoseKeypoint[] | null = null;
  private userHeightCalibration: number = 170; // default height in cm
  
  // Tracking state
  private lastPostureCheck = 0;
  private postureHistory: PostureAnalysis[] = [];
  private blinkHistory: BlinkEvent[] = [];
  private gazeHistory: GazePoint[] = [];
  
  // Detection thresholds
  private readonly POSTURE_CHECK_INTERVAL = 5000; // 5 seconds
  private readonly BLINK_DETECTION_THRESHOLD = 0.6;
  private readonly HEAD_TILT_THRESHOLD = 15; // degrees
  private readonly SHOULDER_ASYMMETRY_THRESHOLD = 10; // degrees

  /**
   * Initialize the computer vision engine
   */
  async initialize(): Promise<void> {
    try {
      // Initialize TensorFlow.js
      await tf.ready();
      
      // Initialize MediaPipe
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      
      this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numPoses: 1
      });
      
      this.drawingUtils = new DrawingUtils();
      this.isInitialized = true;
      
      console.log('Computer Vision Engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Computer Vision Engine:', error);
      throw error;
    }
  }

  /**
   * Set video element for pose detection
   */
  setVideoElement(video: HTMLVideoElement, canvas?: HTMLCanvasElement): void {
    this.videoElement = video;
    if (canvas) {
      this.canvasElement = canvas;
    }
  }

  /**
   * Calibrate user's ideal posture
   */
  async calibrateIdealPosture(): Promise<void> {
    if (!this.isInitialized || !this.videoElement || !this.poseLandmarker) {
      throw new Error('Engine not initialized or video element not set');
    }

    const results = this.poseLandmarker.detectForVideo(this.videoElement, performance.now());
    
    if (results.landmarks && results.landmarks.length > 0) {
      this.idealPostureBaseline = this.convertLandmarksToKeypoints(results.landmarks[0]);
      console.log('Ideal posture calibrated successfully');
    } else {
      throw new Error('No pose detected for calibration');
    }
  }

  /**
   * Detect and analyze current posture
   */
  async analyzePosture(): Promise<PostureAnalysis | null> {
    if (!this.isInitialized || !this.videoElement || !this.poseLandmarker) {
      return null;
    }

    const now = performance.now();
    if (now - this.lastPostureCheck < this.POSTURE_CHECK_INTERVAL) {
      return null; // Too soon for next check
    }

    try {
      const results = this.poseLandmarker.detectForVideo(this.videoElement, now);
      
      if (!results.landmarks || results.landmarks.length === 0) {
        return null;
      }

      const keypoints = this.convertLandmarksToKeypoints(results.landmarks[0]);
      const analysis = this.calculatePostureMetrics(keypoints);
      
      this.postureHistory.push(analysis);
      this.lastPostureCheck = now;
      
      // Keep only last 20 measurements
      if (this.postureHistory.length > 20) {
        this.postureHistory = this.postureHistory.slice(-20);
      }

      return analysis;
    } catch (error) {
      console.error('Error analyzing posture:', error);
      return null;
    }
  }

  /**
   * Convert MediaPipe landmarks to our keypoint format
   */
  private convertLandmarksToKeypoints(landmarks: any[]): PoseKeypoint[] {
    const keypointMap: { [key: number]: string } = {
      0: 'nose',
      11: 'left_shoulder',
      12: 'right_shoulder',
      23: 'left_hip',
      24: 'right_hip',
      // Add more landmark mappings as needed
    };

    return landmarks.map((landmark, index) => ({
      x: landmark.x,
      y: landmark.y,
      z: landmark.z || 0,
      confidence: landmark.visibility || 1,
      landmark: keypointMap[index] || `landmark_${index}`
    }));
  }

  /**
   * Calculate comprehensive posture metrics
   */
  private calculatePostureMetrics(keypoints: PoseKeypoint[]): PostureAnalysis {
    const nose = keypoints.find(kp => kp.landmark === 'nose');
    const leftShoulder = keypoints.find(kp => kp.landmark === 'left_shoulder');
    const rightShoulder = keypoints.find(kp => kp.landmark === 'right_shoulder');
    const leftHip = keypoints.find(kp => kp.landmark === 'left_hip');
    const rightHip = keypoints.find(kp => kp.landmark === 'right_hip');

    // Calculate head tilt
    const headTilt = this.calculateHeadTilt(nose, leftShoulder, rightShoulder);
    
    // Calculate shoulder symmetry
    const shoulderSymmetry = this.calculateShoulderSymmetry(leftShoulder, rightShoulder);
    
    // Calculate spinal alignment
    const spinalCurvature = this.calculateSpinalAlignment(
      leftShoulder, rightShoulder, leftHip, rightHip
    );
    
    // Calculate overall alignment score
    const upperBodyAlignment = this.calculateOverallAlignment(
      headTilt, shoulderSymmetry, spinalCurvature
    );

    // Calculate confidence based on landmark visibility
    const confidenceScore = this.calculateConfidenceScore(keypoints);

    return {
      spinalCurvature,
      headTilt,
      shoulderSymmetry,
      upperBodyAlignment,
      confidenceScore,
      keypoints,
      timestamp: new Date()
    };
  }

  /**
   * Calculate head tilt angle
   */
  private calculateHeadTilt(
    nose?: PoseKeypoint,
    leftShoulder?: PoseKeypoint,
    rightShoulder?: PoseKeypoint
  ): number {
    if (!nose || !leftShoulder || !rightShoulder) return 0;

    // Calculate the midpoint between shoulders
    const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
    const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;

    // Calculate angle from vertical
    const deltaX = nose.x - shoulderMidX;
    const deltaY = nose.y - shoulderMidY;
    
    return Math.abs(Math.atan2(deltaX, deltaY) * 180 / Math.PI);
  }

  /**
   * Calculate shoulder symmetry
   */
  private calculateShoulderSymmetry(
    leftShoulder?: PoseKeypoint,
    rightShoulder?: PoseKeypoint
  ): number {
    if (!leftShoulder || !rightShoulder) return 100;

    const heightDifference = Math.abs(leftShoulder.y - rightShoulder.y);
    const symmetryScore = Math.max(0, 100 - (heightDifference * 1000)); // Scale factor
    
    return Math.min(100, symmetryScore);
  }

  /**
   * Calculate spinal alignment
   */
  private calculateSpinalAlignment(
    leftShoulder?: PoseKeypoint,
    rightShoulder?: PoseKeypoint,
    leftHip?: PoseKeypoint,
    rightHip?: PoseKeypoint
  ): number {
    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) return 100;

    // Calculate midpoints
    const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
    const hipMidX = (leftHip.x + rightHip.x) / 2;

    // Calculate lateral deviation from ideal vertical alignment
    const lateralDeviation = Math.abs(shoulderMidX - hipMidX);
    const alignmentScore = Math.max(0, 100 - (lateralDeviation * 500)); // Scale factor
    
    return Math.min(100, alignmentScore);
  }

  /**
   * Calculate overall posture alignment score
   */
  private calculateOverallAlignment(
    headTilt: number,
    shoulderSymmetry: number,
    spinalAlignment: number
  ): number {
    // Weight the different components
    const headWeight = 0.4;
    const shoulderWeight = 0.3;
    const spinalWeight = 0.3;

    const headScore = Math.max(0, 100 - (headTilt * 2));
    
    return (
      headScore * headWeight +
      shoulderSymmetry * shoulderWeight +
      spinalAlignment * spinalWeight
    );
  }

  /**
   * Calculate confidence score based on landmark visibility
   */
  private calculateConfidenceScore(keypoints: PoseKeypoint[]): number {
    const totalConfidence = keypoints.reduce((sum, kp) => sum + kp.confidence, 0);
    return (totalConfidence / keypoints.length) * 100;
  }

  /**
   * Generate posture alerts based on current analysis
   */
  generatePostureAlerts(analysis: PostureAnalysis): PostureAlertData[] {
    const alerts: PostureAlertData[] = [];

    // Check head tilt
    if (analysis.headTilt > this.HEAD_TILT_THRESHOLD) {
      alerts.push({
        type: 'forward_head',
        severity: analysis.headTilt > 25 ? 'high' : 'medium',
        message: `Head tilted forward ${analysis.headTilt.toFixed(1)}°`,
        recommendation: 'Adjust monitor height or move closer to screen',
        duration: this.calculatePostureDuration('forward_head')
      });
    }

    // Check shoulder symmetry
    if (analysis.shoulderSymmetry < 90) {
      alerts.push({
        type: 'asymmetry',
        severity: analysis.shoulderSymmetry < 80 ? 'high' : 'medium',
        message: `Shoulder asymmetry detected (${analysis.shoulderSymmetry.toFixed(1)}% symmetry)`,
        recommendation: 'Check keyboard and mouse positioning',
        duration: this.calculatePostureDuration('asymmetry')
      });
    }

    // Check spinal alignment
    if (analysis.spinalCurvature < 85) {
      alerts.push({
        type: 'spine_curvature',
        severity: analysis.spinalCurvature < 70 ? 'critical' : 'high',
        message: `Poor spinal alignment (${analysis.spinalCurvature.toFixed(1)}% alignment)`,
        recommendation: 'Adjust chair back support and sitting position',
        duration: this.calculatePostureDuration('spine_curvature')
      });
    }

    return alerts;
  }

  /**
   * Calculate how long a posture issue has persisted
   */
  private calculatePostureDuration(issueType: string): number {
    // This would track specific posture issues over time
    // For now, return a placeholder duration
    return 0;
  }

  /**
   * Generate ergonomic recommendations based on posture analysis
   */
  generateErgonomicRecommendations(analysis: PostureAnalysis): ErgonomicRecommendation[] {
    const recommendations: ErgonomicRecommendation[] = [];

    // Head position recommendations
    if (analysis.headTilt > 15) {
      recommendations.push({
        category: 'workspace',
        priority: 'high',
        title: 'Adjust Monitor Height',
        description: 'Your monitor is positioned too low, causing neck strain',
        implementation: [
          'Raise monitor so top of screen is at eye level',
          'Use a monitor stand or adjustable arm',
          'Ensure 20-26 inch viewing distance',
          'Tilt monitor slightly backward (10-20 degrees)'
        ],
        estimatedImpact: 85,
        timeToImplement: 5
      });
    }

    // Shoulder position recommendations
    if (analysis.shoulderSymmetry < 90) {
      recommendations.push({
        category: 'equipment',
        priority: 'medium',
        title: 'Optimize Keyboard and Mouse Position',
        description: 'Uneven shoulder height indicates asymmetric arm positioning',
        implementation: [
          'Position keyboard directly in front of you',
          'Keep mouse at same height as keyboard',
          'Use keyboard tray if desk is too high',
          'Consider ergonomic mouse pad with wrist support'
        ],
        estimatedImpact: 75,
        timeToImplement: 10
      });
    }

    // Spinal alignment recommendations
    if (analysis.spinalCurvature < 85) {
      recommendations.push({
        category: 'posture',
        priority: 'critical',
        title: 'Improve Lumbar Support',
        description: 'Poor spinal alignment can lead to long-term back problems',
        implementation: [
          'Adjust chair back to support natural spine curve',
          'Use lumbar cushion if chair lacks support',
          'Sit all the way back in chair',
          'Keep feet flat on floor or footrest',
          'Take regular posture breaks every 30 minutes'
        ],
        estimatedImpact: 90,
        timeToImplement: 15
      });
    }

    return recommendations;
  }

  /**
   * Analyze workspace ergonomics
   */
  analyzeWorkspaceErgonomics(analysis: PostureAnalysis): WorkspaceOptimization {
    // Calculate optimal adjustments based on current posture
    const monitorHeightAdjustment = analysis.headTilt > 15 ? 
      Math.round(analysis.headTilt * 0.5) : 0; // Rough estimate
    
    const keyboardScore = Math.max(0, 100 - (analysis.shoulderSymmetry < 90 ? 30 : 0));
    const mouseScore = keyboardScore; // Correlated with keyboard position
    const chairScore = Math.max(0, analysis.spinalCurvature);
    const lightingScore = 85; // Placeholder - would need actual light measurement
    
    const overallScore = (keyboardScore + mouseScore + chairScore + lightingScore) / 4;

    return {
      monitorHeight: monitorHeightAdjustment,
      keyboardPosition: keyboardScore,
      mousePosition: mouseScore,
      chairSupport: chairScore,
      lightingQuality: lightingScore,
      overallScore
    };
  }

  /**
   * Detect eye blinks from video frame
   */
  detectBlinks(timestamp: number): BlinkEvent[] {
    // This is a simplified blink detection
    // In a real implementation, this would use eye landmark detection
    const events: BlinkEvent[] = [];
    
    // Placeholder blink detection logic
    // Would use eye aspect ratio (EAR) from facial landmarks
    
    return events;
  }

  /**
   * Track gaze patterns
   */
  trackGaze(timestamp: number): GazePoint | null {
    // Placeholder gaze tracking
    // Would use pupil detection and screen calibration
    
    return null;
  }

  /**
   * Analyze eye health metrics
   */
  analyzeEyeHealth(): EyeHealthMetrics {
    // Calculate blink analysis
    const blinkAnalysis = this.analyzeBlinkPattern();
    const gazeAnalysis = this.analyzeGazePattern();
    
    return {
      blinkRate: blinkAnalysis.rate,
      blinkQuality: blinkAnalysis.quality,
      gazeStability: gazeAnalysis.stability,
      pupilDilation: 50, // Placeholder
      eyeMovementPattern: [],
      screenDistance: 60, // Placeholder - would calculate from pose data
      strainLevel: this.calculateEyeStrain(blinkAnalysis, gazeAnalysis),
      dryness: blinkAnalysis.dryness,
      fatigue: this.calculateEyeFatigue(blinkAnalysis),
      blueLightExposure: 0 // Would need light sensor or screen analysis
    };
  }

  /**
   * Analyze blink patterns
   */
  private analyzeBlinkPattern(): BlinkAnalysis {
    if (this.blinkHistory.length < 10) {
      return {
        rate: 15, // Default normal rate
        quality: 80,
        consistency: 70,
        dryness: 20
      };
    }

    const recentBlinks = this.blinkHistory.slice(-60); // Last minute
    const rate = recentBlinks.length;
    const avgQuality = recentBlinks.reduce((sum, blink) => sum + blink.completeness, 0) / recentBlinks.length;
    
    // Calculate consistency (regularity of blink intervals)
    const intervals = recentBlinks.slice(1).map((blink, i) => 
      blink.timestamp - recentBlinks[i].timestamp
    );
    const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
    const intervalVariance = intervals.reduce((sum, interval) => 
      sum + Math.pow(interval - avgInterval, 2), 0
    ) / intervals.length;
    const consistency = Math.max(0, 100 - Math.sqrt(intervalVariance) / 100);
    
    // Estimate dryness based on blink rate and quality
    const dryness = Math.max(0, Math.min(100, 
      (15 - rate) * 5 + (100 - avgQuality) * 0.5
    ));

    return {
      rate,
      quality: avgQuality,
      consistency,
      dryness
    };
  }

  /**
   * Analyze gaze patterns
   */
  private analyzeGazePattern(): GazeAnalysis {
    if (this.gazeHistory.length < 10) {
      return {
        stability: 70,
        focusArea: 'center',
        averageFixation: 250,
        saccadeVelocity: 30
      };
    }

    // Placeholder implementation
    return {
      stability: 70,
      focusArea: 'center',
      averageFixation: 250,
      saccadeVelocity: 30
    };
  }

  /**
   * Calculate eye strain level
   */
  private calculateEyeStrain(blinkAnalysis: BlinkAnalysis, gazeAnalysis: GazeAnalysis): number {
    const blinkFactor = Math.max(0, (15 - blinkAnalysis.rate) * 3); // Normal rate is ~15/min
    const drynessFactor = blinkAnalysis.dryness * 0.5;
    const stabilityFactor = Math.max(0, (70 - gazeAnalysis.stability) * 0.8);
    
    return Math.min(100, blinkFactor + drynessFactor + stabilityFactor);
  }

  /**
   * Calculate eye fatigue
   */
  private calculateEyeFatigue(blinkAnalysis: BlinkAnalysis): number {
    return Math.min(100, blinkAnalysis.dryness * 0.6 + (100 - blinkAnalysis.quality) * 0.4);
  }

  /**
   * Get posture history for trend analysis
   */
  getPostureHistory(minutes: number = 60): PostureAnalysis[] {
    const cutoff = Date.now() - (minutes * 60 * 1000);
    return this.postureHistory.filter(analysis => 
      analysis.timestamp.getTime() > cutoff
    );
  }

  /**
   * Cleanup resources
   */
  dispose(): void {
    if (this.poseLandmarker) {
      this.poseLandmarker.close();
      this.poseLandmarker = null;
    }
    
    this.videoElement = null;
    this.canvasElement = null;
    this.drawingUtils = null;
    this.isInitialized = false;
  }
}

// Singleton instance
export const computerVisionEngine = new ComputerVisionEngine();