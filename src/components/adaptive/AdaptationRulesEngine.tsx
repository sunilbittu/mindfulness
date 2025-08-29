'use client';

import React, { useEffect, useCallback, useState } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import {
  AdaptationRule,
  StateTrigger,
  UIAdaptation,
  AdaptationType,
  FlowStateLevel,
  ActivityType,
  PostureAlert,
  AdaptationEvent,
  UserFeedback,
  DeveloperContext
} from '@/types';

interface AdaptationRulesEngineProps {
  enabled?: boolean;
  onRuleTriggered?: (rule: AdaptationRule, adaptations: UIAdaptation[]) => void;
  onRuleUpdated?: (rule: AdaptationRule) => void;
}

export function AdaptationRulesEngine({ 
  enabled = true, 
  onRuleTriggered,
  onRuleUpdated 
}: AdaptationRulesEngineProps) {
  const {
    developerState,
    biometricData,
    wellnessMetrics,
    adaptationRules,
    addAdaptationRule,
    toggleAdaptationRule,
    recordAdaptationEvent,
    getAdaptationHistory,
    adaptiveUIEnabled
  } = useDeveloperStore();

  const [ruleEffectiveness, setRuleEffectiveness] = useState<Map<string, number>>(new Map());

  /**
   * Default adaptation rules
   */
  const getDefaultRules = useCallback((): AdaptationRule[] => {
    return [
      // Flow State Rules
      {
        id: 'flow_minimal_chrome',
        name: 'Minimal Chrome for Peak Flow',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.PEAK_FLOW,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'hide_navigation',
            type: AdaptationType.LAYOUT_CHANGE,
            target: { componentId: 'navigation-tabs', componentType: 'nav' },
            modification: {
              layoutChanges: { visibility: 'hidden' },
              cssChanges: { 'display': 'none' }
            },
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
          }
        ],
        priority: 95,
        effectiveness: 0.85,
        userAcceptanceRate: 0.9,
        isActive: true
      },
      {
        id: 'flow_focus_mode',
        name: 'Focus Mode for Deep Focus',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.DEEP_FOCUS,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'reduce_notifications',
            type: AdaptationType.INTERACTION_MODIFICATION,
            target: { componentId: 'notification-center', componentType: 'div' },
            modification: {
              properties: { enabled: false },
              cssChanges: { 'pointer-events': 'none', 'opacity': '0.3' }
            },
            duration: 0,
            reversible: true,
            trigger: {
              flowStateCondition: {
                targetFlowState: FlowStateLevel.DEEP_FOCUS,
                operator: 'EQUALS'
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          }
        ],
        priority: 90,
        effectiveness: 0.8,
        userAcceptanceRate: 0.85,
        isActive: true
      },
      
      // Biometric Rules
      {
        id: 'fatigue_compensation',
        name: 'High Fatigue Compensation',
        trigger: {
          biometricCondition: {
            metric: 'fatigue',
            operator: 'GREATER_THAN',
            threshold: 75
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'increase_font_size',
            type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
            target: { componentId: 'main-content', componentType: 'div' },
            modification: {
              cssChanges: {
                'font-size': '1.25em',
                'line-height': '1.8',
                'letter-spacing': '0.02em'
              }
            },
            duration: 300000, // 5 minutes
            reversible: true,
            trigger: {
              biometricCondition: {
                metric: 'fatigue',
                operator: 'GREATER_THAN',
                threshold: 75
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          },
          {
            id: 'enhance_contrast',
            type: AdaptationType.VISUAL_ADJUSTMENT,
            target: { componentId: 'root', componentType: 'html' },
            modification: {
              cssChanges: {
                'filter': 'contrast(1.5) brightness(1.1)',
                '--high-contrast': 'true'
              }
            },
            duration: 300000,
            reversible: true,
            trigger: {
              biometricCondition: {
                metric: 'fatigue',
                operator: 'GREATER_THAN',
                threshold: 75
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          }
        ],
        priority: 85,
        effectiveness: 0.75,
        userAcceptanceRate: 0.8,
        isActive: true
      },
      {
        id: 'posture_alert',
        name: 'Posture Warning Alert',
        trigger: {
          biometricCondition: {
            metric: 'posture',
            operator: 'LESS_THAN',
            threshold: 60 // Poor posture threshold
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'show_posture_reminder',
            type: AdaptationType.CONTENT_PRIORITIZATION,
            target: { componentId: 'wellness-dashboard', componentType: 'component' },
            modification: {
              properties: {
                showPostureAlert: true,
                alertMessage: 'Please check your posture'
              },
              layoutChanges: { priority: 100, visibility: 'visible' }
            },
            duration: 30000, // 30 seconds
            reversible: true,
            trigger: {
              biometricCondition: {
                metric: 'posture',
                operator: 'LESS_THAN',
                threshold: 60
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          }
        ],
        priority: 80,
        effectiveness: 0.7,
        userAcceptanceRate: 0.75,
        isActive: true
      },
      
      // Activity-based Rules
      {
        id: 'debugging_layout',
        name: 'Debugging-Optimized Layout',
        trigger: {
          activityCondition: {
            currentActivity: ActivityType.DEBUGGING
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'prioritize_debug_tools',
            type: AdaptationType.CONTENT_PRIORITIZATION,
            target: { componentId: 'quick-actions', componentType: 'component' },
            modification: {
              properties: {
                prioritizedActions: ['debug', 'console', 'breakpoint'],
                layout: 'debugging'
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
          }
        ],
        priority: 70,
        effectiveness: 0.8,
        userAcceptanceRate: 0.85,
        isActive: true
      },
      
      // Time-based Rules
      {
        id: 'break_reminder',
        name: 'Break Reminder for Long Sessions',
        trigger: {
          timeCondition: {
            sessionDuration: 90 // 90 minutes
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'suggest_break',
            type: AdaptationType.CONTENT_PRIORITIZATION,
            target: { componentId: 'wellness-dashboard', componentType: 'component' },
            modification: {
              properties: {
                showBreakSuggestion: true,
                breakType: 'medium',
                urgency: 'medium'
              },
              layoutChanges: { priority: 90, visibility: 'visible' }
            },
            duration: 60000, // 1 minute
            reversible: true,
            trigger: {
              timeCondition: {
                sessionDuration: 90
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          }
        ],
        priority: 75,
        effectiveness: 0.6,
        userAcceptanceRate: 0.7,
        isActive: true
      },
      
      // Stress-based Rules
      {
        id: 'stress_mitigation',
        name: 'High Stress Mitigation',
        trigger: {
          biometricCondition: {
            metric: 'stress',
            operator: 'GREATER_THAN',
            threshold: 80
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'calming_colors',
            type: AdaptationType.VISUAL_ADJUSTMENT,
            target: { componentId: 'root', componentType: 'html' },
            modification: {
              cssChanges: {
                '--color-primary': '#10B981',
                '--color-secondary': '#34D399',
                '--color-background': '#F0FDF4',
                '--stress-mitigation': 'active'
              }
            },
            duration: 600000, // 10 minutes
            reversible: true,
            trigger: {
              biometricCondition: {
                metric: 'stress',
                operator: 'GREATER_THAN',
                threshold: 80
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          },
          {
            id: 'breathing_guide_activation',
            type: AdaptationType.CONTENT_PRIORITIZATION,
            target: { componentId: 'ambient-interface', componentType: 'component' },
            modification: {
              properties: {
                showBreathingGuide: true,
                breathingStyle: 'prominent',
                position: 'center'
              }
            },
            duration: 300000, // 5 minutes
            reversible: true,
            trigger: {
              biometricCondition: {
                metric: 'stress',
                operator: 'GREATER_THAN',
                threshold: 80
              },
              combinationOperator: 'AND'
            },
            timestamp: new Date()
          }
        ],
        priority: 88,
        effectiveness: 0.75,
        userAcceptanceRate: 0.8,
        isActive: true
      }
    ];
  }, []);

  /**
   * Evaluates if a trigger condition is met
   */
  const evaluateTrigger = useCallback((trigger: StateTrigger): boolean => {
    let flowStateMatch = true;
    let biometricMatch = true;
    let timeMatch = true;
    let activityMatch = true;

    // Evaluate flow state condition
    if (trigger.flowStateCondition) {
      const { targetFlowState, operator } = trigger.flowStateCondition;
      const currentFlowLevel = Object.values(FlowStateLevel).indexOf(developerState.flowState);
      const targetFlowLevel = Object.values(FlowStateLevel).indexOf(targetFlowState);
      
      switch (operator) {
        case 'EQUALS':
          flowStateMatch = developerState.flowState === targetFlowState;
          break;
        case 'GREATER_THAN':
          flowStateMatch = currentFlowLevel > targetFlowLevel;
          break;
        case 'LESS_THAN':
          flowStateMatch = currentFlowLevel < targetFlowLevel;
          break;
        case 'NOT_EQUALS':
          flowStateMatch = developerState.flowState !== targetFlowState;
          break;
      }
    }

    // Evaluate biometric condition
    if (trigger.biometricCondition) {
      const { metric, operator, threshold } = trigger.biometricCondition;
      let value = 0;
      
      switch (metric) {
        case 'fatigue':
          value = wellnessMetrics.mentalFatigue;
          break;
        case 'stress':
          value = developerState.stressLevel;
          break;
        case 'posture':
          value = biometricData?.posture?.spinalAlignment || 100;
          break;
        case 'eyeStrain':
          value = wellnessMetrics.eyeStrainLevel;
          break;
      }

      switch (operator) {
        case 'GREATER_THAN':
          biometricMatch = value > threshold;
          break;
        case 'LESS_THAN':
          biometricMatch = value < threshold;
          break;
        case 'EQUALS':
          biometricMatch = Math.abs(value - threshold) < 5;
          break;
      }
    }

    // Evaluate time condition
    if (trigger.timeCondition) {
      const { timeOfDay, sessionDuration, dayOfWeek } = trigger.timeCondition;
      const now = new Date();
      
      if (timeOfDay) {
        const [start, end] = timeOfDay;
        const currentTime = now.toTimeString().substring(0, 5);
        timeMatch = currentTime >= start && currentTime <= end;
      }
      
      if (sessionDuration) {
        const sessionTime = Math.floor((now.getTime() - developerState.codingSessionStart.getTime()) / (1000 * 60));
        timeMatch = timeMatch && sessionTime >= sessionDuration;
      }
      
      if (dayOfWeek) {
        timeMatch = timeMatch && dayOfWeek.includes(now.getDay());
      }
    }

    // Evaluate activity condition
    if (trigger.activityCondition) {
      activityMatch = developerState.currentActivity === trigger.activityCondition.currentActivity;
    }

    // Combine conditions
    if (trigger.combinationOperator === 'AND') {
      return flowStateMatch && biometricMatch && timeMatch && activityMatch;
    } else {
      return flowStateMatch || biometricMatch || timeMatch || activityMatch;
    }
  }, [developerState, wellnessMetrics, biometricData]);

  /**
   * Updates rule effectiveness based on user feedback
   */
  const updateRuleEffectiveness = useCallback((ruleId: string, feedback: UserFeedback) => {
    const currentEffectiveness = ruleEffectiveness.get(ruleId) || 0.5;
    const feedbackScore = feedback.rating / 5;
    const newEffectiveness = (currentEffectiveness * 0.8) + (feedbackScore * 0.2);
    
    setRuleEffectiveness(prev => new Map(prev).set(ruleId, newEffectiveness));
    
    // Update rule in store
    const rule = adaptationRules.find(r => r.id === ruleId);
    if (rule) {
      const updatedRule = { ...rule, effectiveness: newEffectiveness };
      onRuleUpdated?.(updatedRule);
    }
  }, [ruleEffectiveness, adaptationRules, onRuleUpdated]);

  /**
   * Analyzes rule performance and suggests optimizations
   */
  const analyzeRulePerformance = useCallback(() => {
    const history = getAdaptationHistory();
    const rulePerformance = new Map<string, { triggers: number; successes: number; userSatisfaction: number }>();

    // Analyze historical data
    history.forEach(event => {
      const ruleId = event.adaptationId.split('_')[0]; // Extract rule ID prefix
      const current = rulePerformance.get(ruleId) || { triggers: 0, successes: 0, userSatisfaction: 0 };
      
      current.triggers++;
      if (event.success) current.successes++;
      if (event.userFeedback) current.userSatisfaction += event.userFeedback.rating / 5;
      
      rulePerformance.set(ruleId, current);
    });

    // Calculate effectiveness for each rule
    rulePerformance.forEach((performance, ruleId) => {
      if (performance.triggers > 0) {
        const successRate = performance.successes / performance.triggers;
        const avgSatisfaction = performance.userSatisfaction / performance.triggers;
        const overallEffectiveness = (successRate * 0.6) + (avgSatisfaction * 0.4);
        
        setRuleEffectiveness(prev => new Map(prev).set(ruleId, overallEffectiveness));
      }
    });
  }, [getAdaptationHistory]);

  /**
   * Processes active rules and triggers adaptations
   */
  const processRules = useCallback(() => {
    if (!enabled || !adaptiveUIEnabled) return;

    const activeRules = adaptationRules.filter(rule => rule.isActive);
    const triggeredRules: AdaptationRule[] = [];

    // Evaluate each rule
    activeRules.forEach(rule => {
      if (evaluateTrigger(rule.trigger)) {
        triggeredRules.push(rule);
      }
    });

    // Sort by priority and effectiveness
    triggeredRules.sort((a, b) => {
      const effectivenessA = ruleEffectiveness.get(a.id) || a.effectiveness;
      const effectivenessB = ruleEffectiveness.get(b.id) || b.effectiveness;
      return (b.priority * effectivenessB) - (a.priority * effectivenessA);
    });

    // Trigger top rules
    triggeredRules.slice(0, 3).forEach(rule => { // Limit to top 3 rules
      const adaptations = rule.adaptations.map(adaptation => ({
        ...adaptation,
        id: `${rule.id}_${adaptation.id}_${Date.now()}`,
        timestamp: new Date()
      }));

      onRuleTriggered?.(rule, adaptations);

      // Record rule activation
      recordAdaptationEvent({
        id: `rule_trigger_${Date.now()}`,
        adaptationId: rule.id,
        timestamp: new Date(),
        trigger: rule.trigger,
        success: true,
        duration: 0
      });
    });
  }, [
    enabled,
    adaptiveUIEnabled,
    adaptationRules,
    evaluateTrigger,
    ruleEffectiveness,
    onRuleTriggered,
    recordAdaptationEvent
  ]);

  /**
   * Initializes default rules if none exist
   */
  const initializeDefaultRules = useCallback(() => {
    if (adaptationRules.length === 0) {
      const defaultRules = getDefaultRules();
      defaultRules.forEach(rule => addAdaptationRule(rule));
    }
  }, [adaptationRules.length, getDefaultRules, addAdaptationRule]);

  // Initialize default rules on mount
  useEffect(() => {
    initializeDefaultRules();
  }, [initializeDefaultRules]);

  // Process rules when state changes
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      processRules();
    }, 1000); // Debounce to prevent excessive processing

    return () => clearTimeout(debounceTimer);
  }, [
    developerState.flowState,
    developerState.stressLevel,
    developerState.currentActivity,
    wellnessMetrics.mentalFatigue,
    wellnessMetrics.eyeStrainLevel,
    biometricData,
    processRules
  ]);

  // Periodic rule performance analysis
  useEffect(() => {
    const interval = setInterval(() => {
      analyzeRulePerformance();
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(interval);
  }, [analyzeRulePerformance]);

  // Expose rule management functions
  React.useImperativeHandle(React.useRef(), () => ({
    evaluateTrigger,
    updateRuleEffectiveness,
    analyzeRulePerformance,
    processRules,
    getRuleEffectiveness: (ruleId: string) => ruleEffectiveness.get(ruleId)
  }));

  return null; // This component only manages logic
}

export default AdaptationRulesEngine;