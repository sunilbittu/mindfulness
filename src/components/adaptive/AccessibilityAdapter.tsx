'use client';

import React, { useEffect, useCallback, useState, useRef } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import {
  AccessibilityAdaptation,
  AccessibilityLevel,
  FatigueCompensation,
  StressReductionConfig,
  VisualAdjustment,
  AudioAdjustment,
  InteractionAdjustment,
  CognitiveSupport,
  AdaptationLevel,
  UIAdaptation,
  AdaptationType,
  FlowStateLevel
} from '@/types';

interface AccessibilityAdapterProps {
  enabled?: boolean;
  adaptationLevel?: AdaptationLevel;
  onAccessibilityAdaptation?: (adaptation: UIAdaptation) => void;
  autoAdjust?: boolean;
}

export function AccessibilityAdapter({ 
  enabled = true,
  adaptationLevel = AdaptationLevel.MODERATE,
  onAccessibilityAdaptation,
  autoAdjust = true
}: AccessibilityAdapterProps) {
  const {
    developerState,
    wellnessMetrics,
    biometricData,
    preferences,
    adaptiveUIEnabled
  } = useDeveloperStore();

  const [currentAdaptations, setCurrentAdaptations] = useState<AccessibilityAdaptation[]>([]);
  const [fatigueLevel, setFatigueLevel] = useState<AccessibilityLevel>(AccessibilityLevel.NONE);
  const [stressLevel, setStressLevel] = useState<AccessibilityLevel>(AccessibilityLevel.NONE);
  const adaptationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Determines accessibility level based on metric value
   */
  const determineAccessibilityLevel = useCallback((value: number): AccessibilityLevel => {
    if (value < 30) return AccessibilityLevel.NONE;
    if (value < 50) return AccessibilityLevel.MILD;
    if (value < 70) return AccessibilityLevel.MODERATE;
    if (value < 85) return AccessibilityLevel.HIGH;
    return AccessibilityLevel.SEVERE;
  }, []);

  /**
   * Generates fatigue compensation adaptations
   */
  const generateFatigueCompensation = useCallback((level: AccessibilityLevel): FatigueCompensation => {
    const baseConfig = {
      fontSize: 1,
      lineHeight: 1.5,
      contrast: 1,
      brightness: 1,
      colorSaturation: 1,
      animationSpeed: 1,
      transitionDuration: 300,
      blinkReduction: false,
      focusIndicatorSize: 1,
      clickTargetSize: 1
    };

    switch (level) {
      case AccessibilityLevel.MILD:
        return {
          ...baseConfig,
          fontSize: 1.1,
          lineHeight: 1.6,
          contrast: 1.1,
          brightness: 1.05,
          animationSpeed: 0.8,
          focusIndicatorSize: 1.1
        };
      
      case AccessibilityLevel.MODERATE:
        return {
          ...baseConfig,
          fontSize: 1.2,
          lineHeight: 1.7,
          contrast: 1.3,
          brightness: 1.1,
          colorSaturation: 0.9,
          animationSpeed: 0.6,
          transitionDuration: 500,
          blinkReduction: true,
          focusIndicatorSize: 1.2,
          clickTargetSize: 1.1
        };
      
      case AccessibilityLevel.HIGH:
        return {
          ...baseConfig,
          fontSize: 1.4,
          lineHeight: 1.8,
          contrast: 1.5,
          brightness: 1.15,
          colorSaturation: 0.8,
          animationSpeed: 0.4,
          transitionDuration: 700,
          blinkReduction: true,
          focusIndicatorSize: 1.3,
          clickTargetSize: 1.2
        };
      
      case AccessibilityLevel.SEVERE:
        return {
          ...baseConfig,
          fontSize: 1.6,
          lineHeight: 2.0,
          contrast: 2.0,
          brightness: 1.2,
          colorSaturation: 0.6,
          animationSpeed: 0.2,
          transitionDuration: 1000,
          blinkReduction: true,
          focusIndicatorSize: 1.5,
          clickTargetSize: 1.4
        };
      
      default:
        return baseConfig;
    }
  }, []);

  /**
   * Generates stress reduction configuration
   */
  const generateStressReduction = useCallback((level: AccessibilityLevel): StressReductionConfig => {
    const baseConfig = {
      colorTemperature: 6500, // Neutral white
      backgroundOpacity: 1,
      borderSoftness: 0,
      shadowIntensity: 1,
      motionReduction: false,
      soundSuppression: false,
      notificationReduction: false,
      breathingGuideEnabled: false,
      calmingColorsEnabled: false,
      clutterReduction: false,
      distractionBlocking: false
    };

    switch (level) {
      case AccessibilityLevel.MILD:
        return {
          ...baseConfig,
          colorTemperature: 5500, // Slightly warm
          borderSoftness: 2,
          shadowIntensity: 0.8,
          notificationReduction: true
        };
      
      case AccessibilityLevel.MODERATE:
        return {
          ...baseConfig,
          colorTemperature: 4500, // Warm
          backgroundOpacity: 0.95,
          borderSoftness: 4,
          shadowIntensity: 0.6,
          motionReduction: true,
          notificationReduction: true,
          breathingGuideEnabled: true,
          calmingColorsEnabled: true,
          clutterReduction: true
        };
      
      case AccessibilityLevel.HIGH:
        return {
          ...baseConfig,
          colorTemperature: 4000, // Very warm
          backgroundOpacity: 0.9,
          borderSoftness: 6,
          shadowIntensity: 0.4,
          motionReduction: true,
          soundSuppression: true,
          notificationReduction: true,
          breathingGuideEnabled: true,
          calmingColorsEnabled: true,
          clutterReduction: true,
          distractionBlocking: true
        };
      
      case AccessibilityLevel.SEVERE:
        return {
          ...baseConfig,
          colorTemperature: 3500, // Extra warm
          backgroundOpacity: 0.85,
          borderSoftness: 8,
          shadowIntensity: 0.2,
          motionReduction: true,
          soundSuppression: true,
          notificationReduction: true,
          breathingGuideEnabled: true,
          calmingColorsEnabled: true,
          clutterReduction: true,
          distractionBlocking: true
        };
      
      default:
        return baseConfig;
    }
  }, []);

  /**
   * Generates visual adjustments based on fatigue and stress
   */
  const generateVisualAdjustments = useCallback((
    fatigueCompensation: FatigueCompensation,
    stressReduction: StressReductionConfig
  ): VisualAdjustment => {
    return {
      fontSize: fatigueCompensation.fontSize,
      lineHeight: fatigueCompensation.lineHeight,
      contrast: fatigueCompensation.contrast,
      brightness: fatigueCompensation.brightness,
      colorTemperature: stressReduction.colorTemperature,
      saturation: fatigueCompensation.colorSaturation,
      backgroundOpacity: stressReduction.backgroundOpacity,
      borderRadius: stressReduction.borderSoftness,
      shadowIntensity: stressReduction.shadowIntensity,
      blinkReduction: fatigueCompensation.blinkReduction,
      motionReduction: stressReduction.motionReduction,
      calmingColors: stressReduction.calmingColorsEnabled
    };
  }, []);

  /**
   * Generates interaction adjustments
   */
  const generateInteractionAdjustments = useCallback((
    fatigueCompensation: FatigueCompensation,
    stressReduction: StressReductionConfig
  ): InteractionAdjustment => {
    return {
      clickTargetSize: fatigueCompensation.clickTargetSize,
      focusIndicatorSize: fatigueCompensation.focusIndicatorSize,
      transitionDuration: fatigueCompensation.transitionDuration,
      animationSpeed: fatigueCompensation.animationSpeed,
      doubleClickTolerance: Math.max(500, fatigueCompensation.transitionDuration),
      hoverDelay: Math.min(100, fatigueCompensation.transitionDuration / 3),
      gestureSize: fatigueCompensation.clickTargetSize,
      soundFeedback: !stressReduction.soundSuppression,
      hapticFeedback: true,
      keyboardNavigation: true
    };
  }, []);

  /**
   * Generates cognitive support features
   */
  const generateCognitiveSupport = useCallback((
    fatigueLevel: AccessibilityLevel,
    stressLevel: AccessibilityLevel
  ): CognitiveSupport => {
    const maxLevel = Math.max(
      Object.values(AccessibilityLevel).indexOf(fatigueLevel),
      Object.values(AccessibilityLevel).indexOf(stressLevel)
    );

    return {
      simplifiedNavigation: maxLevel >= 2, // MODERATE or higher
      reducedChoices: maxLevel >= 3, // HIGH or higher
      contextualHelp: maxLevel >= 1, // MILD or higher
      progressIndicators: maxLevel >= 1,
      confirmationDialogs: maxLevel >= 2,
      undoFunctionality: maxLevel >= 1,
      autoSave: maxLevel >= 2,
      voiceInstructions: maxLevel >= 3,
      memoryAids: maxLevel >= 2,
      taskBreakdown: maxLevel >= 3
    };
  }, []);

  /**
   * Creates accessibility adaptation based on current state
   */
  const createAccessibilityAdaptation = useCallback((): AccessibilityAdaptation | null => {
    if (!enabled || !adaptiveUIEnabled) return null;

    const fatigue = determineAccessibilityLevel(wellnessMetrics.mentalFatigue);
    const stress = determineAccessibilityLevel(developerState.stressLevel);

    // Only adapt if there's a significant accessibility need
    if (fatigue === AccessibilityLevel.NONE && stress === AccessibilityLevel.NONE) {
      return null;
    }

    const fatigueCompensation = generateFatigueCompensation(fatigue);
    const stressReduction = generateStressReduction(stress);
    const visualAdjustments = generateVisualAdjustments(fatigueCompensation, stressReduction);
    const interactionAdjustments = generateInteractionAdjustments(fatigueCompensation, stressReduction);
    const cognitiveSupport = generateCognitiveSupport(fatigue, stress);

    return {
      id: `accessibility_${Date.now()}`,
      timestamp: new Date(),
      fatigueLevel: fatigue,
      stressLevel: stress,
      visualAdjustments,
      interactionAdjustments,
      cognitiveSupport,
      audioAdjustments: {
        volumeReduction: stressReduction.soundSuppression ? 0.5 : 1,
        frequencyFiltering: stress !== AccessibilityLevel.NONE,
        spatialAudioReduction: stress >= AccessibilityLevel.MODERATE,
        notificationSounds: !stressReduction.notificationReduction
      },
      duration: 300000, // 5 minutes
      reversible: true,
      effectiveness: 0.8,
      userSatisfaction: 0.0 // Will be updated based on feedback
    };
  }, [
    enabled,
    adaptiveUIEnabled,
    wellnessMetrics.mentalFatigue,
    developerState.stressLevel,
    determineAccessibilityLevel,
    generateFatigueCompensation,
    generateStressReduction,
    generateVisualAdjustments,
    generateInteractionAdjustments,
    generateCognitiveSupport
  ]);

  /**
   * Applies accessibility adaptations to the UI
   */
  const applyAccessibilityAdaptations = useCallback(async (adaptation: AccessibilityAdaptation) => {
    if (!adaptation) return;

    const { visualAdjustments, interactionAdjustments, cognitiveSupport } = adaptation;

    // Create UI adaptation for visual adjustments
    const visualUIAdaptation: UIAdaptation = {
      id: `${adaptation.id}_visual`,
      type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
      target: {
        componentId: 'root',
        componentType: 'html'
      },
      modification: {
        cssChanges: {
          '--accessibility-font-size': `${visualAdjustments.fontSize}em`,
          '--accessibility-line-height': visualAdjustments.lineHeight.toString(),
          '--accessibility-contrast': visualAdjustments.contrast.toString(),
          '--accessibility-brightness': visualAdjustments.brightness.toString(),
          '--accessibility-color-temperature': `${visualAdjustments.colorTemperature}K`,
          '--accessibility-saturation': visualAdjustments.saturation.toString(),
          '--accessibility-bg-opacity': visualAdjustments.backgroundOpacity.toString(),
          '--accessibility-border-radius': `${visualAdjustments.borderRadius}px`,
          '--accessibility-shadow-intensity': visualAdjustments.shadowIntensity.toString(),
          '--accessibility-motion-reduction': visualAdjustments.motionReduction ? 'reduce' : 'no-preference',
          'filter': `contrast(${visualAdjustments.contrast}) brightness(${visualAdjustments.brightness}) saturate(${visualAdjustments.saturation})`
        }
      },
      duration: adaptation.duration,
      reversible: adaptation.reversible,
      trigger: {
        combinationOperator: 'AND'
      },
      timestamp: new Date()
    };

    // Create UI adaptation for interaction adjustments
    const interactionUIAdaptation: UIAdaptation = {
      id: `${adaptation.id}_interaction`,
      type: AdaptationType.INTERACTION_MODIFICATION,
      target: {
        componentId: 'root',
        componentType: 'html'
      },
      modification: {
        cssChanges: {
          '--accessibility-click-target-size': `${interactionAdjustments.clickTargetSize}em`,
          '--accessibility-focus-indicator': `${interactionAdjustments.focusIndicatorSize}em`,
          '--accessibility-transition-duration': `${interactionAdjustments.transitionDuration}ms`,
          '--accessibility-animation-speed': interactionAdjustments.animationSpeed.toString(),
          '--accessibility-hover-delay': `${interactionAdjustments.hoverDelay}ms`
        },
        properties: {
          accessibilityEnhanced: true,
          cognitiveSupport,
          doubleClickTolerance: interactionAdjustments.doubleClickTolerance
        }
      },
      duration: adaptation.duration,
      reversible: adaptation.reversible,
      trigger: {
        combinationOperator: 'AND'
      },
      timestamp: new Date()
    };

    // Apply adaptations
    onAccessibilityAdaptation?.(visualUIAdaptation);
    onAccessibilityAdaptation?.(interactionUIAdaptation);

    // Update current adaptations
    setCurrentAdaptations(prev => [...prev.filter(a => a.id !== adaptation.id), adaptation]);
  }, [onAccessibilityAdaptation]);

  /**
   * Monitors accessibility needs and applies adaptations
   */
  const monitorAndAdapt = useCallback(() => {
    if (!autoAdjust || !enabled) return;

    const newFatigueLevel = determineAccessibilityLevel(wellnessMetrics.mentalFatigue);
    const newStressLevel = determineAccessibilityLevel(developerState.stressLevel);

    // Check if adaptation is needed
    const needsAdaptation = 
      newFatigueLevel !== fatigueLevel || 
      newStressLevel !== stressLevel ||
      (newFatigueLevel !== AccessibilityLevel.NONE || newStressLevel !== AccessibilityLevel.NONE);

    if (needsAdaptation) {
      setFatigueLevel(newFatigueLevel);
      setStressLevel(newStressLevel);

      // Clear existing timeout
      if (adaptationTimeoutRef.current) {
        clearTimeout(adaptationTimeoutRef.current);
      }

      // Debounce adaptations to prevent excessive changes
      adaptationTimeoutRef.current = setTimeout(() => {
        const adaptation = createAccessibilityAdaptation();
        if (adaptation) {
          applyAccessibilityAdaptations(adaptation);
        }
      }, 2000); // 2 second debounce
    }
  }, [
    autoAdjust,
    enabled,
    wellnessMetrics.mentalFatigue,
    developerState.stressLevel,
    fatigueLevel,
    stressLevel,
    determineAccessibilityLevel,
    createAccessibilityAdaptation,
    applyAccessibilityAdaptations
  ]);

  /**
   * Gets current accessibility recommendations
   */
  const getAccessibilityRecommendations = useCallback(() => {
    const recommendations: string[] = [];
    
    if (fatigueLevel >= AccessibilityLevel.MODERATE) {
      recommendations.push('Consider taking a break to reduce eye strain');
      recommendations.push('Adjust your monitor brightness and distance');
    }
    
    if (stressLevel >= AccessibilityLevel.MODERATE) {
      recommendations.push('Try the breathing exercise to reduce stress');
      recommendations.push('Consider switching to a calmer work environment');
    }
    
    if (fatigueLevel >= AccessibilityLevel.HIGH) {
      recommendations.push('Large text and high contrast have been enabled');
      recommendations.push('Animation speed has been reduced for comfort');
    }
    
    if (stressLevel >= AccessibilityLevel.HIGH) {
      recommendations.push('Distracting elements have been minimized');
      recommendations.push('Warm color temperature has been applied');
    }

    return recommendations;
  }, [fatigueLevel, stressLevel]);

  // Effect to monitor and adapt
  useEffect(() => {
    monitorAndAdapt();
  }, [monitorAndAdapt]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (adaptationTimeoutRef.current) {
        clearTimeout(adaptationTimeoutRef.current);
      }
    };
  }, []);

  // This component only manages logic, no rendering
  return null;
}

// Helper hook for components to access accessibility state
export function useAccessibilityState() {
  const { wellnessMetrics, developerState } = useDeveloperStore();
  
  const fatigue = React.useMemo(() => {
    const value = wellnessMetrics.mentalFatigue;
    if (value < 30) return AccessibilityLevel.NONE;
    if (value < 50) return AccessibilityLevel.MILD;
    if (value < 70) return AccessibilityLevel.MODERATE;
    if (value < 85) return AccessibilityLevel.HIGH;
    return AccessibilityLevel.SEVERE;
  }, [wellnessMetrics.mentalFatigue]);
  
  const stress = React.useMemo(() => {
    const value = developerState.stressLevel;
    if (value < 30) return AccessibilityLevel.NONE;
    if (value < 50) return AccessibilityLevel.MILD;
    if (value < 70) return AccessibilityLevel.MODERATE;
    if (value < 85) return AccessibilityLevel.HIGH;
    return AccessibilityLevel.SEVERE;
  }, [developerState.stressLevel]);

  return {
    fatigueLevel: fatigue,
    stressLevel: stress,
    needsAccessibilitySupport: fatigue !== AccessibilityLevel.NONE || stress !== AccessibilityLevel.NONE,
    accessibilityLevel: Math.max(
      Object.values(AccessibilityLevel).indexOf(fatigue),
      Object.values(AccessibilityLevel).indexOf(stress)
    )
  };
}

export default AccessibilityAdapter;