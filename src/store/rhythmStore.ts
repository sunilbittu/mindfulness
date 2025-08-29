import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  RhythmMetrics,
  IndividualBaseline,
  KeystrokeEvent,
  CodeContext,
  TaskType,
  CreativeBreakthroughModel,
  FlowStateLevel,
  ProductivityMetrics,
  CreativeInsight
} from '@/types';
import { rhythmDetectionEngine } from '@/lib/rhythmDetection';
import { baselineLearningSystem } from '@/lib/baselineLearning';
import { creativeInspirationEngine } from '@/lib/creativeInspiration';
import { useDeveloperStore } from './developerStore';

interface RhythmStore {
  // Rhythm Detection State
  currentRhythm: RhythmMetrics | null;
  rhythmHistory: RhythmMetrics[];
  personalBaseline: IndividualBaseline | null;
  isRhythmMonitoring: boolean;
  currentCodeContext: CodeContext | null;
  creativeBreakthroughModel: CreativeBreakthroughModel | null;
  lastAnalysisTime: Date | null;
  
  // Rhythm Detection Actions
  updateCurrentRhythm: (rhythm: RhythmMetrics) => void;
  addRhythmToHistory: (rhythm: RhythmMetrics) => void;
  updatePersonalBaseline: (baseline: IndividualBaseline) => void;
  setRhythmMonitoring: (monitoring: boolean) => void;
  updateCodeContext: (context: CodeContext) => void;
  addKeystrokeEvent: (event: KeystrokeEvent) => void;
  analyzeRhythmPattern: () => Promise<void>;
  detectCreativeBreakthrough: () => Promise<void>;
  generateContextualInsight: () => Promise<void>;
  startRhythmSession: () => void;
  endRhythmSession: () => void;
  
  // Data Management
  exportRhythmData: () => any;
  importRhythmData: (data: any) => void;
  clearRhythmHistory: () => void;
  
  // Analytics
  getFlowTrends: () => any[];
  getProductivityCorrelations: () => any[];
  getPersonalInsights: () => string[];
}

const defaultCodeContext: CodeContext = {
  currentFile: '',
  language: 'typescript',
  lineNumber: 0,
  functionContext: '',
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

export const useRhythmStore = create<RhythmStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    currentRhythm: null,
    rhythmHistory: [],
    personalBaseline: null,
    isRhythmMonitoring: false,
    currentCodeContext: defaultCodeContext,
    creativeBreakthroughModel: null,
    lastAnalysisTime: null,
    
    // Rhythm Detection Actions
    updateCurrentRhythm: (rhythm) => {
      set({ currentRhythm: rhythm, lastAnalysisTime: new Date() });
      
      // Update developer store flow state based on rhythm
      const predictedFlowState = rhythmDetectionEngine.predictFlowState(rhythm);
      useDeveloperStore.getState().updateDeveloperState({
        flowState: predictedFlowState
      });
      
      // Add to baseline learning system
      const { personalBaseline, currentCodeContext } = get();
      if (personalBaseline && currentCodeContext) {
        const productivityMetrics = useDeveloperStore.getState().productivityMetrics;
        
        baselineLearningSystem.addTrainingData(
          rhythm,
          productivityMetrics,
          predictedFlowState,
          new Date(),
          {
            timeOfDay: new Date().getHours(),
            taskType: currentCodeContext.taskType,
            sessionDuration: Date.now() - (personalBaseline.learningProgress.lastUpdated?.getTime() || Date.now()),
            environmentFactors: {}
          }
        );
      }
    },
    
    addRhythmToHistory: (rhythm) =>
      set((state) => ({
        rhythmHistory: [...state.rhythmHistory, rhythm].slice(-100) // Keep last 100 entries
      })),
    
    updatePersonalBaseline: (baseline) => {
      set({ personalBaseline: baseline });
      baselineLearningSystem.updatePersonalBaseline(baseline);
    },
    
    setRhythmMonitoring: (monitoring) => {
      set({ isRhythmMonitoring: monitoring });
      
      if (monitoring) {
        get().startRhythmSession();
      } else {
        get().endRhythmSession();
      }
    },
    
    updateCodeContext: (context) => {
      set({ currentCodeContext: context });
    },
    
    addKeystrokeEvent: (event) => {
      rhythmDetectionEngine.addKeystroke(event);
    },
    
    analyzeRhythmPattern: async () => {
      try {
        const rhythm = rhythmDetectionEngine.analyzeRhythm();
        
        if (rhythm) {
          get().updateCurrentRhythm(rhythm);
          get().addRhythmToHistory(rhythm);
          
          // Check if we should update baseline
          const currentBaseline = baselineLearningSystem.getCurrentBaseline();
          if (currentBaseline) {
            get().updatePersonalBaseline(currentBaseline);
          }
        }
      } catch (error) {
        console.error('Error analyzing rhythm pattern:', error);
      }
    },
    
    detectCreativeBreakthrough: async () => {
      try {
        const { rhythmHistory } = get();
        const recentInsights = useDeveloperStore.getState().creativeInsights.slice(0, 5);
        
        const breakthroughModel = creativeInspirationEngine.detectCreativeBreakthrough(
          recentInsights,
          { rhythmHistory }
        );
        
        set({ creativeBreakthroughModel: breakthroughModel });
        
        // If breakthrough probability is high, trigger creative intervention
        if (breakthroughModel.prediction.breakthroughProbability > 70) {
          useDeveloperStore.getState().addNotification({
            id: `breakthrough-${Date.now()}`,
            type: 'info',
            title: 'Creative Breakthrough Opportunity',
            message: `High creative potential detected! Consider taking a ${breakthroughModel.prediction.recommendedIntervention} approach.`,
            timestamp: new Date()
          });
        }
      } catch (error) {
        console.error('Error detecting creative breakthrough:', error);
      }
    },
    
    generateContextualInsight: async () => {
      try {
        const { currentCodeContext } = get();
        
        if (currentCodeContext) {
          const insight = await creativeInspirationEngine.generateCreativeInsight(currentCodeContext);
          useDeveloperStore.getState().addCreativeInsight(insight);
        }
      } catch (error) {
        console.error('Error generating contextual insight:', error);
      }
    },
    
    startRhythmSession: () => {
      // Start rhythm monitoring
      set({ 
        isRhythmMonitoring: true,
        lastAnalysisTime: new Date()
      });
      
      // Set up periodic analysis
      const analysisInterval = setInterval(async () => {
        if (get().isRhythmMonitoring) {
          await get().analyzeRhythmPattern();
          
          // Check for creative breakthrough every 5 minutes
          if (Math.random() < 0.2) { // 20% chance every analysis
            await get().detectCreativeBreakthrough();
          }
        } else {
          clearInterval(analysisInterval);
        }
      }, 5000); // Analyze every 5 seconds
      
      // Set up creative insight generation
      const insightInterval = setInterval(async () => {
        if (get().isRhythmMonitoring && Math.random() < 0.1) { // 10% chance
          await get().generateContextualInsight();
        } else if (!get().isRhythmMonitoring) {
          clearInterval(insightInterval);
        }
      }, 30000); // Check every 30 seconds
    },
    
    endRhythmSession: () => {
      set({ isRhythmMonitoring: false });
    },
    
    // Data Management
    exportRhythmData: () => {
      const { rhythmHistory, personalBaseline, currentRhythm } = get();
      return {
        rhythmHistory,
        personalBaseline,
        currentRhythm,
        exportTime: new Date().toISOString(),
        version: '1.0'
      };
    },
    
    importRhythmData: (data) => {
      if (data.version === '1.0') {
        set({
          rhythmHistory: data.rhythmHistory || [],
          personalBaseline: data.personalBaseline || null,
          currentRhythm: data.currentRhythm || null
        });
      }
    },
    
    clearRhythmHistory: () => {
      set({ 
        rhythmHistory: [],
        currentRhythm: null,
        personalBaseline: null,
        creativeBreakthroughModel: null
      });
      
      // Reset engines
      rhythmDetectionEngine.reset();
      baselineLearningSystem.reset();
      creativeInspirationEngine.reset();
    },
    
    // Analytics
    getFlowTrends: () => {
      const { rhythmHistory } = get();
      
      if (rhythmHistory.length < 2) return [];
      
      return rhythmHistory.map((rhythm, index) => ({
        time: index,
        tempo: rhythm.tempo,
        consistency: rhythm.consistency,
        flowScore: rhythmDetectionEngine.predictFlowState(rhythm)
      }));
    },
    
    getProductivityCorrelations: () => {
      const baseline = baselineLearningSystem.getCurrentBaseline();
      
      if (!baseline) return [];
      
      return baseline.productivityCorrelations.map(corr => ({
        rhythm: corr.rhythmMetric,
        productivity: corr.productivityMetric,
        strength: corr.correlationStrength,
        confidence: corr.confidenceLevel
      }));
    },
    
    getPersonalInsights: () => {
      const { personalBaseline, rhythmHistory } = get();
      const insights: string[] = [];
      
      if (!personalBaseline || rhythmHistory.length < 10) {
        return ['Collect more data to generate personal insights'];
      }
      
      // Analyze patterns
      const avgTempo = rhythmHistory.reduce((sum, r) => sum + r.tempo, 0) / rhythmHistory.length;
      const avgConsistency = rhythmHistory.reduce((sum, r) => sum + r.consistency, 0) / rhythmHistory.length;
      
      if (avgTempo > personalBaseline.personalRhythm.averageTempo * 1.1) {
        insights.push('You\'re typing faster than your personal average - this might indicate high energy or urgency.');
      }
      
      if (avgConsistency > 80) {
        insights.push('Your typing rhythm is very consistent - this suggests good focus and flow state.');
      }
      
      if (rhythmHistory.slice(-5).every(r => r.errorRate < 5)) {
        insights.push('Your recent error rate is low - you\'re in a good coding flow!');
      }
      
      return insights.length > 0 ? insights : ['Your coding patterns look good! Keep up the productive work.'];
    }
  }))
);

// Selectors for optimized re-renders
export const useCurrentRhythm = () => useRhythmStore(state => state.currentRhythm);
export const useRhythmHistory = () => useRhythmStore(state => state.rhythmHistory);
export const usePersonalBaseline = () => useRhythmStore(state => state.personalBaseline);
export const useIsRhythmMonitoring = () => useRhythmStore(state => state.isRhythmMonitoring);
export const useCreativeBreakthroughModel = () => useRhythmStore(state => state.creativeBreakthroughModel);

// Integration hooks
export const useIntegratedFlowState = () => {
  const flowState = useDeveloperStore(state => state.developerState.flowState);
  const currentRhythm = useCurrentRhythm();
  
  return {
    flowState,
    rhythmMetrics: currentRhythm,
    isEnhanced: Boolean(currentRhythm)
  };
};

// Subscribe to rhythm changes for side effects
export const subscribeToRhythmChanges = (callback: (rhythm: RhythmMetrics | null) => void) =>
  useRhythmStore.subscribe(
    state => state.currentRhythm,
    callback
  );

// Auto-start rhythm monitoring when developer session starts
useDeveloperStore.subscribe(
  state => state.activeSession,
  (activeSession) => {
    const rhythmStore = useRhythmStore.getState();
    
    if (activeSession && !rhythmStore.isRhythmMonitoring) {
      rhythmStore.setRhythmMonitoring(true);
    } else if (!activeSession && rhythmStore.isRhythmMonitoring) {
      rhythmStore.setRhythmMonitoring(false);
    }
  }
);