import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { 
  DeveloperState, 
  BiometricData, 
  WellnessMetrics, 
  ProductivityMetrics, 
  UserPreferences,
  FlowStateLevel,
  ActivityType,
  CreativeInsight,
  AIRecommendation,
  Achievement,
  CodingEnvironment,
  Notification,
  ViewType,
  PostureAlert,
  // Enhanced Wellness imports
  EnhancedBiometricData,
  EnhancedWellnessMetrics,
  PostureAnalysis,
  PostureAlertData,
  EyeHealthMetrics,
  MovementTracking,
  StressAnalysis,
  EnhancedBreakRecommendation,
  MovementChallenge,
  WorkSession,
  // Adaptive UI imports
  AdaptationState,
  UIAdaptation,
  AdaptationEvent,
  AdaptationRule,
  AdaptationLevel,
  DeveloperContext,
  UserFeedback
} from '@/types';

interface DeveloperStore {
  // Core State
  developerState: DeveloperState;
  biometricData: BiometricData | null;
  wellnessMetrics: WellnessMetrics;
  productivityMetrics: ProductivityMetrics;
  environment: CodingEnvironment | null;
  
  // Enhanced Wellness State
  enhancedBiometricData: EnhancedBiometricData | null;
  enhancedWellnessMetrics: EnhancedWellnessMetrics | null;
  currentPostureAnalysis: PostureAnalysis | null;
  currentStressAnalysis: StressAnalysis | null;
  movementTracking: MovementTracking | null;
  activeBreakRecommendation: EnhancedBreakRecommendation | null;
  activeChallenges: MovementChallenge[];
  workSessionHistory: WorkSession[];
  
  // Computer Vision State
  postureMonitorActive: boolean;
  eyeHealthTrackerActive: boolean;
  computerVisionPermissions: {
    camera: boolean;
    notifications: boolean;
  };
  
  // UI State
  activeSession: boolean;
  currentView: ViewType;
  notifications: Notification[];
  
  // AI & Insights
  creativeInsights: CreativeInsight[];
  aiRecommendations: AIRecommendation[];
  
  // Gamification
  achievements: Achievement[];
  dailyStreak: number;
  
  // User Preferences
  preferences: UserPreferences;
  
  // Adaptive UI State
  adaptationState: AdaptationState;
  adaptationRules: AdaptationRule[];
  personalizationModel: any | null; // Simplified for now
  learningData: any; // Simplified for now
  adaptiveUIEnabled: boolean;
  
  // Actions
  updateDeveloperState: (state: Partial<DeveloperState>) => void;
  updateBiometricData: (data: BiometricData) => void;
  updateWellnessMetrics: (metrics: Partial<WellnessMetrics>) => void;
  updateProductivityMetrics: (metrics: Partial<ProductivityMetrics>) => void;
  updateEnvironment: (env: CodingEnvironment) => void;
  
  // Enhanced Wellness Actions
  updateEnhancedBiometricData: (data: EnhancedBiometricData) => void;
  updateEnhancedWellnessMetrics: (metrics: EnhancedWellnessMetrics) => void;
  updatePostureAnalysis: (analysis: PostureAnalysis) => void;
  updateStressAnalysis: (analysis: StressAnalysis) => void;
  updateMovementTracking: (tracking: MovementTracking) => void;
  setActiveBreakRecommendation: (recommendation: EnhancedBreakRecommendation | null) => void;
  addActiveChallenges: (challenges: MovementChallenge[]) => void;
  completeChallenge: (challengeId: string) => void;
  addWorkSession: (session: WorkSession) => void;
  
  // Computer Vision Actions
  setPostureMonitorActive: (active: boolean) => void;
  setEyeHealthTrackerActive: (active: boolean) => void;
  updateComputerVisionPermissions: (permissions: Partial<{ camera: boolean; notifications: boolean }>) => void;
  
  setActiveSession: (active: boolean) => void;
  setCurrentView: (view: ViewType) => void;
  addNotification: (notification: Notification) => void;
  clearNotifications: () => void;
  dismissNotification: (id: string) => void;
  
  addCreativeInsight: (insight: CreativeInsight) => void;
  addAIRecommendation: (recommendation: AIRecommendation) => void;
  
  unlockAchievement: (achievementId: string) => void;
  incrementDailyStreak: () => void;
  
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  
  // Advanced Actions
  startFlowSession: () => void;
  endFlowSession: () => void;
  triggerBreak: (type: string) => void;
  analyzeCodeHealth: () => Promise<void>;
  generateCreativeInsight: () => Promise<void>;
  
  // Adaptive UI Actions
  updateAdaptationState: (state: Partial<AdaptationState>) => void;
  getAdaptationState: () => AdaptationState;
  recordAdaptationEvent: (event: AdaptationEvent) => void;
  addAdaptationRule: (rule: AdaptationRule) => void;
  removeAdaptationRule: (ruleId: string) => void;
  toggleAdaptationRule: (ruleId: string, active: boolean) => void;
  updatePersonalizationModel: (model: any) => void;
  recordUserFeedback: (adaptationId: string, feedback: UserFeedback) => void;
  predictOptimalLayout: (context: DeveloperContext) => Promise<any | null>;
  enableAdaptiveUI: (enabled: boolean) => void;
  getAdaptationHistory: () => AdaptationEvent[];
  getAdaptationEffectiveness: (adaptationId: string) => number;
}

const defaultDeveloperState: DeveloperState = {
  focusLevel: 70,
  stressLevel: 30,
  energyLevel: 80,
  creativityScore: 60,
  flowState: FlowStateLevel.FOCUSED,
  lastBreakTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
  codingSessionStart: new Date(),
  currentActivity: ActivityType.CODING,
};

const defaultWellnessMetrics: WellnessMetrics = {
  eyeStrainLevel: 20,
  mentalFatigue: 25,
  physicalDiscomfort: 15,
  hydrationLevel: 70,
  recommendedBreaks: [],
};

const defaultEnhancedWellnessMetrics: EnhancedWellnessMetrics = {
  ...defaultWellnessMetrics,
  postureHealth: {
    currentPostureScore: 75,
    postureAlerts: [],
    ergonomicRecommendations: [],
    workspaceOptimization: {
      monitorHeight: 0,
      keyboardPosition: 80,
      mousePosition: 80,
      chairSupport: 70,
      lightingQuality: 75,
      overallScore: 76
    }
  },
  eyeWellness: {
    blinkRate: 15,
    blinkQuality: 80,
    gazeStability: 70,
    pupilDilation: 50,
    eyeMovementPattern: [],
    screenDistance: 60,
    strainLevel: 20,
    dryness: 25,
    fatigue: 20,
    blueLightExposure: 0,
    recommendedBreaks: []
  },
  movementTracking: {
    dailySteps: 0,
    microMovements: 0,
    stretchingSessions: 0,
    breakCompliance: 80,
    movementScore: 70,
    streak: 0,
    lastMovement: new Date()
  },
  mentalWellness: {
    stressLevel: 30,
    mindfulnessScore: 60,
    meditationStreak: 0,
    breathingQuality: 75,
    moodTrend: []
  }
};

const defaultProductivityMetrics: ProductivityMetrics = {
  linesOfCodePerHour: 45,
  bugFixRate: 85,
  featureCompletionRate: 92,
  codeQualityScore: 88,
  collaborationScore: 75,
  learningVelocity: 70,
};

const defaultPreferences: UserPreferences = {
  notifications: {
    breakReminders: true,
    postureAlerts: true,
    creativityBoosts: true,
    achievementNotifications: true,
    quietHours: ['22:00', '08:00'],
  },
  wellness: {
    breakInterval: 25, // minutes
    postureCheckFrequency: 5, // minutes
    eyeStrainSensitivity: 70,
    stressThreshold: 75,
  },
  productivity: {
    focusSessionDuration: 50, // minutes
    deepWorkMode: false,
    distractionBlocking: false,
    autoBreakEnforcement: true,
  },
  ui: {
    theme: 'adaptive',
    animation: true,
    ['3dVisualization']: true,
    transparency: 90,
    fontSize: 14,
  },
  ai: {
    insightFrequency: 30, // minutes
    creativityAssistance: true,
    codeAnalysis: true,
    personalizedRecommendations: true,
  },
};

// Default Adaptive UI State
const defaultAdaptationState: AdaptationState = {
  currentAdaptations: [],
  adaptationHistory: [],
  userSatisfactionScore: 0.8,
  adaptationEffectiveness: new Map(),
  lastAdaptationTime: new Date(),
  adaptationLevel: AdaptationLevel.MODERATE,
  learningProgress: 0
};

const defaultLearningData: any = {
  userBehaviorPatterns: [],
  adaptationHistory: [],
  preferenceTrends: [],
  effectivenessMetrics: []
};

export const useDeveloperStore = create<DeveloperStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    developerState: defaultDeveloperState,
    biometricData: null,
    wellnessMetrics: defaultWellnessMetrics,
    productivityMetrics: defaultProductivityMetrics,
    environment: null,
    
    // Enhanced Wellness State
    enhancedBiometricData: null,
    enhancedWellnessMetrics: defaultEnhancedWellnessMetrics,
    currentPostureAnalysis: null,
    currentStressAnalysis: null,
    movementTracking: null,
    activeBreakRecommendation: null,
    activeChallenges: [],
    workSessionHistory: [],
    
    // Computer Vision State
    postureMonitorActive: false,
    eyeHealthTrackerActive: false,
    computerVisionPermissions: {
      camera: false,
      notifications: false
    },
    
    activeSession: false,
    currentView: 'dashboard',
    notifications: [],
    
    creativeInsights: [],
    aiRecommendations: [],
    
    achievements: [],
    dailyStreak: 0,
    
    preferences: defaultPreferences,
    
    // Adaptive UI State
    adaptationState: defaultAdaptationState,
    adaptationRules: [],
    personalizationModel: null,
    learningData: defaultLearningData,
    adaptiveUIEnabled: true,
    
    // State Update Actions
    updateDeveloperState: (state) =>
      set((store) => ({
        developerState: { ...store.developerState, ...state },
      })),
      
    updateBiometricData: (data) =>
      set(() => ({ biometricData: data })),
      
    updateWellnessMetrics: (metrics) =>
      set((store) => ({
        wellnessMetrics: { ...store.wellnessMetrics, ...metrics },
      })),
      
    updateProductivityMetrics: (metrics) =>
      set((store) => ({
        productivityMetrics: { ...store.productivityMetrics, ...metrics },
      })),
      
    updateEnvironment: (env) =>
      set(() => ({ environment: env })),
    
    // Enhanced Wellness Actions
    updateEnhancedBiometricData: (data: EnhancedBiometricData) => {
      set({ enhancedBiometricData: data });
      
      // Update legacy biometric data for compatibility
      set({ 
        biometricData: {
          heartRate: data.heartRate,
          eyeBlinkRate: data.eyeHealth.blinkRate,
          posture: {
            spinalAlignment: data.postureAnalysis.spinalCurvature,
            shoulderLevel: data.postureAnalysis.shoulderSymmetry,
            headPosition: 100 - data.postureAnalysis.headTilt,
            alertLevel: data.postureAnalysis.upperBodyAlignment > 80 ? PostureAlert.GOOD : 
                       data.postureAnalysis.upperBodyAlignment > 60 ? PostureAlert.CAUTION : 
                       data.postureAnalysis.upperBodyAlignment > 40 ? PostureAlert.WARNING : PostureAlert.CRITICAL
          },
          keyboardDynamics: data.keyboardDynamics,
          mouseMovement: data.mouseMovement,
          screenDistance: data.eyeHealth.screenDistance
        }
      });
    },
    
    updateEnhancedWellnessMetrics: (metrics: EnhancedWellnessMetrics) => {
      set({ enhancedWellnessMetrics: metrics });
      
      // Update legacy wellness metrics for compatibility
      set({ 
        wellnessMetrics: {
          eyeStrainLevel: metrics.eyeWellness.strainLevel,
          mentalFatigue: metrics.mentalWellness.stressLevel,
          physicalDiscomfort: 100 - metrics.postureHealth.currentPostureScore,
          hydrationLevel: metrics.hydrationLevel || 70,
          recommendedBreaks: metrics.recommendedBreaks || []
        }
      });
    },
    
    updatePostureAnalysis: (analysis: PostureAnalysis) => {
      set({ currentPostureAnalysis: analysis });
      
      // Update enhanced biometric data if it exists
      const current = get().enhancedBiometricData;
      if (current) {
        set({
          enhancedBiometricData: {
            ...current,
            postureAnalysis: analysis
          }
        });
      }
    },
    
    updateStressAnalysis: (analysis: StressAnalysis) => {
      set({ currentStressAnalysis: analysis });
      
      // Update developer state stress level
      const currentState = get().developerState;
      set({
        developerState: {
          ...currentState,
          stressLevel: analysis.stressLevel
        }
      });
    },
    
    updateMovementTracking: (tracking: MovementTracking) => {
      set({ movementTracking: tracking });
      
      // Update enhanced wellness metrics
      const current = get().enhancedWellnessMetrics;
      if (current) {
        set({
          enhancedWellnessMetrics: {
            ...current,
            movementTracking: tracking
          }
        });
      }
    },
    
    setActiveBreakRecommendation: (recommendation: EnhancedBreakRecommendation | null) => {
      set({ activeBreakRecommendation: recommendation });
    },
    
    addActiveChallenges: (challenges: MovementChallenge[]) => {
      set({ activeChallenges: challenges });
    },
    
    completeChallenge: (challengeId: string) => {
      const current = get().activeChallenges;
      set({
        activeChallenges: current.map(challenge => 
          challenge.id === challengeId 
            ? { ...challenge, progress: challenge.target.value }
            : challenge
        )
      });
    },
    
    addWorkSession: (session: WorkSession) => {
      const current = get().workSessionHistory;
      set({ 
        workSessionHistory: [...current, session].slice(-50) // Keep last 50 sessions
      });
    },
    
    // Computer Vision Actions
    setPostureMonitorActive: (active: boolean) => {
      set({ postureMonitorActive: active });
    },
    
    setEyeHealthTrackerActive: (active: boolean) => {
      set({ eyeHealthTrackerActive: active });
    },
    
    updateComputerVisionPermissions: (permissions: Partial<{ camera: boolean; notifications: boolean }>) => {
      const current = get().computerVisionPermissions;
      set({ 
        computerVisionPermissions: {
          ...current,
          ...permissions
        }
      });
    },
    
    // UI Actions
    setActiveSession: (active) =>
      set(() => ({ activeSession: active })),
      
    setCurrentView: (view) =>
      set(() => ({ currentView: view })),
      
    addNotification: (notification) =>
      set((store) => ({
        notifications: [...store.notifications, notification],
      })),
      
    clearNotifications: () =>
      set(() => ({ notifications: [] })),
      
    dismissNotification: (id) =>
      set((store) => ({
        notifications: store.notifications.filter(n => n.id !== id),
      })),
    
    // AI & Insights Actions
    addCreativeInsight: (insight) =>
      set((store) => ({
        creativeInsights: [insight, ...store.creativeInsights].slice(0, 10),
      })),
      
    addAIRecommendation: (recommendation) =>
      set((store) => ({
        aiRecommendations: [recommendation, ...store.aiRecommendations].slice(0, 5),
      })),
    
    // Gamification Actions
    unlockAchievement: (achievementId) =>
      set((store) => {
        const achievement = store.achievements.find(a => a.id === achievementId);
        if (achievement && !achievement.unlockedAt) {
          return {
            achievements: store.achievements.map(a =>
              a.id === achievementId
                ? { ...a, unlockedAt: new Date() }
                : a
            ),
          };
        }
        return store;
      }),
      
    incrementDailyStreak: () =>
      set((store) => ({ dailyStreak: store.dailyStreak + 1 })),
    
    // Preferences Actions
    updatePreferences: (preferences) =>
      set((store) => ({
        preferences: { ...store.preferences, ...preferences },
      })),
    
    // Advanced Actions
    startFlowSession: () => {
      set((store) => ({
        activeSession: true,
        developerState: {
          ...store.developerState,
          codingSessionStart: new Date(),
          flowState: FlowStateLevel.FOCUSED,
        },
      }));
      
      // Set up flow state monitoring
      const checkFlowState = () => {
        const { developerState, biometricData } = get();
        let newFlowLevel = developerState.flowState;
        
        // Simple flow state calculation based on metrics
        if (biometricData && developerState.focusLevel > 80) {
          newFlowLevel = FlowStateLevel.FLOW;
        } else if (developerState.focusLevel > 90) {
          newFlowLevel = FlowStateLevel.PEAK_FLOW;
        } else if (developerState.focusLevel < 50) {
          newFlowLevel = FlowStateLevel.DISTRACTED;
        }
        
        if (newFlowLevel !== developerState.flowState) {
          get().updateDeveloperState({ flowState: newFlowLevel });
        }
      };
      
      // Check flow state every 30 seconds during active session
      const interval = setInterval(() => {
        if (get().activeSession) {
          checkFlowState();
        } else {
          clearInterval(interval);
        }
      }, 30000);
    },
    
    endFlowSession: () =>
      set((store) => ({
        activeSession: false,
        developerState: {
          ...store.developerState,
          flowState: FlowStateLevel.FOCUSED,
        },
      })),
    
    triggerBreak: (type = 'general') => {
      const { addNotification } = get();
      const notification = {
        id: Date.now().toString(),
        type: 'info' as const,
        title: 'Break Time',
        message: `${type} break started - Take care of yourself!`,
        timestamp: new Date()
      };
      addNotification(notification);
      
      set((store) => ({
        developerState: {
          ...store.developerState,
          lastBreakTime: new Date(),
          currentActivity: ActivityType.BREAK,
        },
      }));
    },
    
    analyzeCodeHealth: async () => {
      // Simulated code health analysis
      const { addAIRecommendation, addCreativeInsight } = get();
      
      // Add sample AI recommendation
      addAIRecommendation({
        category: 'productivity',
        priority: 'medium',
        message: 'Consider refactoring the authentication module for better maintainability.',
        estimatedImpact: 75,
      });
      
      // Add sample creative insight
      addCreativeInsight({
        type: 'optimization',
        title: 'Performance Enhancement Opportunity',
        description: 'Your API calls could be optimized with intelligent caching.',
        confidence: 85,
        codeExample: 'const cache = new Map();\nconst memoizedFetch = (url) => cache.get(url) || fetch(url);',
      });
    },
    
    generateCreativeInsight: async () => {
      const { addCreativeInsight } = get();
      
      const insights = [
        {
          type: 'innovation' as const,
          title: 'Design Pattern Suggestion',
          description: 'Consider implementing the Observer pattern for better state management.',
          confidence: 78,
        },
        {
          type: 'alternative' as const,
          title: 'Alternative Approach',
          description: 'Try using composition over inheritance for this component structure.',
          confidence: 82,
        },
        {
          type: 'pattern' as const,
          title: 'Code Pattern Detected',
          description: 'You often use similar error handling patterns. Consider creating a utility.',
          confidence: 90,
        },
      ];
      
      const randomInsight = insights[Math.floor(Math.random() * insights.length)];
      addCreativeInsight(randomInsight);
    },
    
    // Adaptive UI Actions
    updateAdaptationState: (state) =>
      set((store) => ({
        adaptationState: { ...store.adaptationState, ...state },
      })),
      
    getAdaptationState: () => get().adaptationState,
    
    recordAdaptationEvent: (event) =>
      set((store) => ({
        adaptationState: {
          ...store.adaptationState,
          adaptationHistory: [...store.adaptationState.adaptationHistory, event].slice(-1000), // Keep last 1000 events
        },
        learningData: {
          ...store.learningData,
          adaptationHistory: [...store.learningData.adaptationHistory, event].slice(-1000),
        },
      })),
      
    addAdaptationRule: (rule) =>
      set((store) => ({
        adaptationRules: [...store.adaptationRules, rule],
      })),
      
    removeAdaptationRule: (ruleId) =>
      set((store) => ({
        adaptationRules: store.adaptationRules.filter(rule => rule.id !== ruleId),
      })),
      
    toggleAdaptationRule: (ruleId, active) =>
      set((store) => ({
        adaptationRules: store.adaptationRules.map(rule =>
          rule.id === ruleId ? { ...rule, isActive: active } : rule
        ),
      })),
      
    updatePersonalizationModel: (model) =>
      set(() => ({ personalizationModel: model })),
      
    recordUserFeedback: (adaptationId, feedback) => {
      const { recordAdaptationEvent } = get();
      recordAdaptationEvent({
        id: `feedback_${Date.now()}`,
        adaptationId,
        timestamp: new Date(),
        trigger: { combinationOperator: 'AND' },
        success: feedback.helpful,
        userFeedback: feedback,
        duration: 0
      });
      
      // Update adaptation effectiveness
      set((store) => {
        const newEffectiveness = new Map(store.adaptationState.adaptationEffectiveness);
        const currentScore = newEffectiveness.get(adaptationId) || 0.5;
        const feedbackScore = feedback.rating / 5;
        const updatedScore = (currentScore + feedbackScore) / 2;
        newEffectiveness.set(adaptationId, updatedScore);
        
        return {
          adaptationState: {
            ...store.adaptationState,
            adaptationEffectiveness: newEffectiveness,
            userSatisfactionScore: (store.adaptationState.userSatisfactionScore + feedbackScore) / 2
          }
        };
      });
    },
    
    predictOptimalLayout: async (context) => {
      // This would integrate with the PersonalizationEngine
      // For now, return a simple prediction based on activity
      const activityLayouts: Record<ActivityType, any> = {
        [ActivityType.CODING]: {
          recommendedLayout: {
            flowState: FlowStateLevel.FOCUSED,
            layout: 'focus' as const,
            primaryComponents: ['CodeVisualization3D', 'AIInsightsPanel'],
            secondaryComponents: ['FlowStateMonitor'],
            hiddenComponents: ['WellnessDashboard'],
            layoutStyle: {
              chrome: 'standard' as const,
              spacing: 'compact' as const,
              density: 'high' as const,
              animations: true,
              transparency: 85
            }
          },
          confidence: 0.8,
          reasoning: ['Activity-based layout optimization', 'User preference alignment'],
          alternatives: []
        },
        [ActivityType.DEBUGGING]: {
          recommendedLayout: {
            flowState: FlowStateLevel.DEEP_FOCUS,
            layout: 'analysis' as const,
            primaryComponents: ['CodeVisualization3D', 'AIInsightsPanel', 'BiometricMonitor'],
            secondaryComponents: ['ProductivityMetrics'],
            hiddenComponents: ['WellnessDashboard', 'NotificationCenter'],
            layoutStyle: {
              chrome: 'minimal' as const,
              spacing: 'compact' as const,
              density: 'high' as const,
              animations: false,
              transparency: 90
            }
          },
          confidence: 0.85,
          reasoning: ['Focus-optimized for debugging', 'Reduced distractions'],
          alternatives: []
        },
        [ActivityType.REVIEWING]: {
          recommendedLayout: {
            flowState: FlowStateLevel.FOCUSED,
            layout: 'analysis' as const,
            primaryComponents: ['CodeVisualization3D', 'ProductivityMetrics'],
            secondaryComponents: ['FlowStateMonitor'],
            hiddenComponents: [],
            layoutStyle: {
              chrome: 'standard' as const,
              spacing: 'normal' as const,
              density: 'medium' as const,
              animations: true,
              transparency: 80
            }
          },
          confidence: 0.75,
          reasoning: ['Review-optimized layout'],
          alternatives: []
        },
        [ActivityType.PLANNING]: {
          recommendedLayout: {
            flowState: FlowStateLevel.FOCUSED,
            layout: 'standard' as const,
            primaryComponents: ['AIInsightsPanel', 'ProductivityMetrics'],
            secondaryComponents: ['FlowStateMonitor'],
            hiddenComponents: [],
            layoutStyle: {
              chrome: 'full' as const,
              spacing: 'spacious' as const,
              density: 'low' as const,
              animations: true,
              transparency: 75
            }
          },
          confidence: 0.7,
          reasoning: ['Planning-optimized layout'],
          alternatives: []
        },
        [ActivityType.LEARNING]: {
          recommendedLayout: {
            flowState: FlowStateLevel.FOCUSED,
            layout: 'learning' as const,
            primaryComponents: ['AIInsightsPanel', 'CodeVisualization3D'],
            secondaryComponents: ['FlowStateMonitor'],
            hiddenComponents: [],
            layoutStyle: {
              chrome: 'full' as const,
              spacing: 'normal' as const,
              density: 'medium' as const,
              animations: true,
              transparency: 70
            }
          },
          confidence: 0.8,
          reasoning: ['Learning-optimized layout'],
          alternatives: []
        },
        [ActivityType.BREAK]: {
          recommendedLayout: {
            flowState: FlowStateLevel.DISTRACTED,
            layout: 'wellness' as const,
            primaryComponents: ['WellnessDashboard', 'FlowStateMonitor'],
            secondaryComponents: ['BiometricMonitor'],
            hiddenComponents: ['CodeVisualization3D', 'AIInsightsPanel'],
            layoutStyle: {
              chrome: 'minimal' as const,
              spacing: 'spacious' as const,
              density: 'low' as const,
              animations: true,
              transparency: 60
            }
          },
          confidence: 0.9,
          reasoning: ['Wellness-focused layout'],
          alternatives: []
        }
      };
      
      return activityLayouts[context.primaryActivity] || null;
    },
    
    enableAdaptiveUI: (enabled) =>
      set(() => ({ adaptiveUIEnabled: enabled })),
      
    getAdaptationHistory: () => get().adaptationState.adaptationHistory,
    
    getAdaptationEffectiveness: (adaptationId) => {
      const effectiveness = get().adaptationState.adaptationEffectiveness;
      return effectiveness.get(adaptationId) || 0.5;
    },
  }))
);

// Selectors for optimized re-renders
export const useFlowState = () => useDeveloperStore(state => state.developerState.flowState);
export const useWellnessMetrics = () => useDeveloperStore(state => state.wellnessMetrics);
export const useProductivityMetrics = () => useDeveloperStore(state => state.productivityMetrics);
export const useActiveSession = () => useDeveloperStore(state => state.activeSession);
export const useCurrentView = () => useDeveloperStore(state => state.currentView);
export const useNotifications = () => useDeveloperStore(state => state.notifications);
export const useCreativeInsights = () => useDeveloperStore(state => state.creativeInsights);
export const useAIRecommendations = () => useDeveloperStore(state => state.aiRecommendations);

// Adaptive UI Selectors
export const useAdaptationState = () => useDeveloperStore(state => state.adaptationState);
export const useAdaptationRules = () => useDeveloperStore(state => state.adaptationRules);
export const usePersonalizationModel = () => useDeveloperStore(state => state.personalizationModel);
export const useAdaptiveUIEnabled = () => useDeveloperStore(state => state.adaptiveUIEnabled);
export const useAdaptationHistory = () => useDeveloperStore(state => state.adaptationState.adaptationHistory);
export const useCurrentAdaptations = () => useDeveloperStore(state => state.adaptationState.currentAdaptations);

// Subscribe to state changes for side effects
export const subscribeToFlowState = (callback: (flowState: FlowStateLevel) => void) =>
  useDeveloperStore.subscribe(
    state => state.developerState.flowState,
    callback
  );

// Adaptive UI Subscriptions
export const subscribeToAdaptationState = (callback: (adaptationState: AdaptationState) => void) =>
  useDeveloperStore.subscribe(
    state => state.adaptationState,
    callback
  );

export const subscribeToCurrentAdaptations = (callback: (adaptations: UIAdaptation[]) => void) =>
  useDeveloperStore.subscribe(
    state => state.adaptationState.currentAdaptations,
    callback
  );

export const subscribeToPersonalizationModel = (callback: (model: any | null) => void) =>
  useDeveloperStore.subscribe(
    state => state.personalizationModel,
    callback
  );

// Combined state subscription for adaptive UI context
export const subscribeToAdaptiveContext = (callback: (context: {
  developerState: DeveloperState;
  biometricData: BiometricData | null;
  wellnessMetrics: WellnessMetrics;
  adaptationState: AdaptationState;
}) => void) =>
  useDeveloperStore.subscribe(
    state => ({
      developerState: state.developerState,
      biometricData: state.biometricData,
      wellnessMetrics: state.wellnessMetrics,
      adaptationState: state.adaptationState
    }),
    callback
  );