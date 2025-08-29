'use client';

import React, { useEffect, useCallback, useState } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import {
  FlowStateLevel,
  PostureAlert,
  AdaptiveTheme,
  AdaptiveColorScheme,
  FlowStateColorMapping,
  BiometricColorMapping,
  FatigueStyling,
  AccessibilityStyling,
  TypographyConfig,
  AnimationConfig
} from '@/types';

interface AdaptiveThemeProviderProps {
  children: React.ReactNode;
  enabled?: boolean;
}

export function AdaptiveThemeProvider({ children, enabled = true }: AdaptiveThemeProviderProps) {
  const { 
    developerState, 
    biometricData, 
    wellnessMetrics, 
    preferences,
    adaptiveUIEnabled 
  } = useDeveloperStore();

  const [currentTheme, setCurrentTheme] = useState<AdaptiveTheme | null>(null);

  /**
   * Flow state color mappings
   */
  const flowStateColors: FlowStateColorMapping = {
    [FlowStateLevel.PEAK_FLOW]: {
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
    },
    [FlowStateLevel.FLOW]: {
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
    [FlowStateLevel.DEEP_FOCUS]: {
      primary: '#059669',
      secondary: '#047857',
      accent: '#0D9488',
      background: '#064E3B',
      surface: '#065F46',
      text: '#D1FAE5',
      textSecondary: '#A7F3D0',
      border: '#047857',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6'
    },
    [FlowStateLevel.FOCUSED]: {
      primary: '#0EA5E9',
      secondary: '#0284C7',
      accent: '#06B6D4',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#0F172A',
      textSecondary: '#475569',
      border: '#E2E8F0',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6'
    },
    [FlowStateLevel.DISTRACTED]: {
      primary: '#F59E0B',
      secondary: '#F97316',
      accent: '#FB923C',
      background: '#FEF3C7',
      surface: '#FEF9E7',
      text: '#92400E',
      textSecondary: '#B45309',
      border: '#F3E8C4',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6'
    }
  };

  /**
   * Biometric color mappings
   */
  const biometricColors: BiometricColorMapping = {
    posture: {
      [PostureAlert.GOOD]: '#10B981',
      [PostureAlert.CAUTION]: '#F59E0B',
      [PostureAlert.WARNING]: '#F97316',
      [PostureAlert.CRITICAL]: '#EF4444'
    },
    fatigue: {
      low: '#10B981',
      medium: '#F59E0B',
      high: '#F97316',
      critical: '#EF4444'
    },
    stress: {
      low: '#10B981',
      medium: '#F59E0B',
      high: '#F97316',
      critical: '#EF4444'
    }
  };

  /**
   * Fatigue-specific styling
   */
  const fatigueStyling: FatigueStyling = {
    lowFatigue: flowStateColors[FlowStateLevel.FOCUSED],
    mediumFatigue: {
      primary: '#6B7280',
      secondary: '#9CA3AF',
      accent: '#D1D5DB',
      background: '#F9FAFB',
      surface: '#FFFFFF',
      text: '#111827',
      textSecondary: '#374151',
      border: '#D1D5DB',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6'
    },
    highFatigue: {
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
    }
  };

  /**
   * Accessibility styling
   */
  const accessibilityStyling: AccessibilityStyling = {
    highContrast: fatigueStyling.highFatigue,
    largeText: {
      baseFontSize: 18,
      lineHeight: 1.8,
      fontWeight: 500,
      letterSpacing: 0.02,
      headingSizes: [36, 32, 28, 24, 20, 18]
    },
    reducedMotion: {
      enabled: false,
      duration: 0,
      easing: 'linear',
      reducedMotion: true
    },
    simplifiedUI: {
      chrome: 'minimal',
      spacing: 'spacious',
      density: 'low',
      animations: false,
      transparency: 100
    }
  };

  /**
   * Calculates adaptive theme based on current state
   */
  const calculateAdaptiveTheme = useCallback((): AdaptiveTheme => {
    const baseTheme = preferences.ui.theme === 'adaptive' ? 'auto' : preferences.ui.theme;
    
    // Determine primary color scheme based on flow state
    let primaryColorScheme = flowStateColors[developerState.flowState];
    
    // Apply fatigue compensation
    const fatigueLevel = wellnessMetrics.mentalFatigue;
    if (fatigueLevel > 70) {
      primaryColorScheme = fatigueStyling.highFatigue;
    } else if (fatigueLevel > 50) {
      primaryColorScheme = fatigueStyling.mediumFatigue;
    }
    
    // Apply accessibility adjustments for eye strain
    if (wellnessMetrics.eyeStrainLevel > 80) {
      primaryColorScheme = accessibilityStyling.highContrast;
    }
    
    // Calculate dynamic properties
    const dynamicProperties = {
      contrast: Math.min(1 + (fatigueLevel / 100), 2), // Increase contrast with fatigue
      fontSize: Math.max(12, 14 + (fatigueLevel > 70 ? 4 : 0)), // Larger text when fatigued
      spacing: 1 + (developerState.stressLevel / 200), // More spacing when stressed
      animation: preferences.ui.animation && fatigueLevel < 60, // Reduce animations when tired
      transparency: Math.max(60, preferences.ui.transparency - (developerState.stressLevel / 5)) // Less transparency when stressed
    };
    
    return {
      baseTheme,
      adaptiveElements: {
        flowStateColors,
        biometricIndicators: biometricColors,
        fatigueMitigation: fatigueStyling,
        accessibilityEnhancements: accessibilityStyling
      },
      dynamicProperties
    };
  }, [
    preferences.ui,
    developerState.flowState,
    developerState.stressLevel,
    wellnessMetrics.mentalFatigue,
    wellnessMetrics.eyeStrainLevel,
    flowStateColors,
    biometricColors,
    fatigueStyling,
    accessibilityStyling
  ]);

  /**
   * Applies theme to CSS custom properties
   */
  const applyThemeToCSS = useCallback((theme: AdaptiveTheme) => {
    const root = document.documentElement;
    const colorScheme = flowStateColors[developerState.flowState];
    
    // Apply color scheme
    root.style.setProperty('--color-primary', colorScheme.primary);
    root.style.setProperty('--color-secondary', colorScheme.secondary);
    root.style.setProperty('--color-accent', colorScheme.accent);
    root.style.setProperty('--color-background', colorScheme.background);
    root.style.setProperty('--color-surface', colorScheme.surface);
    root.style.setProperty('--color-text', colorScheme.text);
    root.style.setProperty('--color-text-secondary', colorScheme.textSecondary);
    root.style.setProperty('--color-border', colorScheme.border);
    root.style.setProperty('--color-success', colorScheme.success);
    root.style.setProperty('--color-warning', colorScheme.warning);
    root.style.setProperty('--color-error', colorScheme.error);
    root.style.setProperty('--color-info', colorScheme.info);
    
    // Apply dynamic properties
    root.style.setProperty('--dynamic-contrast', theme.dynamicProperties.contrast.toString());
    root.style.setProperty('--dynamic-font-size', `${theme.dynamicProperties.fontSize}px`);
    root.style.setProperty('--dynamic-spacing', theme.dynamicProperties.spacing.toString());
    root.style.setProperty('--dynamic-transparency', `${theme.dynamicProperties.transparency}%`);
    
    // Apply animation settings
    if (!theme.dynamicProperties.animation) {
      root.style.setProperty('--animation-duration', '0ms');
      root.style.setProperty('--transition-duration', '0ms');
    } else {
      root.style.setProperty('--animation-duration', '300ms');
      root.style.setProperty('--transition-duration', '200ms');
    }
    
    // Apply biometric indicators
    if (biometricData?.posture) {
      const postureColor = biometricColors.posture[biometricData.posture.alertLevel];
      root.style.setProperty('--color-posture', postureColor);
    }
    
    // Apply fatigue indicators
    const fatigueLevel = wellnessMetrics.mentalFatigue;
    let fatigueColor = biometricColors.fatigue.low;
    if (fatigueLevel > 80) fatigueColor = biometricColors.fatigue.critical;
    else if (fatigueLevel > 60) fatigueColor = biometricColors.fatigue.high;
    else if (fatigueLevel > 40) fatigueColor = biometricColors.fatigue.medium;
    
    root.style.setProperty('--color-fatigue', fatigueColor);
    
    // Apply stress indicators
    const stressLevel = developerState.stressLevel;
    let stressColor = biometricColors.stress.low;
    if (stressLevel > 80) stressColor = biometricColors.stress.critical;
    else if (stressLevel > 60) stressColor = biometricColors.stress.high;
    else if (stressLevel > 40) stressColor = biometricColors.stress.medium;
    
    root.style.setProperty('--color-stress', stressColor);
    
    // Apply flow state specific adjustments
    switch (developerState.flowState) {
      case FlowStateLevel.PEAK_FLOW:
        root.style.setProperty('--flow-aura-intensity', '0.8');
        root.style.setProperty('--flow-pulse-rate', '60ms');
        break;
      case FlowStateLevel.FLOW:
        root.style.setProperty('--flow-aura-intensity', '0.6');
        root.style.setProperty('--flow-pulse-rate', '80ms');
        break;
      case FlowStateLevel.DEEP_FOCUS:
        root.style.setProperty('--flow-aura-intensity', '0.4');
        root.style.setProperty('--flow-pulse-rate', '100ms');
        break;
      case FlowStateLevel.FOCUSED:
        root.style.setProperty('--flow-aura-intensity', '0.2');
        root.style.setProperty('--flow-pulse-rate', '120ms');
        break;
      case FlowStateLevel.DISTRACTED:
        root.style.setProperty('--flow-aura-intensity', '0.1');
        root.style.setProperty('--flow-pulse-rate', '150ms');
        break;
    }
  }, [
    developerState.flowState,
    developerState.stressLevel,
    wellnessMetrics.mentalFatigue,
    biometricData,
    flowStateColors,
    biometricColors
  ]);

  /**
   * Generates adaptive CSS classes
   */
  const generateAdaptiveClasses = useCallback((theme: AdaptiveTheme): string => {
    const classes = ['adaptive-theme'];
    
    // Flow state class
    classes.push(`flow-${developerState.flowState.replace('_', '-')}`);
    
    // Fatigue level class
    const fatigueLevel = wellnessMetrics.mentalFatigue;
    if (fatigueLevel > 70) classes.push('fatigue-high');
    else if (fatigueLevel > 50) classes.push('fatigue-medium');
    else classes.push('fatigue-low');
    
    // Stress level class
    const stressLevel = developerState.stressLevel;
    if (stressLevel > 70) classes.push('stress-high');
    else if (stressLevel > 50) classes.push('stress-medium');
    else classes.push('stress-low');
    
    // Animation class
    if (!theme.dynamicProperties.animation) {
      classes.push('reduced-motion');
    }
    
    // Accessibility classes
    if (wellnessMetrics.eyeStrainLevel > 70) {
      classes.push('high-contrast');
    }
    
    if (biometricData?.posture?.alertLevel === PostureAlert.WARNING || 
        biometricData?.posture?.alertLevel === PostureAlert.CRITICAL) {
      classes.push('posture-alert');
    }
    
    return classes.join(' ');
  }, [
    developerState.flowState,
    developerState.stressLevel,
    wellnessMetrics.mentalFatigue,
    wellnessMetrics.eyeStrainLevel,
    biometricData
  ]);

  // Effect to update theme when state changes
  useEffect(() => {
    if (!enabled || !adaptiveUIEnabled) return;
    
    const newTheme = calculateAdaptiveTheme();
    setCurrentTheme(newTheme);
    applyThemeToCSS(newTheme);
    
    // Apply body classes
    const bodyClasses = generateAdaptiveClasses(newTheme);
    document.body.className = bodyClasses;
    
  }, [
    enabled,
    adaptiveUIEnabled,
    calculateAdaptiveTheme,
    applyThemeToCSS,
    generateAdaptiveClasses
  ]);

  // Effect to add base CSS custom properties on mount
  useEffect(() => {
    const root = document.documentElement;
    
    // Add base adaptive CSS variables
    root.style.setProperty('--adaptive-enabled', enabled && adaptiveUIEnabled ? '1' : '0');
    
    // Add CSS for adaptive components
    const style = document.createElement('style');
    style.textContent = `
      .adaptive-theme {
        transition: all var(--transition-duration, 200ms) ease-in-out;
      }
      
      .adaptive-theme.reduced-motion,
      .adaptive-theme.reduced-motion * {
        animation-duration: 0ms !important;
        transition-duration: 0ms !important;
      }
      
      .flow-peak-flow {
        filter: contrast(var(--dynamic-contrast, 1)) saturate(1.2);
      }
      
      .flow-flow {
        filter: contrast(var(--dynamic-contrast, 1)) saturate(1.1);
      }
      
      .flow-deep-focus {
        filter: contrast(var(--dynamic-contrast, 1)) saturate(0.9);
      }
      
      .flow-distracted {
        filter: contrast(var(--dynamic-contrast, 1)) saturate(0.8) brightness(1.1);
      }
      
      .fatigue-high {
        font-size: calc(var(--dynamic-font-size, 14px) * 1.2);
        line-height: 1.8;
      }
      
      .stress-high {
        letter-spacing: 0.02em;
        padding: calc(var(--dynamic-spacing, 1) * 1.2em);
      }
      
      .high-contrast {
        filter: contrast(2) brightness(1.1);
      }
      
      .posture-alert {
        border-left: 4px solid var(--color-posture, #f59e0b);
      }
      
      /* Flow aura effects */
      .adaptive-theme::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(
          circle at 50% 50%,
          var(--color-primary) 0%,
          transparent 70%
        );
        opacity: var(--flow-aura-intensity, 0.1);
        pointer-events: none;
        z-index: -1;
        animation: pulse var(--flow-pulse-rate, 120ms) ease-in-out infinite alternate;
      }
      
      @keyframes pulse {
        from { opacity: calc(var(--flow-aura-intensity, 0.1) * 0.8); }
        to { opacity: var(--flow-aura-intensity, 0.1); }
      }
      
      /* Breathing guide */
      .breathing-guide {
        position: fixed;
        top: 20px;
        right: 20px;
        width: 60px;
        height: 60px;
        border: 2px solid var(--color-primary);
        border-radius: 50%;
        opacity: 0.6;
        z-index: 1000;
        animation: breathe 4s ease-in-out infinite;
      }
      
      @keyframes breathe {
        0%, 100% { transform: scale(1); opacity: 0.6; }
        50% { transform: scale(1.2); opacity: 0.8; }
      }
      
      /* Wellness indicators */
      .wellness-indicator {
        position: fixed;
        bottom: 20px;
        left: 20px;
        display: flex;
        gap: 8px;
        z-index: 1000;
      }
      
      .wellness-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        transition: all 300ms ease;
      }
      
      .wellness-dot.fatigue { background-color: var(--color-fatigue); }
      .wellness-dot.stress { background-color: var(--color-stress); }
      .wellness-dot.posture { background-color: var(--color-posture); }
    `;
    
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, [enabled, adaptiveUIEnabled]);

  return (
    <>
      {children}
      
      {/* Breathing guide for distracted state */}
      {enabled && adaptiveUIEnabled && developerState.flowState === FlowStateLevel.DISTRACTED && (
        <div className="breathing-guide" title="Breathing Guide - Follow the rhythm" />
      )}
      
      {/* Wellness indicators */}
      {enabled && adaptiveUIEnabled && (
        <div className="wellness-indicator">
          <div 
            className="wellness-dot fatigue" 
            title={`Mental Fatigue: ${wellnessMetrics.mentalFatigue}%`}
          />
          <div 
            className="wellness-dot stress" 
            title={`Stress Level: ${developerState.stressLevel}%`}
          />
          {biometricData?.posture && (
            <div 
              className="wellness-dot posture" 
              title={`Posture: ${biometricData.posture.alertLevel}`}
            />
          )}
        </div>
      )}
    </>
  );
}

export default AdaptiveThemeProvider;