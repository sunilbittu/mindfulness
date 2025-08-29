// Core Developer State Types
export type ViewType = 'dashboard' | 'wellness' | 'rhythm' | '3d' | 'insights' | 'settings';

export interface DeveloperState {
  focusLevel: number; // 0-100
  stressLevel: number; // 0-100
  energyLevel: number; // 0-100
  creativityScore: number; // 0-100
  flowState: FlowStateLevel;
  lastBreakTime: Date;
  codingSessionStart: Date;
  currentActivity: ActivityType;
}

export enum FlowStateLevel {
  DISTRACTED = 'distracted',
  FOCUSED = 'focused',
  DEEP_FOCUS = 'deep_focus',
  FLOW = 'flow',
  PEAK_FLOW = 'peak_flow'
}

export enum ActivityType {
  CODING = 'coding',
  DEBUGGING = 'debugging',
  REVIEWING = 'reviewing',
  PLANNING = 'planning',
  LEARNING = 'learning',
  BREAK = 'break'
}

// Biometric Data Types
export interface BiometricData {
  heartRate?: number;
  eyeBlinkRate?: number;
  posture: PostureData;
  keyboardDynamics: KeyboardDynamics;
  mouseMovement: MouseMovement;
  screenDistance?: number;
}

export interface PostureData {
  spinalAlignment: number; // 0-100 (100 = perfect)
  shoulderLevel: number;
  headPosition: number;
  alertLevel: PostureAlert;
}

export enum PostureAlert {
  GOOD = 'good',
  CAUTION = 'caution',
  WARNING = 'warning',
  CRITICAL = 'critical'
}

export interface KeyboardDynamics {
  typingSpeed: number;
  rhythm: number;
  pressure: number;
  consistency: number;
}

export interface MouseMovement {
  velocity: number;
  acceleration: number;
  jitter: number;
  precision: number;
}

// Code Analysis Types
export interface CodeHealthMetrics {
  complexity: number;
  maintainability: number;
  testCoverage: number;
  codeSmells: CodeSmell[];
  techDebt: number;
  innovationScore: number;
}

export interface CodeSmell {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line: number;
  suggestion: string;
}

// Wellness Types
export interface WellnessMetrics {
  eyeStrainLevel: number;
  mentalFatigue: number;
  physicalDiscomfort: number;
  hydrationLevel: number;
  recommendedBreaks: BreakRecommendation[];
}

export interface BreakRecommendation {
  type: BreakType;
  duration: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  reason: string;
  exercises?: Exercise[];
}

export enum BreakType {
  MICRO = 'micro', // 30 seconds
  SHORT = 'short', // 5 minutes
  MEDIUM = 'medium', // 15 minutes
  LONG = 'long' // 30+ minutes
}

export interface Exercise {
  name: string;
  description: string;
  duration: number;
  animation?: string;
  bodyPart: string[];
}

// AI & Creativity Types
export interface CreativeInsight {
  type: 'pattern' | 'optimization' | 'innovation' | 'alternative';
  title: string;
  description: string;
  confidence: number;
  implementation?: string;
  codeExample?: string;
}

export interface AIRecommendation {
  category: 'productivity' | 'wellness' | 'creativity' | 'learning';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  message: string;
  action?: () => void;
  estimatedImpact: number;
}

// 3D Visualization Types
export interface Code3DVisualization {
  nodes: CodeNode[];
  connections: CodeConnection[];
  complexity: ComplexityVisualization;
}

export interface CodeNode {
  id: string;
  type: 'function' | 'class' | 'module' | 'variable';
  name: string;
  position: [number, number, number];
  size: number;
  color: string;
  health: number;
}

export interface CodeConnection {
  from: string;
  to: string;
  strength: number;
  type: 'dependency' | 'inheritance' | 'composition';
}

export interface ComplexityVisualization {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  visualComplexity: number;
}

// Environment & Context Types
export interface CodingEnvironment {
  temperature: number;
  humidity: number;
  lightLevel: number;
  noiseLevel: number;
  airQuality: number;
  optimalSettings: EnvironmentSettings;
}

export interface EnvironmentSettings {
  idealTemperature: [number, number];
  idealHumidity: [number, number];
  idealLightLevel: number;
  maxNoiseLevel: number;
}

// Productivity Metrics
export interface ProductivityMetrics {
  linesOfCodePerHour: number;
  bugFixRate: number;
  featureCompletionRate: number;
  codeQualityScore: number;
  collaborationScore: number;
  learningVelocity: number;
}

// Gamification Types
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  progress: number;
  maxProgress: number;
}

export interface DeveloperLevel {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  skillPoints: SkillPoint[];
}

export interface SkillPoint {
  category: 'wellness' | 'productivity' | 'creativity' | 'technical';
  points: number;
  maxPoints: number;
}

// Settings & Preferences
export interface UserPreferences {
  notifications: NotificationSettings;
  wellness: WellnessSettings;
  productivity: ProductivitySettings;
  ui: UISettings;
  ai: AISettings;
}

export interface NotificationSettings {
  breakReminders: boolean;
  postureAlerts: boolean;
  creativityBoosts: boolean;
  achievementNotifications: boolean;
  quietHours: [string, string];
}

// Notification System Types
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  persistent?: boolean;
}

export interface WellnessSettings {
  breakInterval: number;
  postureCheckFrequency: number;
  eyeStrainSensitivity: number;
  stressThreshold: number;
}

export interface ProductivitySettings {
  focusSessionDuration: number;
  deepWorkMode: boolean;
  distractionBlocking: boolean;
  autoBreakEnforcement: boolean;
}

export interface UISettings {
  theme: 'light' | 'dark' | 'auto' | 'adaptive';
  animation: boolean;
  ['3dVisualization']: boolean;
  transparency: number;
  fontSize: number;
}

export interface AISettings {
  insightFrequency: number;
  creativityAssistance: boolean;
  codeAnalysis: boolean;
  personalizedRecommendations: boolean;
}

// API Types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Enhanced Wellness Types for Computer Vision & AI Features

// Computer Vision & Posture Types
export interface PoseKeypoint {
  x: number;
  y: number;
  z?: number;
  confidence: number;
  landmark: string;
}

export interface PostureAnalysis {
  spinalCurvature: number; // 0-100 (100 = perfect alignment)
  headTilt: number; // degrees from vertical
  shoulderSymmetry: number; // 0-100 (100 = perfectly level)
  upperBodyAlignment: number; // 0-100 overall posture score
  confidenceScore: number; // 0-100 accuracy of detection
  keypoints: PoseKeypoint[];
  timestamp: Date;
}

export interface PostureAlertData {
  type: 'forward_head' | 'rounded_shoulders' | 'spine_curvature' | 'asymmetry';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  recommendation: string;
  duration: number; // how long this posture has been maintained
}

export interface ErgonomicRecommendation {
  category: 'posture' | 'workspace' | 'lighting' | 'equipment';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  implementation: string[];
  estimatedImpact: number; // 0-100
  timeToImplement: number; // minutes
}

export interface WorkspaceOptimization {
  monitorHeight: number; // optimal height adjustment in cm
  keyboardPosition: number; // optimal position score 0-100
  mousePosition: number; // optimal position score 0-100
  chairSupport: number; // lumbar support score 0-100
  lightingQuality: number; // lighting adequacy score 0-100
  overallScore: number; // overall ergonomic score 0-100
}

// Eye Health & Vision Types
export interface EyeMovement {
  timestamp: number;
  direction: 'left' | 'right' | 'up' | 'down' | 'center';
  velocity: number;
  duration: number;
}

export interface BlinkEvent {
  timestamp: number;
  duration: number; // milliseconds
  completeness: number; // 0-100 how complete the blink was
}

export interface BlinkAnalysis {
  rate: number; // blinks per minute
  quality: number; // 0-100 average completeness
  consistency: number; // 0-100 regularity of blinking
  dryness: number; // 0-100 estimated eye dryness
}

export interface GazePoint {
  x: number;
  y: number;
  timestamp: number;
  fixationDuration: number;
}

export interface GazeAnalysis {
  stability: number; // 0-100
  focusArea: 'center' | 'edges' | 'scattered';
  averageFixation: number; // milliseconds
  saccadeVelocity: number;
}

export interface EyeHealthMetrics {
  blinkRate: number;
  blinkQuality: number;
  gazeStability: number;
  pupilDilation: number;
  eyeMovementPattern: EyeMovement[];
  screenDistance: number; // cm from screen
  strainLevel: number; // 0-100
  dryness: number; // 0-100
  fatigue: number; // 0-100
  blueLightExposure: number; // lux hours
}

export interface EyeBreakRecommendation {
  type: '20-20-20' | 'blink_exercise' | 'eye_massage' | 'distance_gaze';
  urgency: 'low' | 'medium' | 'high' | 'immediate';
  duration: number; // seconds
  instructions: string[];
  reason: string;
}

// Enhanced Biometric Data
export interface EnhancedBiometricData extends BiometricData {
  // Computer Vision Data
  postureAnalysis: PostureAnalysis;
  
  // Eye Health Metrics
  eyeHealth: EyeHealthMetrics;
  
  // Environmental Factors
  environment: {
    blueLightExposure: number;
    screenBrightness: number;
    ambientLight: number;
    workspaceErgonomics: WorkspaceOptimization;
  };
}

// Work Session Types
export interface WorkSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // minutes
  productivity?: number; // 0-100
  stressLevel?: number; // 0-100
  flowState?: FlowStateLevel;
  breaksTaken: number;
  focusScore?: number;
  tasksCompleted?: number;
  interruptions?: number;
}

// Movement & Break Integration Types
export interface MovementTracking {
  dailySteps: number;
  microMovements: number; // small position changes
  stretchingSessions: number;
  breakCompliance: number; // 0-100
  movementScore: number; // 0-100
  streak: number; // consecutive days
  lastMovement: Date;
}

export interface EnhancedBreakRecommendation {
  type: BreakType;
  timing: Date; // when to take the break
  duration: number; // minutes
  exerciseList: Exercise[];
  reason: string;
  priority: number; // 1-10
}

export interface UserPattern {
  optimalSessionLength: number; // minutes
  preferredBreakDuration: number; // minutes
  productivityRhythm: number[]; // hourly productivity scores
  stressPatterns: StressPattern[];
  breakPreferences: BreakType[];
}

export interface StressPattern {
  trigger: string;
  timeOfDay: number; // hour 0-23
  severity: number; // 0-100
  duration: number; // minutes
  recovery: number; // minutes to recover
}

// Movement Gamification Types
export interface MovementChallenge {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  target: {
    metric: 'steps' | 'stretches' | 'breaks' | 'exercises';
    value: number;
    timeframe: string;
  };
  rewards: {
    xp: number;
    badges: string[];
    unlocks: string[];
  };
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // minutes
  progress: number; // 0-100
}

export interface MovementProgress {
  completedChallenges: string[];
  currentStreak: number;
  totalXP: number;
  level: number;
  badges: string[];
  weakAreas: string[];
}

// Stress Management & Mindfulness Types
export interface StressIndicator {
  type: 'physiological' | 'behavioral' | 'environmental';
  metric: string;
  value: number;
  threshold: number;
  weight: number; // importance 0-1
}

export interface StressAnalysis {
  stressLevel: number; // 0-100
  primaryIndicators: StressIndicator[];
  recommendations: string[];
  interventions: StressIntervention[];
  trend: 'increasing' | 'stable' | 'decreasing';
}

export interface StressIntervention {
  type: 'breathing' | 'meditation' | 'movement' | 'break';
  urgency: 'low' | 'medium' | 'high' | 'immediate';
  duration: number; // minutes
  effectiveness: number; // 0-100 based on past success
  instructions: string[];
}

// Meditation & Mindfulness Types
export interface MeditationSession {
  id: string;
  name: string;
  type: 'mindfulness' | 'stress-relief' | 'focus-enhancement' | 'coding-specific';
  duration: number; // minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  guidance: GuidanceStep[];
  backgroundAudio?: AudioTrack;
  breathingPattern?: BreathingPattern;
  codingContext?: CodingContext;
}

export interface GuidanceStep {
  timestamp: number; // seconds from start
  instruction: string;
  type: 'breathing' | 'visualization' | 'mantra' | 'body-scan';
  duration: number; // seconds
}

export interface AudioTrack {
  url: string;
  volume: number; // 0-1
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  loop: boolean;
}

export interface BreathingPattern {
  inhale: number; // seconds
  hold: number; // seconds
  exhale: number; // seconds
  pause: number; // seconds
  cycles: number;
}

export interface CodingContext {
  scenarios: string[]; // 'debugging frustration', 'creative block', etc.
  techniques: string[]; // 'problem visualization', 'algorithmic thinking'
  affirmations: string[];
}

export interface MeditationProgress {
  totalSessions: number;
  totalMinutes: number;
  longestStreak: number;
  currentStreak: number;
  favoriteTypes: string[];
  effectiveness: number; // 0-100
}

// Mood & Mental Health Types
export interface MoodEntry {
  timestamp: Date;
  mood: 'excellent' | 'good' | 'neutral' | 'poor' | 'terrible';
  energy: number; // 0-100
  stress: number; // 0-100
  focus: number; // 0-100
  notes?: string;
  triggers?: string[];
}

export interface MoodTrend {
  period: 'daily' | 'weekly' | 'monthly';
  averageMood: number; // 0-100
  trend: 'improving' | 'stable' | 'declining';
  patterns: MoodPattern[];
}

export interface MoodPattern {
  timeOfDay: string;
  dayOfWeek?: string;
  moodScore: number;
  frequency: number; // how often this pattern occurs
}

// Enhanced Wellness Metrics
export interface EnhancedWellnessMetrics extends WellnessMetrics {
  // Posture & Eye Health
  postureHealth: {
    currentPostureScore: number;
    postureAlerts: PostureAlertData[];
    ergonomicRecommendations: ErgonomicRecommendation[];
    workspaceOptimization: WorkspaceOptimization;
  };
  
  eyeWellness: EyeHealthMetrics & {
    recommendedBreaks: EyeBreakRecommendation[];
  };
  
  // Movement & Break Data
  movementTracking: MovementTracking;
  
  // Mindfulness & Stress
  mentalWellness: {
    stressLevel: number;
    mindfulnessScore: number;
    meditationStreak: number;
    breathingQuality: number;
    moodTrend: MoodEntry[];
  };
}

// Component Props
export interface DashboardProps {
  developerState: DeveloperState;
  metrics: ProductivityMetrics;
  wellness: WellnessMetrics;
}

export interface WellnessWidgetProps {
  metrics: WellnessMetrics;
  onBreakRequest: (type: BreakType) => void;
}

export interface Code3DProps {
  visualization: Code3DVisualization;
  interactive?: boolean;
  theme?: 'light' | 'dark';
}

// ============================================
// ADAPTIVE UI TYPES
// ============================================

// Core Adaptive UI Enums
export enum AdaptationLevel {
  MINIMAL = 'minimal',
  MODERATE = 'moderate',
  AGGRESSIVE = 'aggressive',
  MACHINE_LEARNING = 'ml_driven'
}

export enum AdaptationType {
  LAYOUT_CHANGE = 'layout_change',
  VISUAL_ADJUSTMENT = 'visual_adjustment',
  INTERACTION_MODIFICATION = 'interaction_modification',
  CONTENT_PRIORITIZATION = 'content_prioritization',
  ACCESSIBILITY_ENHANCEMENT = 'accessibility_enhancement'
}

// Core Adaptation State
export interface AdaptationState {
  currentAdaptations: UIAdaptation[];
  adaptationHistory: AdaptationEvent[];
  userSatisfactionScore: number;
  adaptationEffectiveness: Map<string, number>;
  lastAdaptationTime: Date;
  adaptationLevel: AdaptationLevel;
  learningProgress: number;
}

export interface UIAdaptation {
  id: string;
  type: AdaptationType;
  target: ComponentTarget;
  modification: AdaptationModification;
  duration: number;
  reversible: boolean;
  userNotification?: NotificationConfig;
  trigger: StateTrigger;
  timestamp: Date;
  effectiveness?: number;
}

export interface AdaptationRule {
  id: string;
  name: string;
  trigger: StateTrigger;
  adaptations: UIAdaptation[];
  priority: number;
  effectiveness: number;
  userAcceptanceRate: number;
  isActive: boolean;
}

// Trigger Conditions
export interface StateTrigger {
  flowStateCondition?: FlowStateCondition;
  biometricCondition?: BiometricCondition;
  timeCondition?: TimeCondition;
  activityCondition?: ActivityCondition;
  combinationOperator: 'AND' | 'OR';
}

export interface FlowStateCondition {
  targetFlowState: FlowStateLevel;
  operator: 'EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'NOT_EQUALS';
  threshold?: number;
}

export interface BiometricCondition {
  metric: 'fatigue' | 'stress' | 'posture' | 'eyeStrain';
  operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUALS';
  threshold: number;
}

export interface TimeCondition {
  timeOfDay?: [string, string]; // [start, end] in HH:mm format
  sessionDuration?: number; // minutes
  dayOfWeek?: number[]; // 0-6, Sunday to Saturday
}

export interface ActivityCondition {
  currentActivity: ActivityType;
  duration?: number; // minimum duration in minutes
}

// Component and Modification Types
export interface ComponentTarget {
  componentId: string;
  componentType: string;
  selector?: string;
}

export interface AdaptationModification {
  properties: Record<string, any>;
  cssChanges?: Record<string, string>;
  behaviorChanges?: Record<string, any>;
  layoutChanges?: LayoutModification;
}

export interface LayoutModification {
  visibility?: 'visible' | 'hidden' | 'collapsed';
  position?: 'relative' | 'absolute' | 'fixed' | 'sticky';
  size?: { width?: string; height?: string };
  spacing?: { margin?: string; padding?: string };
  order?: number;
  priority?: number;
}

// Event and Feedback Types
export interface AdaptationEvent {
  id: string;
  adaptationId: string;
  timestamp: Date;
  trigger: StateTrigger;
  success: boolean;
  userFeedback?: UserFeedback;
  duration: number;
  effectiveness?: number;
}

export interface UserFeedback {
  rating: number; // 1-5
  helpful: boolean;
  comments?: string;
  dismissed?: boolean;
  timestamp: Date;
}

export interface NotificationConfig {
  show: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  duration?: number;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: () => void;
  style?: 'primary' | 'secondary' | 'danger';
}

// Adaptive Theme Types
export interface AdaptiveColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

// Developer Context Types
export interface DeveloperContext {
  primaryActivity: ActivityType;
  flowLevel: FlowStateLevel;
  fatigueLevel: number;
  stressLevel: number;
  timeInSession: number;
  timeOfDay: string;
  dayOfWeek: number;
  recentInteractions: UserInteraction[];
  codeComplexity?: number;
  collaborationContext?: CollaborationContext;
}

export interface UserInteraction {
  type: 'click' | 'hover' | 'scroll' | 'keyboard' | 'gesture';
  target: string;
  timestamp: Date;
  duration?: number;
  data?: Record<string, any>;
}

export interface CollaborationContext {
  isCollaborating: boolean;
  collaboratorCount: number;
  communicationTools: string[];
  sharedResources: string[];
}

// Enhanced Component Props for New Features
export interface PostureMonitorProps {
  isActive: boolean;
  onPostureAlert: (alert: PostureAlertData) => void;
  onRecommendation: (rec: ErgonomicRecommendation) => void;
}

export interface EyeHealthTrackerProps {
  isActive: boolean;
  onStrainDetected: (level: number) => void;
  onBreakRecommended: (rec: EyeBreakRecommendation) => void;
}

export interface MindfulnessCenterProps {
  stressLevel: number;
  onMeditationStart: (session: MeditationSession) => void;
  onBreathingExercise: (pattern: BreathingPattern) => void;
}

// ===== INTELLIGENT CODE RHYTHM DETECTION TYPES =====

// Keystroke Pattern Analysis
export interface KeystrokeEvent {
  timestamp: number;
  key: string;
  duration: number; // Key press duration in ms
  pressure: number; // Key press intensity (0-100)
  interval: number; // Time since last keystroke in ms
  context: CodeContext;
}

export interface RhythmMetrics {
  tempo: number; // Keystrokes per minute
  consistency: number; // Rhythm steadiness (0-100)
  acceleration: number; // Rate of tempo change
  pausePattern: PauseAnalysis;
  typingBursts: TypingBurst[];
  errorRate: number;
  correctionPattern: CorrectionMetrics;
}

export interface PauseAnalysis {
  shortPauses: number; // < 2 seconds
  mediumPauses: number; // 2-10 seconds  
  longPauses: number; // > 10 seconds
  thinkingTime: number; // Average pause before complex code
  averagePauseLength: number;
}

export interface TypingBurst {
  startTime: number;
  duration: number;
  charactersTyped: number;
  tempo: number;
  context: 'coding' | 'commenting' | 'debugging' | 'refactoring';
}

export interface CorrectionMetrics {
  backspaceFrequency: number;
  deletionPatterns: DeletionPattern[];
  rewriteRatio: number; // Characters rewritten vs new
  errorTypes: CodeError[];
}

export interface DeletionPattern {
  type: 'character' | 'word' | 'line' | 'block';
  frequency: number;
  averageLength: number;
  context: string;
}

export interface CodeError {
  type: 'syntax' | 'logic' | 'style' | 'performance';
  frequency: number;
  correctionTime: number;
  pattern: string;
}

// Individual Baseline Learning
export interface IndividualBaseline {
  personalRhythm: PersonalRhythmProfile;
  optimalConditions: OptimalConditions;
  productivityCorrelations: ProductivityCorrelation[];
  learningProgress: BaselineLearning;
}

export interface PersonalRhythmProfile {
  averageTempo: number;
  tempoVariance: number;
  optimalFlowTempo: number;
  naturalPausePattern: PausePattern;
  concentrationIndicators: ConcentrationMetrics;
}

export interface PausePattern {
  averageShortPause: number;
  averageMediumPause: number;
  averageLongPause: number;
  pauseDistribution: number[];
  contextualVariations: Map<string, number>;
}

export interface ConcentrationMetrics {
  focusStartIndicators: string[];
  flowStateMarkers: string[];
  distractionPatterns: string[];
  recoveryTimeAverage: number;
}

export interface OptimalConditions {
  timeOfDay: TimePreference[];
  sessionDuration: number;
  breakPatterns: BreakPreference[];
  environmentFactors: EnvironmentPreference;
  taskComplexity: ComplexityPreference;
}

export interface TimePreference {
  hour: number;
  productivityScore: number;
  flowProbability: number;
}

export interface BreakPreference {
  interval: number;
  duration: number;
  type: BreakType;
  effectiveness: number;
}

export interface EnvironmentPreference {
  idealTemperature: number;
  idealLighting: number;
  idealNoiseLevel: number;
  preferredMusicType?: string;
}

export interface ComplexityPreference {
  optimalComplexityLevel: number;
  complexityTolerance: number;
  preferredTaskTypes: TaskType[];
}

export interface ProductivityCorrelation {
  rhythmMetric: string;
  productivityMetric: string;
  correlationStrength: number;
  confidenceLevel: number;
}

export interface BaselineLearning {
  dataPointsCollected: number;
  learningPhase: 'initial' | 'pattern_id' | 'flow_correlation' | 'optimization';
  accuracyScore: number;
  lastUpdated: Date;
}

// Code Context Analysis
export interface CodeContext {
  currentFile: string;
  language: string;
  lineNumber: number;
  functionContext: string;
  complexityLevel: number; // 1-10
  taskType: TaskType;
  codeStructure: CodeStructureAnalysis;
}

export enum TaskType {
  IMPLEMENTATION = 'implementation',
  DEBUGGING = 'debugging',
  REFACTORING = 'refactoring',
  DESIGN = 'design',
  DOCUMENTATION = 'documentation',
  TESTING = 'testing'
}

export interface CodeStructureAnalysis {
  nestingLevel: number;
  functionLength: number;
  variableComplexity: number;
  logicComplexity: number;
  designPatterns: string[];
}

// ===== ADVANCED AI CREATIVE INSPIRATION ENGINE TYPES =====

// Creative Analysis
export interface CreativeContext {
  currentCode: CodeAnalysis;
  projectScope: ProjectAnalysis;
  technicalDebt: TechnicalDebtAnalysis;
  innovationOpportunities: Innovation[];
  designPatternSuggestions: PatternSuggestion[];
}

export interface CodeAnalysis {
  structure: StructureMetrics;
  patterns: RecognizedPattern[];
  complexity: ComplexityMetrics;
  maintainability: MaintainabilityScore;
  extensibility: ExtensibilityScore;
}

export interface StructureMetrics {
  modularity: number;
  coupling: number;
  cohesion: number;
  abstraction: number;
}

export interface ComplexityMetrics {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  nestingDepth: number;
  functionSize: number;
}

export interface MaintainabilityScore {
  readability: number;
  testability: number;
  modifiability: number;
  overall: number;
}

export interface ExtensibilityScore {
  designPatternUsage: number;
  interfaceDesign: number;
  modularization: number;
  overall: number;
}

export interface ProjectAnalysis {
  architecture: ArchitectureAnalysis;
  codebase: CodebaseMetrics;
  dependencies: DependencyAnalysis;
  trends: DevelopmentTrends;
}

export interface ArchitectureAnalysis {
  pattern: string;
  quality: number;
  scalability: number;
  maintainability: number;
}

export interface CodebaseMetrics {
  totalLines: number;
  testCoverage: number;
  duplicateCode: number;
  technicalDebtRatio: number;
}

export interface DependencyAnalysis {
  outdatedPackages: number;
  securityVulnerabilities: number;
  circularDependencies: number;
  unusedDependencies: string[];
}

export interface DevelopmentTrends {
  velocityTrend: 'increasing' | 'stable' | 'decreasing';
  qualityTrend: 'improving' | 'stable' | 'declining';
  complexityTrend: 'increasing' | 'stable' | 'decreasing';
}

export interface TechnicalDebtAnalysis {
  total: number;
  categories: TechnicalDebtCategory[];
  prioritizedItems: TechnicalDebtItem[];
  trends: TechnicalDebtTrends;
}

export interface TechnicalDebtCategory {
  name: string;
  amount: number;
  percentage: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
}

export interface TechnicalDebtItem {
  description: string;
  location: string;
  effort: number;
  impact: number;
  priority: number;
}

export interface TechnicalDebtTrends {
  weeklyChange: number;
  monthlyChange: number;
  projectedGrowth: number;
}

export interface Innovation {
  type: 'pattern' | 'architecture' | 'optimization' | 'alternative';
  confidence: number;
  description: string;
  implementation: ImplementationSuggestion;
  inspiration: CrossDomainInspiration;
  estimatedImpact: ImpactMetrics;
}

export interface ImplementationSuggestion {
  steps: string[];
  codeExample: string;
  resources: string[];
  estimatedTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export interface CrossDomainInspiration {
  domain: 'nature' | 'art' | 'music' | 'architecture' | 'science' | 'literature';
  concept: string;
  analogy: string;
  applicationMethod: string;
  examples: CreativeExample[];
}

export interface CreativeExample {
  title: string;
  description: string;
  codeExample?: string;
  visualRepresentation?: string;
  realWorldApplication: string;
}

export interface ImpactMetrics {
  performance: number;
  maintainability: number;
  scalability: number;
  userExperience: number;
  developmentSpeed: number;
}

// Pattern Recognition
export interface RecognizedPattern {
  patternType: string;
  frequency: number;
  quality: number;
  alternatives: AlternativePattern[];
  creativeSuggestions: CreativeSuggestion[];
}

export interface AlternativePattern {
  name: string;
  description: string;
  benefits: string[];
  tradeoffs: string[];
  implementationComplexity: number;
}

export interface CreativeSuggestion {
  title: string;
  description: string;
  inspiration: string;
  implementation: string;
  benefits: string[];
  tradeoffs: string[];
}

export interface PatternSuggestion {
  pattern: string;
  useCase: string;
  benefits: string[];
  implementation: string;
  examples: string[];
}

// Component Props for New Features
export interface CodeRhythmMonitorProps {
  isActive: boolean;
  onRhythmChange: (metrics: RhythmMetrics) => void;
  onFlowStateDetected: (state: FlowStateLevel) => void;
}

export interface CreativeInsightsPanelProps {
  codeContext: CodeContext;
  creativityScore: number;
  currentInsights: CreativeInsight[];
  onInsightApplied: (insight: CreativeInsight) => void;
}

export interface ProductivityCorrelationProps {
  rhythmData: RhythmMetrics[];
  productivityData: ProductivityMetrics[];
  timeRange: 'day' | 'week' | 'month';
  correlationInsights: CorrelationInsight[];
}

export interface CorrelationInsight {
  metric1: string;
  metric2: string;
  correlation: number;
  significance: number;
  interpretation: string;
}

// Adaptive Navigation Types
export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  view: ViewType;
  priority: number;
  contexts: ActivityType[];
  flowStates: FlowStateLevel[];
  accessibility: {
    essential: boolean;
    fatigueHidden: boolean;
    stressHidden: boolean;
  };
}

export type NavigationLayout = 'minimal' | 'compact' | 'standard' | 'expanded';

export interface NavigationLayoutConfig {
  maxItems: number;
  showLabels: boolean;
  iconSize: 'small' | 'medium' | 'large';
  spacing: 'compact' | 'normal' | 'spacious';
  position: 'top' | 'side' | 'corner';
  animation: 'subtle' | 'smooth' | 'expressive';
}

export interface NavigationAdaptation {
  id: string;
  timestamp: Date;
  fromLayout: NavigationLayout;
  toLayout: NavigationLayout;
  context: DeveloperContext;
  reason: string;
  effectiveness: number;
}

// Accessibility Types
export enum AccessibilityLevel {
  NONE = 'none',
  MILD = 'mild',
  MODERATE = 'moderate',
  HIGH = 'high',
  SEVERE = 'severe'
}

export interface AccessibilityAdaptation {
  id: string;
  timestamp: Date;
  fatigueLevel: AccessibilityLevel;
  stressLevel: AccessibilityLevel;
  visualAdjustments: VisualAdjustment;
  audioAdjustments: AudioAdjustment;
  interactionAdjustments: InteractionAdjustment;
  cognitiveSupport: CognitiveSupport;
  duration: number;
  reversible: boolean;
  effectiveness: number;
  userSatisfaction: number;
}

export interface FatigueCompensation {
  fontSize: number;
  lineHeight: number;
  contrast: number;
  brightness: number;
  colorSaturation: number;
  animationSpeed: number;
  transitionDuration: number;
  blinkReduction: boolean;
  focusIndicatorSize: number;
  clickTargetSize: number;
}

export interface StressReductionConfig {
  colorTemperature: number;
  backgroundOpacity: number;
  borderSoftness: number;
  shadowIntensity: number;
  motionReduction: boolean;
  soundSuppression: boolean;
  notificationReduction: boolean;
  breathingGuideEnabled: boolean;
  calmingColorsEnabled: boolean;
  clutterReduction: boolean;
  distractionBlocking: boolean;
}

export interface VisualAdjustment {
  fontSize: number;
  lineHeight: number;
  contrast: number;
  brightness: number;
  colorTemperature: number;
  saturation: number;
  backgroundOpacity: number;
  borderRadius: number;
  shadowIntensity: number;
  blinkReduction: boolean;
  motionReduction: boolean;
  calmingColors: boolean;
}

export interface AudioAdjustment {
  volumeReduction: number;
  frequencyFiltering: boolean;
  spatialAudioReduction: boolean;
  notificationSounds: boolean;
}

export interface InteractionAdjustment {
  clickTargetSize: number;
  focusIndicatorSize: number;
  transitionDuration: number;
  animationSpeed: number;
  doubleClickTolerance: number;
  hoverDelay: number;
  gestureSize: number;
  soundFeedback: boolean;
  hapticFeedback: boolean;
  keyboardNavigation: boolean;
}

export interface CognitiveSupport {
  simplifiedNavigation: boolean;
  reducedChoices: boolean;
  contextualHelp: boolean;
  progressIndicators: boolean;
  confirmationDialogs: boolean;
  undoFunctionality: boolean;
  autoSave: boolean;
  voiceInstructions: boolean;
  memoryAids: boolean;
  taskBreakdown: boolean;
}

// Demo and Testing Types
export type DemoScenario = 
  | 'normal'
  | 'peakFlow'
  | 'highStress'
  | 'fatigue'
  | 'contextualActivity'
  | 'accessibilityNeeds';

export type DemoState = 'stopped' | 'running' | 'paused' | 'completed';

export interface DemoStep {
  name: string;
  duration: number;
  state: Partial<DeveloperState>;
  wellness: Partial<WellnessMetrics>;
  expectedAdaptations: string[];
}

export interface DemoScenarioConfig {
  name: string;
  description: string;
  steps: DemoStep[];
}

export interface AdaptationTestCase {
  id: string;
  name: string;
  description: string;
  initialState: DeveloperState;
  initialWellness: WellnessMetrics;
  trigger: StateTrigger;
  expectedAdaptations: UIAdaptation[];
  validationCriteria: ValidationCriteria[];
}

export interface ValidationCriteria {
  type: 'css' | 'property' | 'behavior' | 'accessibility';
  target: string;
  property: string;
  expectedValue: any;
  tolerance?: number;
}