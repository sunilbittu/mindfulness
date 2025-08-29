'use client';

import React, { useEffect, useImperativeHandle, forwardRef, useCallback } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import {
  FlowStateLevel,
  AdaptationLevel,
  UIAdaptation,
  AdaptationType,
  FlowThresholds,
  LayoutAdaptation,
  VisualAdaptation,
  LayoutStyle,
  ComponentTarget,
  StateTrigger
} from '@/types';

interface FlowStateAdapterProps {
  enabled: boolean;
  adaptationLevel: AdaptationLevel;
  onAdaptationGenerated: (adaptation: UIAdaptation) => Promise<boolean>;
}

export interface FlowStateAdapterRef {
  generateFlowAdaptations: (flowState: FlowStateLevel) => UIAdaptation[];
  getFlowThresholds: () => FlowThresholds;
  updateFlowThresholds: (thresholds: Partial<FlowThresholds>) => void;
}

const FlowStateAdapter = forwardRef<FlowStateAdapterRef, FlowStateAdapterProps>(
  ({ enabled, adaptationLevel, onAdaptationGenerated }, ref) => {
    const { developerState, preferences } = useDeveloperStore();

    // Default flow thresholds
    const defaultThresholds: FlowThresholds = {
      deepFocusThreshold: 85,
      flowThreshold: 70,
      distractionThreshold: 40,
      breakRecommendationThreshold: 25
    };

    const [flowThresholds, setFlowThresholds] = React.useState<FlowThresholds>(defaultThresholds);

    /**
     * Layout adaptations for different flow states
     */
    const getLayoutAdaptations = useCallback((): LayoutAdaptation[] => {
      return [
        {
          flowState: FlowStateLevel.PEAK_FLOW,
          layout: 'minimal',
          primaryComponents: ['CodeVisualization3D', 'AIInsightsPanel'],
          secondaryComponents: ['FlowStateMonitor'],
          hiddenComponents: ['NavigationTabs', 'NotificationCenter', 'QuickActions'],
          layoutStyle: {
            chrome: 'minimal',
            spacing: 'compact',
            density: 'high',
            animations: false,
            transparency: 95
          }
        },
        {
          flowState: FlowStateLevel.FLOW,
          layout: 'focus',
          primaryComponents: ['ProductivityMetrics', 'CodeVisualization3D', 'AIInsightsPanel'],
          secondaryComponents: ['FlowStateMonitor', 'QuickActions'],
          hiddenComponents: ['NotificationCenter'],
          layoutStyle: {
            chrome: 'standard',
            spacing: 'compact',
            density: 'medium',
            animations: true,
            transparency: 90
          }
        },
        {
          flowState: FlowStateLevel.DEEP_FOCUS,
          layout: 'analysis',
          primaryComponents: ['AIInsightsPanel', 'ProductivityMetrics'],
          secondaryComponents: ['BiometricMonitor', 'FlowStateMonitor'],
          hiddenComponents: ['NavigationTabs'],
          layoutStyle: {
            chrome: 'minimal',
            spacing: 'normal',
            density: 'medium',
            animations: false,
            transparency: 85
          }
        },
        {
          flowState: FlowStateLevel.FOCUSED,
          layout: 'standard',
          primaryComponents: ['DeveloperDashboard'],
          secondaryComponents: [],
          hiddenComponents: [],
          layoutStyle: {
            chrome: 'full',
            spacing: 'normal',
            density: 'medium',
            animations: true,
            transparency: 80
          }
        },
        {
          flowState: FlowStateLevel.DISTRACTED,
          layout: 'wellness',
          primaryComponents: ['WellnessDashboard', 'FlowStateMonitor'],
          secondaryComponents: ['BiometricMonitor'],
          hiddenComponents: [],
          layoutStyle: {
            chrome: 'full',
            spacing: 'spacious',
            density: 'low',
            animations: true,
            transparency: 70
          }
        }
      ];
    }, []);

    /**
     * Visual adaptations for different flow states
     */
    const getVisualAdaptations = useCallback((): VisualAdaptation[] => {
      return [
        {
          flowState: FlowStateLevel.PEAK_FLOW,
          colorScheme: {
            primary: '#4F46E5', // Deep indigo
            secondary: '#7C3AED', // Purple
            accent: '#06B6D4', // Cyan
            background: '#0F172A', // Very dark blue
            surface: '#1E293B', // Dark slate
            text: '#F1F5F9', // Light gray
            textSecondary: '#CBD5E1', // Gray
            border: '#334155', // Slate
            success: '#10B981',
            warning: '#F59E0B',
            error: '#EF4444',
            info: '#3B82F6'
          },
          ambientElements: {
            flowStateAura: {
              enabled: true,
              flowStateColors: {
                [FlowStateLevel.PEAK_FLOW]: '#4F46E5',
                [FlowStateLevel.FLOW]: '#7C3AED',
                [FlowStateLevel.DEEP_FOCUS]: '#059669',
                [FlowStateLevel.FOCUSED]: '#0EA5E9',
                [FlowStateLevel.DISTRACTED]: '#F59E0B'
              },
              intensity: 0.8,
              pulseRate: 60,
              gradientDirection: 'radial' as any,
              blendMode: 'multiply'
            },
            breathingGuide: {
              showBreathingGuide: true,
              breathingRate: 4, // 4 breaths per minute for deep focus
              visualStyle: 'subtle',
              synchronizeWithFlowState: true,
              position: 'corner'
            },
            progressVisualizations: {
              showProgress: true,
              style: 'ambient',
              metrics: ['focus', 'productivity', 'flow'],
              updateFrequency: 30000 // 30 seconds
            },
            environmentalCues: {
              ambientLighting: true,
              soundCues: false,
              hapticFeedback: false,
              temperatureIndication: false
            }
          },
          typography: {
            baseFontSize: 14,
            lineHeight: 1.6,
            fontWeight: 400,
            letterSpacing: 0.01,
            headingSizes: [32, 28, 24, 20, 18, 16]
          },
          animations: {
            enabled: false, // Minimal animations for deep focus
            duration: 200,
            easing: 'ease-out',
            reducedMotion: true
          }
        },
        {
          flowState: FlowStateLevel.FLOW,
          colorScheme: {
            primary: '#7C3AED',
            secondary: '#A855F7',
            accent: '#EC4899',
            background: '#111827',
            surface: '#1F2937',
            text: '#F9FAFB',
            textSecondary: '#D1D5DB',
            border: '#374151',
            success: '#10B981',
            warning: '#F59E0B',
            error: '#EF4444',
            info: '#3B82F6'
          },
          ambientElements: {
            flowStateAura: {
              enabled: true,
              flowStateColors: {
                [FlowStateLevel.PEAK_FLOW]: '#4F46E5',
                [FlowStateLevel.FLOW]: '#7C3AED',
                [FlowStateLevel.DEEP_FOCUS]: '#059669',
                [FlowStateLevel.FOCUSED]: '#0EA5E9',
                [FlowStateLevel.DISTRACTED]: '#F59E0B'
              },
              intensity: 0.6,
              pulseRate: 50,
              gradientDirection: 'to bottom right' as any,
              blendMode: 'screen'
            },
            breathingGuide: {
              showBreathingGuide: true,
              breathingRate: 6,
              visualStyle: 'subtle',
              synchronizeWithFlowState: true,
              position: 'corner'
            },
            progressVisualizations: {
              showProgress: true,
              style: 'linear',
              metrics: ['productivity', 'focus'],
              updateFrequency: 60000
            },
            environmentalCues: {
              ambientLighting: true,
              soundCues: false,
              hapticFeedback: false,
              temperatureIndication: false
            }
          },
          typography: {
            baseFontSize: 14,
            lineHeight: 1.5,
            fontWeight: 400,
            letterSpacing: 0,
            headingSizes: [32, 28, 24, 20, 18, 16]
          },
          animations: {
            enabled: true,
            duration: 300,
            easing: 'ease-in-out',
            reducedMotion: false
          }
        },
        {
          flowState: FlowStateLevel.DISTRACTED,
          colorScheme: {
            primary: '#F59E0B',
            secondary: '#F97316',
            accent: '#EF4444',
            background: '#FEF3C7',
            surface: '#FEF9E7',
            text: '#92400E',
            textSecondary: '#B45309',
            border: '#F3E8C4',
            success: '#10B981',
            warning: '#F59E0B',
            error: '#EF4444',
            info: '#3B82F6'
          },
          ambientElements: {
            flowStateAura: {
              enabled: true,
              flowStateColors: {
                [FlowStateLevel.PEAK_FLOW]: '#4F46E5',
                [FlowStateLevel.FLOW]: '#7C3AED',
                [FlowStateLevel.DEEP_FOCUS]: '#059669',
                [FlowStateLevel.FOCUSED]: '#0EA5E9',
                [FlowStateLevel.DISTRACTED]: '#F59E0B'
              },
              intensity: 0.3,
              pulseRate: 30,
              gradientDirection: 'to top' as any,
              blendMode: 'overlay'
            },
            breathingGuide: {
              showBreathingGuide: true,
              breathingRate: 8, // Slower breathing for calming
              visualStyle: 'prominent',
              synchronizeWithFlowState: true,
              position: 'center'
            },
            progressVisualizations: {
              showProgress: false,
              style: 'circular',
              metrics: ['wellness'],
              updateFrequency: 120000
            },
            environmentalCues: {
              ambientLighting: false,
              soundCues: true,
              hapticFeedback: true,
              temperatureIndication: false
            }
          },
          typography: {
            baseFontSize: 16, // Larger font for easier reading when distracted
            lineHeight: 1.8,
            fontWeight: 500,
            letterSpacing: 0.02,
            headingSizes: [36, 32, 28, 24, 20, 18]
          },
          animations: {
            enabled: true,
            duration: 500, // Slower animations for calming effect
            easing: 'ease-out',
            reducedMotion: false
          }
        }
      ];
    }, []);

    /**
     * Generates UI adaptations based on flow state
     */
    const generateFlowAdaptations = useCallback((flowState: FlowStateLevel): UIAdaptation[] => {
      if (!enabled) return [];

      const layoutAdaptations = getLayoutAdaptations();
      const visualAdaptations = getVisualAdaptations();
      
      const currentLayoutAdaptation = layoutAdaptations.find(la => la.flowState === flowState);
      const currentVisualAdaptation = visualAdaptations.find(va => va.flowState === flowState);
      
      if (!currentLayoutAdaptation || !currentVisualAdaptation) return [];

      const adaptations: UIAdaptation[] = [];

      // Layout adaptations
      const layoutModifications = {
        layoutChanges: {
          visibility: 'visible' as const
        },
        properties: {
          layout: currentLayoutAdaptation.layout,
          chrome: currentLayoutAdaptation.layoutStyle.chrome,
          spacing: currentLayoutAdaptation.layoutStyle.spacing,
          density: currentLayoutAdaptation.layoutStyle.density,
          transparency: currentLayoutAdaptation.layoutStyle.transparency
        },
        cssChanges: {
          '--transparency': `${currentLayoutAdaptation.layoutStyle.transparency}%`,
          '--spacing-density': currentLayoutAdaptation.layoutStyle.spacing,
          '--animation-enabled': currentLayoutAdaptation.layoutStyle.animations.toString()
        }
      };

      adaptations.push({
        id: `flow_layout_${flowState}_${Date.now()}`,
        type: AdaptationType.LAYOUT_CHANGE,
        target: {
          componentId: 'developer-dashboard',
          componentType: 'dashboard'
        },
        modification: layoutModifications,
        duration: 0, // Persistent until flow state changes
        reversible: true,
        trigger: {
          flowStateCondition: {
            targetFlowState: flowState,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      });

      // Visual adaptations
      const visualModifications = {
        cssChanges: {
          '--color-primary': currentVisualAdaptation.colorScheme.primary,
          '--color-secondary': currentVisualAdaptation.colorScheme.secondary,
          '--color-accent': currentVisualAdaptation.colorScheme.accent,
          '--color-background': currentVisualAdaptation.colorScheme.background,
          '--color-surface': currentVisualAdaptation.colorScheme.surface,
          '--color-text': currentVisualAdaptation.colorScheme.text,
          '--color-text-secondary': currentVisualAdaptation.colorScheme.textSecondary,
          '--color-border': currentVisualAdaptation.colorScheme.border,
          '--font-size-base': `${currentVisualAdaptation.typography.baseFontSize}px`,
          '--line-height-base': currentVisualAdaptation.typography.lineHeight.toString(),
          '--animation-duration': `${currentVisualAdaptation.animations.duration}ms`,
          '--animation-easing': currentVisualAdaptation.animations.easing
        },
        properties: {
          colorScheme: currentVisualAdaptation.colorScheme,
          typography: currentVisualAdaptation.typography,
          animations: currentVisualAdaptation.animations
        }
      };

      adaptations.push({
        id: `flow_visual_${flowState}_${Date.now()}`,
        type: AdaptationType.VISUAL_ADJUSTMENT,
        target: {
          componentId: 'root',
          componentType: 'html',
          selector: ':root'
        },
        modification: visualModifications,
        duration: 0,
        reversible: true,
        trigger: {
          flowStateCondition: {
            targetFlowState: flowState,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      });

      // Component visibility adaptations
      currentLayoutAdaptation.hiddenComponents.forEach(componentId => {
        adaptations.push({
          id: `flow_hide_${componentId}_${Date.now()}`,
          type: AdaptationType.LAYOUT_CHANGE,
          target: {
            componentId: componentId.toLowerCase().replace(/([A-Z])/g, '-$1').substring(1),
            componentType: 'component'
          },
          modification: {
            layoutChanges: {
              visibility: 'hidden'
            }
          },
          duration: 0,
          reversible: true,
          trigger: {
            flowStateCondition: {
              targetFlowState: flowState,
              operator: 'EQUALS'
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      });

      return adaptations;
    }, [enabled, getLayoutAdaptations, getVisualAdaptations]);

    /**
     * Gets current flow thresholds
     */
    const getFlowThresholds = useCallback((): FlowThresholds => {
      return flowThresholds;
    }, [flowThresholds]);

    /**
     * Updates flow thresholds
     */
    const updateFlowThresholds = useCallback((thresholds: Partial<FlowThresholds>) => {
      setFlowThresholds(prev => ({ ...prev, ...thresholds }));
    }, []);

    // Expose methods through ref
    useImperativeHandle(ref, () => ({
      generateFlowAdaptations,
      getFlowThresholds,
      updateFlowThresholds
    }), [generateFlowAdaptations, getFlowThresholds, updateFlowThresholds]);

    // Effect to monitor flow state changes and generate adaptations
    useEffect(() => {
      if (!enabled) return;

      const adaptations = generateFlowAdaptations(developerState.flowState);
      
      // Apply each adaptation
      adaptations.forEach(async (adaptation) => {
        try {
          await onAdaptationGenerated(adaptation);
        } catch (error) {
          console.error('Failed to apply flow state adaptation:', error);
        }
      });
    }, [enabled, developerState.flowState, generateFlowAdaptations, onAdaptationGenerated]);

    return null; // This component only manages logic, no UI rendering
  }
);

FlowStateAdapter.displayName = 'FlowStateAdapter';

export { FlowStateAdapter };