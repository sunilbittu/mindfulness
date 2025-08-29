'use client';

import React, { useEffect, useImperativeHandle, forwardRef, useCallback } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import {
  AdaptationLevel,
  UIAdaptation,
  AdaptationType,
  PostureAlert,
  PostureAdaptation,
  FatigueCompensation,
  AccessibilityAdjustment,
  BiometricData,
  WellnessMetrics,
  AdaptiveColorScheme,
  StateTrigger
} from '@/types';

interface BiometricUIAdapterProps {
  enabled: boolean;
  adaptationLevel: AdaptationLevel;
  onAdaptationGenerated: (adaptation: UIAdaptation) => Promise<boolean>;
}

export interface BiometricUIAdapterRef {
  generatePostureAdaptations: (postureAlert: PostureAlert) => UIAdaptation[];
  generateFatigueCompensations: (fatigueLevel: number) => UIAdaptation[];
  generateAccessibilityAdjustments: (adjustmentType: string, level: number) => UIAdaptation[];
}

const BiometricUIAdapter = forwardRef<BiometricUIAdapterRef, BiometricUIAdapterProps>(
  ({ enabled, adaptationLevel, onAdaptationGenerated }, ref) => {
    const { biometricData, wellnessMetrics, developerState } = useDeveloperStore();

    /**
     * Posture adaptations for different posture alerts
     */
    const getPostureAdaptations = useCallback((): PostureAdaptation[] => {
      return [
        {
          trigger: PostureAlert.WARNING,
          uiAdjustments: [
            {
              elementType: 'notification',
              adjustments: {
                show: true,
                type: 'warning',
                title: 'Posture Alert',
                message: 'Consider adjusting your posture. Take a moment to sit up straight.',
                duration: 8000,
                position: 'top-right'
              },
              reason: 'Poor posture detected - spinal alignment below 70%'
            },
            {
              elementType: 'reminder',
              adjustments: {
                showPostureGuide: true,
                exerciseRecommendations: [
                  'Shoulder rolls',
                  'Neck stretches',
                  'Back extension'
                ]
              },
              reason: 'Provide corrective exercise suggestions'
            }
          ],
          notificationStyle: {
            urgency: 'medium',
            style: 'prominent',
            position: 'top'
          },
          layoutModifications: [
            {
              visibility: 'visible',
              priority: 90
            }
          ]
        },
        {
          trigger: PostureAlert.CRITICAL,
          uiAdjustments: [
            {
              elementType: 'modal',
              adjustments: {
                show: true,
                type: 'error',
                title: 'Critical Posture Alert',
                message: 'Your posture needs immediate attention. Please take a break and adjust your workstation.',
                actions: [
                  { label: 'Take Break', action: 'triggerBreak' },
                  { label: 'Posture Guide', action: 'showPostureGuide' },
                  { label: 'Dismiss', action: 'dismiss' }
                ],
                persistent: true
              },
              reason: 'Critical posture issue requires immediate intervention'
            },
            {
              elementType: 'layout',
              adjustments: {
                forceWellnessView: true,
                highlightPostureMetrics: true
              },
              reason: 'Switch focus to wellness monitoring'
            }
          ],
          notificationStyle: {
            urgency: 'critical',
            style: 'overlay',
            position: 'center'
          },
          layoutModifications: [
            {
              visibility: 'visible',
              priority: 100,
              position: 'fixed'
            }
          ]
        },
        {
          trigger: PostureAlert.CAUTION,
          uiAdjustments: [
            {
              elementType: 'indicator',
              adjustments: {
                show: true,
                type: 'info',
                message: 'Mind your posture',
                style: 'subtle',
                duration: 5000
              },
              reason: 'Gentle reminder for posture awareness'
            }
          ],
          notificationStyle: {
            urgency: 'low',
            style: 'subtle',
            position: 'corner'
          },
          layoutModifications: [
            {
              visibility: 'visible',
              priority: 30
            }
          ]
        }
      ];
    }, []);

    /**
     * Fatigue compensation configurations
     */
    const getFatigueCompensations = useCallback((): FatigueCompensation[] => {
      const darkModeScheme: AdaptiveColorScheme = {
        primary: '#4F46E5',
        secondary: '#7C3AED',
        accent: '#06B6D4',
        background: '#0F172A',
        surface: '#1E293B',
        text: '#F1F5F9',
        textSecondary: '#CBD5E1',
        border: '#334155',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6'
      };

      const highContrastScheme: AdaptiveColorScheme = {
        primary: '#000000',
        secondary: '#1F2937',
        accent: '#FFFFFF',
        background: '#FFFFFF',
        surface: '#F9FAFB',
        text: '#000000',
        textSecondary: '#374151',
        border: '#000000',
        success: '#065F46',
        warning: '#92400E',
        error: '#7F1D1D',
        info: '#1E3A8A'
      };

      return [
        {
          fatigueLevel: 50, // Moderate fatigue
          compensations: {
            increaseFontSize: 1.1,
            enhanceContrast: 1.2,
            reduceAnimations: false,
            simplifyInteractions: false,
            adjustColors: darkModeScheme
          }
        },
        {
          fatigueLevel: 70, // High fatigue
          compensations: {
            increaseFontSize: 1.3,
            enhanceContrast: 1.5,
            reduceAnimations: true,
            simplifyInteractions: true,
            adjustColors: highContrastScheme
          }
        },
        {
          fatigueLevel: 85, // Very high fatigue
          compensations: {
            increaseFontSize: 1.5,
            enhanceContrast: 2.0,
            reduceAnimations: true,
            simplifyInteractions: true,
            adjustColors: highContrastScheme
          }
        }
      ];
    }, []);

    /**
     * Accessibility adjustments based on different factors
     */
    const getAccessibilityAdjustments = useCallback((): Record<string, AccessibilityAdjustment[]> => {
      return {
        eyeStrain: [
          {
            type: 'eyeStrain',
            level: 70,
            adjustments: {
              fontSize: '1.2em',
              lineHeight: '1.8',
              backgroundColor: '#1A202C',
              color: '#E2E8F0',
              filter: 'contrast(1.3) brightness(0.9)',
              blueLight: 'reduce'
            }
          },
          {
            type: 'eyeStrain',
            level: 85,
            adjustments: {
              fontSize: '1.4em',
              lineHeight: '2.0',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              filter: 'contrast(2.0) brightness(0.7)',
              blueLight: 'eliminate',
              enableDarkMode: true
            }
          }
        ],
        stress: [
          {
            type: 'stress',
            level: 60,
            adjustments: {
              animationDuration: '800ms',
              transitionEasing: 'ease-out',
              colorTemperature: 'warm',
              sounds: 'ambient',
              breathingGuide: true
            }
          },
          {
            type: 'stress',
            level: 80,
            adjustments: {
              animationDuration: '1200ms',
              transitionEasing: 'ease-out',
              colorTemperature: 'very-warm',
              sounds: 'nature',
              breathingGuide: true,
              simplifyLayout: true,
              hideNonEssential: true
            }
          }
        ]
      };
    }, []);

    /**
     * Generates posture-based UI adaptations
     */
    const generatePostureAdaptations = useCallback((postureAlert: PostureAlert): UIAdaptation[] => {
      if (!enabled || !biometricData?.posture) return [];

      const postureAdaptations = getPostureAdaptations();
      const currentAdaptation = postureAdaptations.find(pa => pa.trigger === postureAlert);
      
      if (!currentAdaptation) return [];

      const adaptations: UIAdaptation[] = [];

      currentAdaptation.uiAdjustments.forEach((adjustment, index) => {
        adaptations.push({
          id: `posture_${postureAlert}_${index}_${Date.now()}`,
          type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
          target: {
            componentId: adjustment.elementType,
            componentType: 'ui-element'
          },
          modification: {
            properties: adjustment.adjustments,
            layoutChanges: currentAdaptation.layoutModifications[0]
          },
          duration: adjustment.adjustments.persistent ? 0 : (adjustment.adjustments.duration || 30000),
          reversible: true,
          userNotification: adjustment.adjustments.show ? {
            show: true,
            type: adjustment.adjustments.type as any,
            title: adjustment.adjustments.title || 'Posture Alert',
            message: adjustment.adjustments.message || adjustment.reason,
            duration: adjustment.adjustments.duration
          } : undefined,
          trigger: {
            biometricCondition: {
              metric: 'posture',
              operator: 'EQUALS',
              threshold: Object.values(PostureAlert).indexOf(postureAlert)
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      });

      return adaptations;
    }, [enabled, biometricData, getPostureAdaptations]);

    /**
     * Generates fatigue-based UI compensations
     */
    const generateFatigueCompensations = useCallback((fatigueLevel: number): UIAdaptation[] => {
      if (!enabled || fatigueLevel < 40) return [];

      const fatigueCompensations = getFatigueCompensations();
      const applicableCompensations = fatigueCompensations
        .filter(fc => fatigueLevel >= fc.fatigueLevel)
        .sort((a, b) => b.fatigueLevel - a.fatigueLevel);

      if (applicableCompensations.length === 0) return [];

      const compensation = applicableCompensations[0]; // Use the highest applicable compensation
      const adaptations: UIAdaptation[] = [];

      // Font size adjustment
      if (compensation.compensations.increaseFontSize > 1) {
        adaptations.push({
          id: `fatigue_font_${Date.now()}`,
          type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
          target: {
            componentId: 'root',
            componentType: 'html',
            selector: ':root'
          },
          modification: {
            cssChanges: {
              '--font-size-multiplier': compensation.compensations.increaseFontSize.toString(),
              'font-size': `calc(1rem * ${compensation.compensations.increaseFontSize})`
            }
          },
          duration: 300000, // 5 minutes
          reversible: true,
          trigger: {
            biometricCondition: {
              metric: 'fatigue',
              operator: 'GREATER_THAN',
              threshold: compensation.fatigueLevel
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      }

      // Contrast enhancement
      if (compensation.compensations.enhanceContrast > 1) {
        adaptations.push({
          id: `fatigue_contrast_${Date.now()}`,
          type: AdaptationType.VISUAL_ADJUSTMENT,
          target: {
            componentId: 'main-content',
            componentType: 'div'
          },
          modification: {
            cssChanges: {
              'filter': `contrast(${compensation.compensations.enhanceContrast})`,
              '--contrast-multiplier': compensation.compensations.enhanceContrast.toString()
            }
          },
          duration: 300000,
          reversible: true,
          trigger: {
            biometricCondition: {
              metric: 'fatigue',
              operator: 'GREATER_THAN',
              threshold: compensation.fatigueLevel
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      }

      // Animation reduction
      if (compensation.compensations.reduceAnimations) {
        adaptations.push({
          id: `fatigue_animations_${Date.now()}`,
          type: AdaptationType.VISUAL_ADJUSTMENT,
          target: {
            componentId: 'root',
            componentType: 'html',
            selector: ':root'
          },
          modification: {
            cssChanges: {
              '--animation-duration': '0ms',
              '--transition-duration': '0ms',
              'animation': 'none !important',
              'transition': 'none !important'
            }
          },
          duration: 300000,
          reversible: true,
          trigger: {
            biometricCondition: {
              metric: 'fatigue',
              operator: 'GREATER_THAN',
              threshold: compensation.fatigueLevel
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      }

      // Color scheme adjustment
      const colorScheme = compensation.compensations.adjustColors;
      adaptations.push({
        id: `fatigue_colors_${Date.now()}`,
        type: AdaptationType.VISUAL_ADJUSTMENT,
        target: {
          componentId: 'root',
          componentType: 'html',
          selector: ':root'
        },
        modification: {
          cssChanges: {
            '--color-primary': colorScheme.primary,
            '--color-secondary': colorScheme.secondary,
            '--color-background': colorScheme.background,
            '--color-surface': colorScheme.surface,
            '--color-text': colorScheme.text,
            '--color-text-secondary': colorScheme.textSecondary,
            '--color-border': colorScheme.border
          }
        },
        duration: 300000,
        reversible: true,
        trigger: {
          biometricCondition: {
            metric: 'fatigue',
            operator: 'GREATER_THAN',
            threshold: compensation.fatigueLevel
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      });

      return adaptations;
    }, [enabled, getFatigueCompensations]);

    /**
     * Generates accessibility adjustments
     */
    const generateAccessibilityAdjustments = useCallback((adjustmentType: string, level: number): UIAdaptation[] => {
      if (!enabled) return [];

      const adjustments = getAccessibilityAdjustments();
      const typeAdjustments = adjustments[adjustmentType];
      
      if (!typeAdjustments) return [];

      const applicableAdjustments = typeAdjustments
        .filter(adj => level >= adj.level)
        .sort((a, b) => b.level - a.level);

      if (applicableAdjustments.length === 0) return [];

      const adjustment = applicableAdjustments[0];
      const adaptations: UIAdaptation[] = [];

      Object.entries(adjustment.adjustments).forEach(([key, value]) => {
        adaptations.push({
          id: `accessibility_${adjustmentType}_${key}_${Date.now()}`,
          type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
          target: {
            componentId: 'main-content',
            componentType: 'div'
          },
          modification: {
            cssChanges: {
              [key]: typeof value === 'string' ? value : value.toString()
            }
          },
          duration: 600000, // 10 minutes
          reversible: true,
          trigger: {
            biometricCondition: {
              metric: adjustmentType as any,
              operator: 'GREATER_THAN',
              threshold: adjustment.level
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      });

      return adaptations;
    }, [enabled, getAccessibilityAdjustments]);

    // Expose methods through ref
    useImperativeHandle(ref, () => ({
      generatePostureAdaptations,
      generateFatigueCompensations,
      generateAccessibilityAdjustments
    }), [generatePostureAdaptations, generateFatigueCompensations, generateAccessibilityAdjustments]);

    // Effect to monitor posture changes
    useEffect(() => {
      if (!enabled || !biometricData?.posture) return;

      const postureAlert = biometricData.posture.alertLevel;
      if (postureAlert === PostureAlert.WARNING || postureAlert === PostureAlert.CRITICAL) {
        const adaptations = generatePostureAdaptations(postureAlert);
        adaptations.forEach(async (adaptation) => {
          try {
            await onAdaptationGenerated(adaptation);
          } catch (error) {
            console.error('Failed to apply posture adaptation:', error);
          }
        });
      }
    }, [enabled, biometricData, generatePostureAdaptations, onAdaptationGenerated]);

    // Effect to monitor fatigue levels
    useEffect(() => {
      if (!enabled) return;

      const fatigueLevel = wellnessMetrics.mentalFatigue;
      if (fatigueLevel >= 50) {
        const adaptations = generateFatigueCompensations(fatigueLevel);
        adaptations.forEach(async (adaptation) => {
          try {
            await onAdaptationGenerated(adaptation);
          } catch (error) {
            console.error('Failed to apply fatigue compensation:', error);
          }
        });
      }
    }, [enabled, wellnessMetrics.mentalFatigue, generateFatigueCompensations, onAdaptationGenerated]);

    // Effect to monitor eye strain
    useEffect(() => {
      if (!enabled) return;

      const eyeStrainLevel = wellnessMetrics.eyeStrainLevel;
      if (eyeStrainLevel >= 60) {
        const adaptations = generateAccessibilityAdjustments('eyeStrain', eyeStrainLevel);
        adaptations.forEach(async (adaptation) => {
          try {
            await onAdaptationGenerated(adaptation);
          } catch (error) {
            console.error('Failed to apply eye strain adaptation:', error);
          }
        });
      }
    }, [enabled, wellnessMetrics.eyeStrainLevel, generateAccessibilityAdjustments, onAdaptationGenerated]);

    // Effect to monitor stress levels
    useEffect(() => {
      if (!enabled) return;

      const stressLevel = developerState.stressLevel;
      if (stressLevel >= 60) {
        const adaptations = generateAccessibilityAdjustments('stress', stressLevel);
        adaptations.forEach(async (adaptation) => {
          try {
            await onAdaptationGenerated(adaptation);
          } catch (error) {
            console.error('Failed to apply stress adaptation:', error);
          }
        });
      }
    }, [enabled, developerState.stressLevel, generateAccessibilityAdjustments, onAdaptationGenerated]);

    return null; // This component only manages logic, no UI rendering
  }
);

BiometricUIAdapter.displayName = 'BiometricUIAdapter';

export { BiometricUIAdapter };