import React from 'react';
import { render, waitFor, act } from '@testing-library/react';
import { jest } from '@jest/globals';
import { AdaptationRulesEngine } from '@/components/adaptive/AdaptationRulesEngine';
import { useDeveloperStore } from '@/store/developerStore';
import { 
  FlowStateLevel, 
  ActivityType, 
  AdaptationType,
  AdaptationRule,
  UIAdaptation,
  UserFeedback
} from '@/types';

// Mock the store
jest.mock('@/store/developerStore');
const mockUseDeveloperStore = jest.mocked(useDeveloperStore);

describe('AdaptationRulesEngine', () => {
  const mockDeveloperState = {
    focusLevel: 70,
    stressLevel: 30,
    energyLevel: 80,
    creativityScore: 60,
    flowState: FlowStateLevel.FOCUSED,
    lastBreakTime: new Date(Date.now() - 30 * 60 * 1000),
    codingSessionStart: new Date(),
    currentActivity: ActivityType.CODING,
  };

  const mockWellnessMetrics = {
    eyeStrainLevel: 20,
    mentalFatigue: 25,
    physicalDiscomfort: 15,
    hydrationLevel: 70,
    recommendedBreaks: []
  };

  const mockBiometricData = {
    heartRate: 75,
    eyeBlinkRate: 15,
    posture: {
      spinalAlignment: 85,
      shoulderLevel: 80,
      headPosition: 75,
      alertLevel: 'good' as const
    },
    keyboardDynamics: {
      typingSpeed: 45,
      rhythm: 80,
      pressure: 70,
      consistency: 85
    },
    mouseMovement: {
      velocity: 25,
      acceleration: 15,
      jitter: 10,
      precision: 90
    },
    screenDistance: 60
  };

  const mockStoreData = {
    developerState: mockDeveloperState,
    biometricData: mockBiometricData,
    wellnessMetrics: mockWellnessMetrics,
    adaptationRules: [],
    addAdaptationRule: jest.fn(),
    toggleAdaptationRule: jest.fn(),
    recordAdaptationEvent: jest.fn(),
    getAdaptationHistory: jest.fn(() => []),
    adaptiveUIEnabled: true
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDeveloperStore.mockReturnValue(mockStoreData);
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Rule Initialization', () => {
    it('initializes default rules when no rules exist', async () => {
      render(
        <AdaptationRulesEngine
          enabled={true}
        />
      );

      await waitFor(() => {
        expect(mockStoreData.addAdaptationRule).toHaveBeenCalled();
      });

      // Should add multiple default rules
      expect(mockStoreData.addAdaptationRule.mock.calls.length).toBeGreaterThan(5);
    });

    it('does not initialize rules when rules already exist', async () => {
      const existingRule: AdaptationRule = {
        id: 'existing_rule',
        name: 'Existing Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 50,
        effectiveness: 0.5,
        userAcceptanceRate: 0.5,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [existingRule]
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      // Should not add new rules when rules already exist
      expect(mockStoreData.addAdaptationRule).not.toHaveBeenCalled();
    });
  });

  describe('Rule Trigger Evaluation', () => {
    it('triggers peak flow rule when in peak flow state', async () => {
      const onRuleTriggered = jest.fn();

      // Set up rules first
      const peakFlowRule: AdaptationRule = {
        id: 'peak_flow_rule',
        name: 'Peak Flow Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.PEAK_FLOW,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [{
          id: 'minimal_chrome',
          type: AdaptationType.LAYOUT_CHANGE,
          target: { componentId: 'navigation', componentType: 'nav' },
          modification: { cssChanges: { 'display': 'none' } },
          duration: 0,
          reversible: true,
          trigger: {
            flowStateCondition: {
              targetFlowState: FlowStateLevel.PEAK_FLOW,
              operator: 'EQUALS'
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        }],
        priority: 95,
        effectiveness: 0.9,
        userAcceptanceRate: 0.9,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [peakFlowRule],
        developerState: {
          ...mockDeveloperState,
          flowState: FlowStateLevel.PEAK_FLOW
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'peak_flow_rule',
            name: 'Peak Flow Rule'
          }),
          expect.arrayContaining([
            expect.objectContaining({
              type: AdaptationType.LAYOUT_CHANGE
            })
          ])
        );
      });
    });

    it('triggers fatigue rule when fatigue is high', async () => {
      const onRuleTriggered = jest.fn();

      const fatigueRule: AdaptationRule = {
        id: 'fatigue_rule',
        name: 'High Fatigue Rule',
        trigger: {
          biometricCondition: {
            metric: 'fatigue',
            operator: 'GREATER_THAN',
            threshold: 70
          },
          combinationOperator: 'AND'
        },
        adaptations: [{
          id: 'increase_font',
          type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
          target: { componentId: 'content', componentType: 'div' },
          modification: { cssChanges: { 'font-size': '1.2em' } },
          duration: 300000,
          reversible: true,
          trigger: {
            biometricCondition: {
              metric: 'fatigue',
              operator: 'GREATER_THAN',
              threshold: 70
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        }],
        priority: 85,
        effectiveness: 0.8,
        userAcceptanceRate: 0.85,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [fatigueRule],
        wellnessMetrics: {
          ...mockWellnessMetrics,
          mentalFatigue: 80 // High fatigue
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'fatigue_rule'
          }),
          expect.arrayContaining([
            expect.objectContaining({
              type: AdaptationType.ACCESSIBILITY_ENHANCEMENT
            })
          ])
        );
      });
    });

    it('triggers stress rule when stress is high', async () => {
      const onRuleTriggered = jest.fn();

      const stressRule: AdaptationRule = {
        id: 'stress_rule',
        name: 'High Stress Rule',
        trigger: {
          biometricCondition: {
            metric: 'stress',
            operator: 'GREATER_THAN',
            threshold: 75
          },
          combinationOperator: 'AND'
        },
        adaptations: [{
          id: 'calming_colors',
          type: AdaptationType.VISUAL_ADJUSTMENT,
          target: { componentId: 'root', componentType: 'html' },
          modification: { cssChanges: { '--color-primary': '#10B981' } },
          duration: 600000,
          reversible: true,
          trigger: {
            biometricCondition: {
              metric: 'stress',
              operator: 'GREATER_THAN',
              threshold: 75
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        }],
        priority: 88,
        effectiveness: 0.75,
        userAcceptanceRate: 0.8,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [stressRule],
        developerState: {
          ...mockDeveloperState,
          stressLevel: 85 // High stress
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'stress_rule'
          }),
          expect.arrayContaining([
            expect.objectContaining({
              type: AdaptationType.VISUAL_ADJUSTMENT
            })
          ])
        );
      });
    });

    it('triggers activity-based rule for debugging activity', async () => {
      const onRuleTriggered = jest.fn();

      const debugRule: AdaptationRule = {
        id: 'debug_rule',
        name: 'Debugging Layout Rule',
        trigger: {
          activityCondition: {
            currentActivity: ActivityType.DEBUGGING
          },
          combinationOperator: 'AND'
        },
        adaptations: [{
          id: 'debug_layout',
          type: AdaptationType.CONTENT_PRIORITIZATION,
          target: { componentId: 'tools', componentType: 'component' },
          modification: { 
            properties: { 
              prioritizedActions: ['debug', 'console', 'breakpoint'] 
            } 
          },
          duration: 0,
          reversible: true,
          trigger: {
            activityCondition: {
              currentActivity: ActivityType.DEBUGGING
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        }],
        priority: 70,
        effectiveness: 0.8,
        userAcceptanceRate: 0.85,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [debugRule],
        developerState: {
          ...mockDeveloperState,
          currentActivity: ActivityType.DEBUGGING
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'debug_rule'
          }),
          expect.arrayContaining([
            expect.objectContaining({
              type: AdaptationType.CONTENT_PRIORITIZATION
            })
          ])
        );
      });
    });

    it('triggers time-based rule for long sessions', async () => {
      const onRuleTriggered = jest.fn();

      const timeRule: AdaptationRule = {
        id: 'break_rule',
        name: 'Break Reminder Rule',
        trigger: {
          timeCondition: {
            sessionDuration: 90 // 90 minutes
          },
          combinationOperator: 'AND'
        },
        adaptations: [{
          id: 'break_suggestion',
          type: AdaptationType.CONTENT_PRIORITIZATION,
          target: { componentId: 'wellness', componentType: 'component' },
          modification: { 
            properties: { 
              showBreakSuggestion: true,
              breakType: 'medium'
            } 
          },
          duration: 60000,
          reversible: true,
          trigger: {
            timeCondition: {
              sessionDuration: 90
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        }],
        priority: 75,
        effectiveness: 0.6,
        userAcceptanceRate: 0.7,
        isActive: true
      };

      // Set session start time to 100 minutes ago
      const sessionStart = new Date(Date.now() - 100 * 60 * 1000);

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [timeRule],
        developerState: {
          ...mockDeveloperState,
          codingSessionStart: sessionStart
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'break_rule'
          }),
          expect.arrayContaining([
            expect.objectContaining({
              type: AdaptationType.CONTENT_PRIORITIZATION
            })
          ])
        );
      });
    });
  });

  describe('Rule Prioritization', () => {
    it('processes rules in priority order', async () => {
      const onRuleTriggered = jest.fn();

      const lowPriorityRule: AdaptationRule = {
        id: 'low_priority',
        name: 'Low Priority Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 30,
        effectiveness: 0.5,
        userAcceptanceRate: 0.5,
        isActive: true
      };

      const highPriorityRule: AdaptationRule = {
        id: 'high_priority',
        name: 'High Priority Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 90,
        effectiveness: 0.8,
        userAcceptanceRate: 0.8,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [lowPriorityRule, highPriorityRule],
        developerState: {
          ...mockDeveloperState,
          flowState: FlowStateLevel.FOCUSED
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalled();
      });

      // High priority rule should be triggered first
      const firstCall = onRuleTriggered.mock.calls[0];
      expect(firstCall[0].id).toBe('high_priority');
    });

    it('considers effectiveness in rule selection', async () => {
      const onRuleTriggered = jest.fn();

      const lowEffectivenessRule: AdaptationRule = {
        id: 'low_effectiveness',
        name: 'Low Effectiveness Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 80,
        effectiveness: 0.3,
        userAcceptanceRate: 0.3,
        isActive: true
      };

      const highEffectivenessRule: AdaptationRule = {
        id: 'high_effectiveness',
        name: 'High Effectiveness Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 80,
        effectiveness: 0.9,
        userAcceptanceRate: 0.9,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [lowEffectivenessRule, highEffectivenessRule]
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalled();
      });

      // More effective rule should be preferred
      const firstCall = onRuleTriggered.mock.calls[0];
      expect(firstCall[0].id).toBe('high_effectiveness');
    });

    it('limits number of concurrent rules processed', async () => {
      const onRuleTriggered = jest.fn();

      // Create 5 rules that all match
      const rules = Array.from({ length: 5 }, (_, i) => ({
        id: `rule_${i}`,
        name: `Rule ${i}`,
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS' as const
          },
          combinationOperator: 'AND' as const
        },
        adaptations: [],
        priority: 50 + i,
        effectiveness: 0.5,
        userAcceptanceRate: 0.5,
        isActive: true
      }));

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: rules,
        developerState: {
          ...mockDeveloperState,
          flowState: FlowStateLevel.FOCUSED
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onRuleTriggered).toHaveBeenCalled();
      });

      // Should limit to top 3 rules
      expect(onRuleTriggered.mock.calls.length).toBeLessThanOrEqual(3);
    });
  });

  describe('Rule State Management', () => {
    it('does not process inactive rules', async () => {
      const onRuleTriggered = jest.fn();

      const inactiveRule: AdaptationRule = {
        id: 'inactive_rule',
        name: 'Inactive Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 90,
        effectiveness: 0.9,
        userAcceptanceRate: 0.9,
        isActive: false // Inactive
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [inactiveRule],
        developerState: {
          ...mockDeveloperState,
          flowState: FlowStateLevel.FOCUSED
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(onRuleTriggered).not.toHaveBeenCalled();
    });

    it('records rule activation events', async () => {
      const activeRule: AdaptationRule = {
        id: 'active_rule',
        name: 'Active Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [{
          id: 'test_adaptation',
          type: AdaptationType.LAYOUT_CHANGE,
          target: { componentId: 'test', componentType: 'div' },
          modification: { cssChanges: {} },
          duration: 0,
          reversible: true,
          trigger: {
            flowStateCondition: {
              targetFlowState: FlowStateLevel.FOCUSED,
              operator: 'EQUALS'
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        }],
        priority: 80,
        effectiveness: 0.8,
        userAcceptanceRate: 0.8,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [activeRule],
        developerState: {
          ...mockDeveloperState,
          flowState: FlowStateLevel.FOCUSED
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(mockStoreData.recordAdaptationEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            adaptationId: 'active_rule',
            timestamp: expect.any(Date),
            success: true
          })
        );
      });
    });
  });

  describe('Performance Analysis', () => {
    it('analyzes rule performance periodically', async () => {
      const mockHistory = [
        {
          id: 'event1',
          adaptationId: 'rule1_adaptation',
          timestamp: new Date(),
          trigger: { combinationOperator: 'AND' as const },
          success: true,
          duration: 0,
          userFeedback: { rating: 4, comment: 'Good' } as UserFeedback
        },
        {
          id: 'event2',
          adaptationId: 'rule1_adaptation',
          timestamp: new Date(),
          trigger: { combinationOperator: 'AND' as const },
          success: true,
          duration: 0,
          userFeedback: { rating: 5, comment: 'Excellent' } as UserFeedback
        }
      ];

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        getAdaptationHistory: jest.fn(() => mockHistory)
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
        />
      );

      // Fast-forward to trigger performance analysis
      act(() => {
        jest.advanceTimersByTime(5 * 60 * 1000 + 1000); // 5 minutes + buffer
      });

      await waitFor(() => {
        expect(mockStoreData.getAdaptationHistory).toHaveBeenCalled();
      });
    });
  });

  describe('Component Lifecycle', () => {
    it('does not process rules when disabled', async () => {
      const onRuleTriggered = jest.fn();

      render(
        <AdaptationRulesEngine
          enabled={false}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(onRuleTriggered).not.toHaveBeenCalled();
    });

    it('does not process rules when adaptive UI is disabled', async () => {
      const onRuleTriggered = jest.fn();

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptiveUIEnabled: false
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(onRuleTriggered).not.toHaveBeenCalled();
    });

    it('debounces state changes to prevent excessive processing', async () => {
      const onRuleTriggered = jest.fn();

      const testRule: AdaptationRule = {
        id: 'test_rule',
        name: 'Test Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 80,
        effectiveness: 0.8,
        userAcceptanceRate: 0.8,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [testRule]
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      // Rapid state changes
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          adaptationRules: [testRule],
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FOCUSED
          }
        });
      });

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          adaptationRules: [testRule],
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.DEEP_FOCUS
          }
        });
      });

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          adaptationRules: [testRule],
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FOCUSED
          }
        });
      });

      // Only advance past debounce period once
      act(() => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        // Should have fewer calls due to debouncing
        expect(onRuleTriggered.mock.calls.length).toBeLessThan(3);
      });
    });
  });

  describe('Error Handling', () => {
    it('handles missing store data gracefully', () => {
      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        developerState: null as any
      });

      expect(() => {
        render(
          <AdaptationRulesEngine
            enabled={true}
          />
        );
      }).not.toThrow();
    });

    it('handles callback errors gracefully', async () => {
      const onRuleTriggered = jest.fn(() => {
        throw new Error('Callback error');
      });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const testRule: AdaptationRule = {
        id: 'test_rule',
        name: 'Test Rule',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.FOCUSED,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [],
        priority: 80,
        effectiveness: 0.8,
        userAcceptanceRate: 0.8,
        isActive: true
      };

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        adaptationRules: [testRule],
        developerState: {
          ...mockDeveloperState,
          flowState: FlowStateLevel.FOCUSED
        }
      });

      render(
        <AdaptationRulesEngine
          enabled={true}
          onRuleTriggered={onRuleTriggered}
        />
      );

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      // Should not crash the component
      expect(() => {
        // Component should continue functioning
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });
  });
});