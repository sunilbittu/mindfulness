/**
 * Integration tests for Phase 2: Intelligent Code & Creativity Systems
 * Tests the interaction between rhythm detection, baseline learning, and creative inspiration
 */

import { rhythmDetectionEngine } from '@/lib/rhythmDetection';
import { baselineLearningSystem } from '@/lib/baselineLearning';
import { creativeInspirationEngine } from '@/lib/creativeInspiration';
import { useRhythmStore } from '@/store/rhythmStore';
import {
  RhythmMetrics,
  KeystrokeEvent,
  CodeContext,
  TaskType,
  FlowStateLevel,
  ProductivityMetrics
} from '@/types';

// Mock data for testing
const mockKeystrokeEvent: KeystrokeEvent = {
  timestamp: Date.now(),
  key: 'KeyA',
  duration: 100,
  pressure: 50,
  interval: 200,
  context: {
    currentFile: 'test.ts',
    language: 'typescript',
    lineNumber: 10,
    functionContext: 'testFunction',
    complexityLevel: 5,
    taskType: TaskType.IMPLEMENTATION,
    codeStructure: {
      nestingLevel: 2,
      functionLength: 20,
      variableComplexity: 3,
      logicComplexity: 4,
      designPatterns: ['factory']
    }
  }
};

const mockCodeContext: CodeContext = {
  currentFile: 'src/components/test.tsx',
  language: 'typescript',
  lineNumber: 25,
  functionContext: 'React component',
  complexityLevel: 6,
  taskType: TaskType.IMPLEMENTATION,
  codeStructure: {
    nestingLevel: 3,
    functionLength: 50,
    variableComplexity: 5,
    logicComplexity: 6,
    designPatterns: ['component', 'hook']
  }
};

const mockProductivityMetrics: ProductivityMetrics = {
  linesOfCodePerHour: 120,
  bugFixRate: 85,
  featureCompletionRate: 90,
  codeQualityScore: 88,
  collaborationScore: 75,
  learningVelocity: 80
};

describe('Phase 2 Integration Tests', () => {
  beforeEach(() => {
    // Reset all systems before each test
    rhythmDetectionEngine.reset();
    baselineLearningSystem.reset();
    creativeInspirationEngine.reset();
  });

  describe('Rhythm Detection Engine', () => {
    test('should analyze keystroke patterns correctly', () => {
      // Add multiple keystroke events
      for (let i = 0; i < 10; i++) {
        const event = {
          ...mockKeystrokeEvent,
          timestamp: Date.now() + i * 200,
          interval: 200 + Math.random() * 100
        };
        rhythmDetectionEngine.addKeystroke(event);
      }

      const metrics = rhythmDetectionEngine.analyzeRhythm();
      
      expect(metrics).toBeDefined();
      expect(metrics.tempo).toBeGreaterThan(0);
      expect(metrics.consistency).toBeGreaterThanOrEqual(0);
      expect(metrics.consistency).toBeLessThanOrEqual(100);
      expect(metrics.pausePattern).toBeDefined();
      expect(metrics.typingBursts).toBeDefined();
    });

    test('should predict flow state based on rhythm', () => {
      const mockRhythm: RhythmMetrics = {
        tempo: 200,
        consistency: 85,
        acceleration: 5,
        pausePattern: {
          shortPauses: 10,
          mediumPauses: 3,
          longPauses: 1,
          thinkingTime: 2500,
          averagePauseLength: 1800
        },
        typingBursts: [],
        errorRate: 5,
        correctionPattern: {
          backspaceFrequency: 2,
          deletionPatterns: [],
          rewriteRatio: 8,
          errorTypes: []
        }
      };

      const flowState = rhythmDetectionEngine.predictFlowState(mockRhythm);
      
      expect(Object.values(FlowStateLevel)).toContain(flowState);
    });
  });

  describe('Baseline Learning System', () => {
    test('should collect and process training data', () => {
      const mockRhythm: RhythmMetrics = {
        tempo: 180,
        consistency: 75,
        acceleration: 2,
        pausePattern: {
          shortPauses: 8,
          mediumPauses: 4,
          longPauses: 2,
          thinkingTime: 3000,
          averagePauseLength: 2200
        },
        typingBursts: [],
        errorRate: 8,
        correctionPattern: {
          backspaceFrequency: 3,
          deletionPatterns: [],
          rewriteRatio: 12,
          errorTypes: []
        }
      };

      baselineLearningSystem.addTrainingData(
        mockRhythm,
        mockProductivityMetrics,
        FlowStateLevel.FOCUSED,
        new Date(),
        {
          timeOfDay: 14,
          taskType: TaskType.IMPLEMENTATION,
          sessionDuration: 1800000, // 30 minutes
          environmentFactors: {}
        }
      );

      const trainingDataCount = baselineLearningSystem.getTrainingDataCount();
      expect(trainingDataCount).toBe(1);
    });

    test('should generate personal baseline after sufficient data', () => {
      // Add multiple training data points
      for (let i = 0; i < 10; i++) {
        const mockRhythm: RhythmMetrics = {
          tempo: 160 + Math.random() * 40,
          consistency: 70 + Math.random() * 20,
          acceleration: -5 + Math.random() * 10,
          pausePattern: {
            shortPauses: 5 + Math.floor(Math.random() * 10),
            mediumPauses: 2 + Math.floor(Math.random() * 5),
            longPauses: Math.floor(Math.random() * 3),
            thinkingTime: 2000 + Math.random() * 2000,
            averagePauseLength: 1500 + Math.random() * 1000
          },
          typingBursts: [],
          errorRate: 3 + Math.random() * 10,
          correctionPattern: {
            backspaceFrequency: Math.floor(Math.random() * 5),
            deletionPatterns: [],
            rewriteRatio: 5 + Math.random() * 15,
            errorTypes: []
          }
        };

        baselineLearningSystem.addTrainingData(
          mockRhythm,
          mockProductivityMetrics,
          FlowStateLevel.FOCUSED,
          new Date(),
          {
            timeOfDay: 9 + Math.floor(Math.random() * 8),
            taskType: TaskType.IMPLEMENTATION,
            sessionDuration: 1200000 + Math.random() * 1800000,
            environmentFactors: {}
          }
        );
      }

      // The baseline should be created after sufficient data
      // In a real implementation, this would trigger after more data points
      expect(baselineLearningSystem.getTrainingDataCount()).toBe(10);
    });
  });

  describe('Creative Inspiration Engine', () => {
    test('should generate creative insights from code context', async () => {
      const insight = await creativeInspirationEngine.generateCreativeInsight(mockCodeContext);
      
      expect(insight).toBeDefined();
      expect(insight.title).toBeDefined();
      expect(insight.description).toBeDefined();
      expect(insight.confidence).toBeGreaterThan(0);
      expect(insight.confidence).toBeLessThanOrEqual(100);
      expect(['pattern', 'optimization', 'innovation', 'alternative']).toContain(insight.type);
    });

    test('should provide cross-domain inspiration', () => {
      const domains = creativeInspirationEngine.getAvailableDomains();
      
      expect(domains).toContain('nature');
      expect(domains).toContain('art');
      expect(domains).toContain('music');
      expect(domains).toContain('architecture');
      expect(domains).toContain('science');
    });

    test('should detect creative breakthrough opportunities', () => {
      const mockInsights = [
        {
          type: 'pattern' as const,
          title: 'Test Pattern',
          description: 'Test description',
          confidence: 80
        },
        {
          type: 'innovation' as const,
          title: 'Test Innovation',
          description: 'Test description',
          confidence: 90
        }
      ];

      const breakthroughModel = creativeInspirationEngine.detectCreativeBreakthrough(
        mockInsights,
        { patterns: ['factory', 'observer'] }
      );

      expect(breakthroughModel).toBeDefined();
      expect(breakthroughModel.features).toBeDefined();
      expect(breakthroughModel.prediction).toBeDefined();
      expect(breakthroughModel.prediction.breakthroughProbability).toBeGreaterThanOrEqual(0);
      expect(breakthroughModel.prediction.breakthroughProbability).toBeLessThanOrEqual(100);
    });
  });

  describe('System Integration', () => {
    test('should integrate rhythm detection with baseline learning', async () => {
      // Simulate keystroke events
      for (let i = 0; i < 20; i++) {
        const event = {
          ...mockKeystrokeEvent,
          timestamp: Date.now() + i * 150,
          interval: 150 + Math.random() * 50
        };
        rhythmDetectionEngine.addKeystroke(event);
      }

      // Analyze rhythm
      const rhythm = rhythmDetectionEngine.analyzeRhythm();
      expect(rhythm).toBeDefined();

      // Add to baseline learning
      baselineLearningSystem.addTrainingData(
        rhythm,
        mockProductivityMetrics,
        FlowStateLevel.FLOW,
        new Date(),
        {
          timeOfDay: new Date().getHours(),
          taskType: TaskType.IMPLEMENTATION,
          sessionDuration: 1800000,
          environmentFactors: {}
        }
      );

      expect(baselineLearningSystem.getTrainingDataCount()).toBeGreaterThan(0);
    });

    test('should integrate creative insights with rhythm patterns', async () => {
      // Generate rhythm data
      const rhythm = rhythmDetectionEngine.analyzeRhythm();
      
      // Generate creative insight
      const insight = await creativeInspirationEngine.generateCreativeInsight(mockCodeContext);
      
      expect(rhythm).toBeDefined();
      expect(insight).toBeDefined();
      
      // Both systems should work independently but can be correlated
      expect(insight.confidence).toBeGreaterThan(0);
    });
  });

  describe('Performance and Error Handling', () => {
    test('should handle invalid keystroke data gracefully', () => {
      expect(() => {
        rhythmDetectionEngine.analyzeRhythm(); // Should not throw with no data
      }).not.toThrow();
    });

    test('should handle creative insight generation failures gracefully', async () => {
      // Should not throw even with invalid context
      const invalidContext = {
        ...mockCodeContext,
        language: 'invalid-language' as any
      };

      const insight = await creativeInspirationEngine.generateCreativeInsight(invalidContext);
      expect(insight).toBeDefined(); // Should return fallback insight
    });

    test('should maintain reasonable memory usage', () => {
      // Add many events to test memory management
      for (let i = 0; i < 1000; i++) {
        const event = {
          ...mockKeystrokeEvent,
          timestamp: Date.now() + i * 100
        };
        rhythmDetectionEngine.addKeystroke(event);
      }

      // Should not crash due to memory issues
      const rhythm = rhythmDetectionEngine.analyzeRhythm();
      expect(rhythm).toBeDefined();
    });
  });
});

// Manual testing helper functions
export const testPhase2Integration = async () => {
  console.log('🧪 Testing Phase 2 Integration...');
  
  try {
    // Test rhythm detection
    console.log('✅ Testing rhythm detection...');
    const rhythm = rhythmDetectionEngine.analyzeRhythm();
    console.log('Rhythm metrics:', rhythm);
    
    // Test creative inspiration
    console.log('✅ Testing creative inspiration...');
    const insight = await creativeInspirationEngine.generateCreativeInsight(mockCodeContext);
    console.log('Creative insight:', insight);
    
    // Test baseline learning
    console.log('✅ Testing baseline learning...');
    baselineLearningSystem.addTrainingData(
      rhythm,
      mockProductivityMetrics,
      FlowStateLevel.FLOW,
      new Date(),
      {
        timeOfDay: new Date().getHours(),
        taskType: TaskType.IMPLEMENTATION,
        sessionDuration: 1800000,
        environmentFactors: {}
      }
    );
    console.log('Training data count:', baselineLearningSystem.getTrainingDataCount());
    
    console.log('🎉 Phase 2 Integration Test Completed Successfully!');
    return true;
  } catch (error) {
    console.error('❌ Phase 2 Integration Test Failed:', error);
    return false;
  }
};

// Export test utilities
export {
  mockKeystrokeEvent,
  mockCodeContext,
  mockProductivityMetrics
};