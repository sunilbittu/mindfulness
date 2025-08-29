'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useDebounce } from 'use-debounce';
import { useDeveloperStore } from '@/store/developerStore';
import { 
  AdaptationState, 
  UIAdaptation, 
  AdaptationRule, 
  DeveloperContext,
  AdaptationLevel,
  AdaptationType,
  FlowStateLevel,
  ActivityType,
  UserFeedback,
  StateTrigger,
  ComponentTarget,
  AdaptationModification
} from '@/types';
import { FlowStateAdapter } from './FlowStateAdapter';
import { BiometricUIAdapter } from './BiometricUIAdapter';
import { ContextualLayoutManager } from './ContextualLayoutManager';
import { PersonalizationEngine } from './PersonalizationEngine';

interface AdaptiveUIOrchestratorProps {
  enabled?: boolean;
  adaptationLevel?: AdaptationLevel;
  onAdaptationApplied?: (adaptation: UIAdaptation) => void;
  onAdaptationReverted?: (adaptationId: string) => void;
  debug?: boolean;
}

export function AdaptiveUIOrchestrator({ 
  enabled = true,
  adaptationLevel = AdaptationLevel.MODERATE,
  onAdaptationApplied,
  onAdaptationReverted,
  debug = false
}: AdaptiveUIOrchestratorProps) {
  const {
    developerState,
    biometricData,
    wellnessMetrics,
    productivityMetrics,
    preferences,
    updateAdaptationState,
    recordAdaptationEvent,
    getAdaptationState
  } = useDeveloperStore();

  // Refs for adapter components
  const flowStateAdapterRef = useRef<any>(null);
  const biometricAdapterRef = useRef<any>(null);
  const layoutManagerRef = useRef<any>(null);
  const personalizationEngineRef = useRef<any>(null);

  // Debounced state changes to prevent excessive adaptations
  const [debouncedDeveloperState] = useDebounce(developerState, 1000);
  const [debouncedBiometricData] = useDebounce(biometricData, 500);
  const [debouncedWellnessMetrics] = useDebounce(wellnessMetrics, 2000);

  // Current adaptation state
  const adaptationState = getAdaptationState();

  /**
   * Creates a developer context from current state
   */
  const createDeveloperContext = useCallback((): DeveloperContext => {
    const now = new Date();
    return {
      primaryActivity: developerState.currentActivity,
      flowLevel: developerState.flowState,
      fatigueLevel: wellnessMetrics.mentalFatigue,
      stressLevel: developerState.stressLevel,
      timeInSession: Math.floor((now.getTime() - developerState.codingSessionStart.getTime()) / (1000 * 60)),
      timeOfDay: now.toTimeString().substring(0, 5),
      dayOfWeek: now.getDay(),
      recentInteractions: [], // Would be populated by interaction tracking
      codeComplexity: productivityMetrics.codeQualityScore,
      collaborationContext: {
        isCollaborating: false,
        collaboratorCount: 0,
        communicationTools: [],
        sharedResources: []
      }
    };
  }, [developerState, wellnessMetrics, productivityMetrics]);

  /**
   * Evaluates if a trigger condition is met
   */
  const evaluateTrigger = useCallback((trigger: StateTrigger, context: DeveloperContext): boolean => {
    let flowStateMatch = true;
    let biometricMatch = true;
    let timeMatch = true;
    let activityMatch = true;

    // Evaluate flow state condition
    if (trigger.flowStateCondition) {
      const { targetFlowState, operator, threshold } = trigger.flowStateCondition;
      const currentFlowLevel = Object.values(FlowStateLevel).indexOf(context.flowLevel);
      const targetFlowLevel = Object.values(FlowStateLevel).indexOf(targetFlowState);
      
      switch (operator) {
        case 'EQUALS':
          flowStateMatch = context.flowLevel === targetFlowState;
          break;
        case 'GREATER_THAN':
          flowStateMatch = currentFlowLevel > targetFlowLevel;
          break;
        case 'LESS_THAN':
          flowStateMatch = currentFlowLevel < targetFlowLevel;
          break;
        case 'NOT_EQUALS':
          flowStateMatch = context.flowLevel !== targetFlowState;
          break;
      }
    }

    // Evaluate biometric condition
    if (trigger.biometricCondition) {
      const { metric, operator, threshold } = trigger.biometricCondition;
      let value = 0;
      
      switch (metric) {
        case 'fatigue':
          value = context.fatigueLevel;
          break;
        case 'stress':
          value = context.stressLevel;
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
          biometricMatch = Math.abs(value - threshold) < 5; // 5-point tolerance
          break;
      }
    }

    // Evaluate time condition
    if (trigger.timeCondition) {
      const { timeOfDay, sessionDuration, dayOfWeek } = trigger.timeCondition;
      
      if (timeOfDay) {
        const [start, end] = timeOfDay;
        const currentTime = context.timeOfDay;
        timeMatch = currentTime >= start && currentTime <= end;
      }
      
      if (sessionDuration) {
        timeMatch = timeMatch && context.timeInSession >= sessionDuration;
      }
      
      if (dayOfWeek) {
        timeMatch = timeMatch && dayOfWeek.includes(context.dayOfWeek);
      }
    }

    // Evaluate activity condition
    if (trigger.activityCondition) {
      activityMatch = context.primaryActivity === trigger.activityCondition.currentActivity;
    }

    // Combine conditions based on operator
    if (trigger.combinationOperator === 'AND') {
      return flowStateMatch && biometricMatch && timeMatch && activityMatch;
    } else {
      return flowStateMatch || biometricMatch || timeMatch || activityMatch;
    }
  }, [biometricData, wellnessMetrics]);

  /**
   * Applies a UI adaptation
   */
  const applyAdaptation = useCallback(async (adaptation: UIAdaptation): Promise<boolean> => {
    try {
      const { target, modification } = adaptation;
      
      // Find target element
      const element = document.querySelector(`[data-component-id="${target.componentId}"]`) ||
                    document.querySelector(target.selector || `#${target.componentId}`);
      
      if (!element) {
        console.warn(`Target element not found for adaptation: ${adaptation.id}`);
        return false;
      }

      // Apply CSS changes
      if (modification.cssChanges) {
        Object.entries(modification.cssChanges).forEach(([property, value]) => {
          (element as HTMLElement).style.setProperty(property, value);
        });
      }

      // Apply layout changes
      if (modification.layoutChanges) {
        const { visibility, position, size, spacing, order } = modification.layoutChanges;
        const htmlElement = element as HTMLElement;
        
        if (visibility) htmlElement.style.visibility = visibility;
        if (position) htmlElement.style.position = position;
        if (size) {
          if (size.width) htmlElement.style.width = size.width;
          if (size.height) htmlElement.style.height = size.height;
        }
        if (spacing) {
          if (spacing.margin) htmlElement.style.margin = spacing.margin;
          if (spacing.padding) htmlElement.style.padding = spacing.padding;
        }
        if (order !== undefined) htmlElement.style.order = order.toString();
      }

      // Store original styles for reversal
      const originalStyles = {
        visibility: (element as HTMLElement).style.visibility,
        position: (element as HTMLElement).style.position,
        width: (element as HTMLElement).style.width,
        height: (element as HTMLElement).style.height,
        margin: (element as HTMLElement).style.margin,
        padding: (element as HTMLElement).style.padding,
        order: (element as HTMLElement).style.order,
        ...Object.fromEntries(
          Object.keys(modification.cssChanges || {}).map(prop => [
            prop, 
            (element as HTMLElement).style.getPropertyValue(prop)
          ])
        )
      };

      // Store adaptation with original styles for reversal
      adaptation.originalStyles = originalStyles;

      // Record successful adaptation
      recordAdaptationEvent({
        id: `event_${Date.now()}`,
        adaptationId: adaptation.id,
        timestamp: new Date(),
        trigger: adaptation.trigger,
        success: true,
        duration: adaptation.duration
      });

      // Schedule reversal if adaptation has a duration
      if (adaptation.reversible && adaptation.duration > 0) {
        setTimeout(() => {
          revertAdaptation(adaptation.id);
        }, adaptation.duration);
      }

      onAdaptationApplied?.(adaptation);
      return true;
    } catch (error) {
      console.error(`Failed to apply adaptation: ${adaptation.id}`, error);
      
      recordAdaptationEvent({
        id: `event_${Date.now()}`,
        adaptationId: adaptation.id,
        timestamp: new Date(),
        trigger: adaptation.trigger,
        success: false,
        duration: 0
      });
      
      return false;
    }
  }, [recordAdaptationEvent, onAdaptationApplied]);

  /**
   * Reverts a UI adaptation
   */
  const revertAdaptation = useCallback((adaptationId: string): boolean => {
    try {
      const adaptation = adaptationState.currentAdaptations.find(a => a.id === adaptationId);
      if (!adaptation || !adaptation.originalStyles) {
        return false;
      }

      const { target } = adaptation;
      const element = document.querySelector(`[data-component-id="${target.componentId}"]`) ||
                    document.querySelector(target.selector || `#${target.componentId}`);
      
      if (!element) {
        return false;
      }

      // Restore original styles
      Object.entries(adaptation.originalStyles).forEach(([property, value]) => {
        if (value) {
          (element as HTMLElement).style.setProperty(property, value);
        } else {
          (element as HTMLElement).style.removeProperty(property);
        }
      });

      onAdaptationReverted?.(adaptationId);
      return true;
    } catch (error) {
      console.error(`Failed to revert adaptation: ${adaptationId}`, error);
      return false;
    }
  }, [adaptationState.currentAdaptations, onAdaptationReverted]);

  /**
   * Processes state changes and triggers adaptations
   */
  const processStateChange = useCallback(async () => {
    if (!enabled) return;

    const context = createDeveloperContext();
    const availableRules = getAvailableAdaptationRules();
    const triggeredRules: AdaptationRule[] = [];

    // Evaluate all rules against current context
    for (const rule of availableRules) {
      if (rule.isActive && evaluateTrigger(rule.trigger, context)) {
        triggeredRules.push(rule);
      }
    }

    // Sort by priority and apply adaptations
    triggeredRules
      .sort((a, b) => b.priority - a.priority)
      .forEach(async (rule) => {
        for (const adaptation of rule.adaptations) {
          // Check if adaptation is already active
          const isActive = adaptationState.currentAdaptations.some(a => a.id === adaptation.id);
          if (!isActive) {
            const success = await applyAdaptation(adaptation);
            if (success && debug) {
              console.log(`Applied adaptation: ${adaptation.id} from rule: ${rule.name}`);
            }
          }
        }
      });
  }, [enabled, createDeveloperContext, evaluateTrigger, applyAdaptation, adaptationState, debug]);

  /**
   * Gets available adaptation rules based on current preferences and adaptation level
   */
  const getAvailableAdaptationRules = useCallback((): AdaptationRule[] => {
    // This would typically come from the store or a configuration service
    // For now, return a basic set of rules
    return [
      // Flow state rules
      {
        id: 'flow_minimal_chrome',
        name: 'Minimal Chrome for Deep Focus',
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.DEEP_FOCUS,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        adaptations: [
          {
            id: 'hide_secondary_nav',
            type: AdaptationType.LAYOUT_CHANGE,
            target: { componentId: 'navigation-tabs', componentType: 'nav' },
            modification: {
              layoutChanges: { visibility: 'hidden' }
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
        priority: 80,
        effectiveness: 0.75,
        userAcceptanceRate: 0.8,
        isActive: true
      },
      // Fatigue compensation rules
      {
        id: 'fatigue_compensation',
        name: 'Fatigue Compensation',
        trigger: {
          biometricCondition: {
            metric: 'fatigue',
            operator: 'GREATER_THAN',
            threshold: 70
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
                'font-size': '1.1em',
                'line-height': '1.6'
              }
            },
            duration: 300000, // 5 minutes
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
          }
        ],
        priority: 90,
        effectiveness: 0.85,
        userAcceptanceRate: 0.9,
        isActive: true
      }
    ];
  }, []);

  /**
   * Records user feedback for an adaptation
   */
  const recordUserFeedback = useCallback((adaptationId: string, feedback: UserFeedback) => {
    recordAdaptationEvent({
      id: `feedback_${Date.now()}`,
      adaptationId,
      timestamp: new Date(),
      trigger: { combinationOperator: 'AND' }, // Placeholder trigger
      success: true,
      userFeedback: feedback,
      duration: 0
    });
  }, [recordAdaptationEvent]);

  // Effect to process state changes
  useEffect(() => {
    processStateChange();
  }, [debouncedDeveloperState, debouncedBiometricData, debouncedWellnessMetrics, processStateChange]);

  // Effect to clean up expired adaptations
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      adaptationState.currentAdaptations.forEach(adaptation => {
        if (adaptation.duration > 0 && 
            now - adaptation.timestamp.getTime() > adaptation.duration) {
          revertAdaptation(adaptation.id);
        }
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(cleanup);
  }, [adaptationState.currentAdaptations, revertAdaptation]);

  // Render adapter components (they handle their own internal logic)
  return (
    <div className="adaptive-ui-orchestrator" data-component-id="adaptive-ui-orchestrator">
      {enabled && (
        <>
          <FlowStateAdapter
            ref={flowStateAdapterRef}
            enabled={enabled}
            adaptationLevel={adaptationLevel}
            onAdaptationGenerated={applyAdaptation}
          />
          
          <BiometricUIAdapter
            ref={biometricAdapterRef}
            enabled={enabled}
            adaptationLevel={adaptationLevel}
            onAdaptationGenerated={applyAdaptation}
          />
          
          <ContextualLayoutManager
            ref={layoutManagerRef}
            enabled={enabled}
            adaptationLevel={adaptationLevel}
            onLayoutChange={applyAdaptation}
          />
          
          <PersonalizationEngine
            ref={personalizationEngineRef}
            enabled={enabled}
            adaptationLevel={adaptationLevel}
            onPersonalizationUpdate={processStateChange}
          />
        </>
      )}
      
      {debug && (
        <div className="fixed bottom-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs max-w-sm">
          <h4 className="font-bold mb-2">Adaptive UI Debug</h4>
          <div>Active Adaptations: {adaptationState.currentAdaptations.length}</div>
          <div>Adaptation Level: {adaptationLevel}</div>
          <div>Flow State: {developerState.flowState}</div>
          <div>Fatigue: {wellnessMetrics.mentalFatigue}%</div>
        </div>
      )}
    </div>
  );
}

// Declare module augmentation for originalStyles property
declare module '@/types' {
  interface UIAdaptation {
    originalStyles?: Record<string, string>;
  }
}

export default AdaptiveUIOrchestrator;