'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import {
  FlowStateLevel,
  ActivityType,
  AmbientConfig,
  AuraConfig,
  BreathingConfig,
  ProgressConfig,
  GradientDirection
} from '@/types';

interface AmbientInterfaceProps {
  enabled?: boolean;
  config?: Partial<AmbientConfig>;
}

export function AmbientInterface({ enabled = true, config }: AmbientInterfaceProps) {
  const { 
    developerState, 
    wellnessMetrics, 
    productivityMetrics,
    adaptiveUIEnabled 
  } = useDeveloperStore();

  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [progressMetrics, setProgressMetrics] = useState({
    focus: 0,
    productivity: 0,
    wellness: 0
  });

  // Default ambient configuration
  const defaultConfig: AmbientConfig = {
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
      pulseRate: 60,
      gradientDirection: GradientDirection.RADIAL,
      blendMode: 'multiply'
    },
    breathingGuide: {
      showBreathingGuide: true,
      breathingRate: 4, // breaths per minute
      visualStyle: 'subtle',
      synchronizeWithFlowState: true,
      position: 'corner'
    },
    progressVisualizations: {
      showProgress: true,
      style: 'ambient',
      metrics: ['focus', 'productivity', 'wellness'],
      updateFrequency: 30000 // 30 seconds
    },
    environmentalCues: {
      ambientLighting: true,
      soundCues: false,
      hapticFeedback: false,
      temperatureIndication: false
    }
  };

  const ambientConfig = { ...defaultConfig, ...config };

  /**
   * Flow State Aura Component
   */
  const FlowStateAura = () => {
    const auraConfig = ambientConfig.flowStateAura;
    
    if (!auraConfig.enabled || !enabled || !adaptiveUIEnabled) return null;

    const currentColor = auraConfig.flowStateColors[developerState.flowState];
    const intensity = auraConfig.intensity;
    
    // Adjust intensity based on flow state
    let adjustedIntensity = intensity;
    switch (developerState.flowState) {
      case FlowStateLevel.PEAK_FLOW:
        adjustedIntensity = intensity * 1.2;
        break;
      case FlowStateLevel.FLOW:
        adjustedIntensity = intensity * 1.0;
        break;
      case FlowStateLevel.DEEP_FOCUS:
        adjustedIntensity = intensity * 0.8;
        break;
      case FlowStateLevel.FOCUSED:
        adjustedIntensity = intensity * 0.6;
        break;
      case FlowStateLevel.DISTRACTED:
        adjustedIntensity = intensity * 0.3;
        break;
    }

    return (
      <motion.div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${currentColor}${Math.round(adjustedIntensity * 255).toString(16).padStart(2, '0')}, transparent 70%)`,
          mixBlendMode: auraConfig.blendMode as any
        }}
        animate={{
          opacity: [adjustedIntensity * 0.5, adjustedIntensity, adjustedIntensity * 0.5]
        }}
        transition={{
          duration: auraConfig.pulseRate / 1000,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    );
  };

  /**
   * Breathing Guide Component
   */
  const BreathingGuide = () => {
    const breathingConfig = ambientConfig.breathingGuide;
    
    if (!breathingConfig.showBreathingGuide || !enabled || !adaptiveUIEnabled) return null;

    // Only show for distracted or stressed states
    const shouldShow = developerState.flowState === FlowStateLevel.DISTRACTED || 
                      developerState.stressLevel > 60 ||
                      wellnessMetrics.mentalFatigue > 70;

    if (!shouldShow) return null;

    // Calculate breathing rate based on flow state
    let breathingRate = breathingConfig.breathingRate;
    if (breathingConfig.synchronizeWithFlowState) {
      switch (developerState.flowState) {
        case FlowStateLevel.DISTRACTED:
          breathingRate = 6; // Slower for calming
          break;
        case FlowStateLevel.FOCUSED:
          breathingRate = 4;
          break;
        default:
          breathingRate = 4;
      }
    }

    const cycleDuration = 60 / breathingRate; // seconds per breath cycle
    const inhaleTime = cycleDuration * 0.4;
    const holdTime = cycleDuration * 0.2;
    const exhaleTime = cycleDuration * 0.4;

    const positionClasses = {
      corner: 'top-4 right-4',
      center: 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2',
      edge: 'top-1/2 right-4 transform -translate-y-1/2'
    };

    const styleClasses = {
      subtle: 'opacity-40 w-16 h-16',
      prominent: 'opacity-80 w-24 h-24',
      minimal: 'opacity-20 w-12 h-12'
    };

    return (
      <motion.div
        className={`fixed ${positionClasses[breathingConfig.position]} ${styleClasses[breathingConfig.visualStyle]} z-50`}
      >
        <motion.div
          className="w-full h-full rounded-full border-2 border-blue-400 flex items-center justify-center"
          animate={{
            scale: breathingPhase === 'inhale' ? 1.2 : breathingPhase === 'exhale' ? 0.8 : 1,
            borderColor: breathingPhase === 'inhale' ? '#3B82F6' : breathingPhase === 'exhale' ? '#06B6D4' : '#60A5FA'
          }}
          transition={{
            duration: breathingPhase === 'inhale' ? inhaleTime : breathingPhase === 'exhale' ? exhaleTime : holdTime,
            ease: "easeInOut"
          }}
        >
          <div className="text-xs font-medium text-blue-600 text-center">
            {breathingPhase === 'inhale' ? 'In' : breathingPhase === 'exhale' ? 'Out' : 'Hold'}
          </div>
        </motion.div>
      </motion.div>
    );
  };

  /**
   * Progress Visualizations Component
   */
  const ProgressVisualizations = () => {
    const progressConfig = ambientConfig.progressVisualizations;
    
    if (!progressConfig.showProgress || !enabled || !adaptiveUIEnabled) return null;

    return (
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-40">
        <div className="flex space-x-4">
          {progressConfig.metrics.includes('focus') && (
            <ProgressIndicator
              label="Focus"
              value={developerState.focusLevel}
              color="#3B82F6"
              style={progressConfig.style}
            />
          )}
          {progressConfig.metrics.includes('productivity') && (
            <ProgressIndicator
              label="Productivity"
              value={productivityMetrics.codeQualityScore}
              color="#10B981"
              style={progressConfig.style}
            />
          )}
          {progressConfig.metrics.includes('wellness') && (
            <ProgressIndicator
              label="Wellness"
              value={100 - wellnessMetrics.mentalFatigue}
              color="#F59E0B"
              style={progressConfig.style}
            />
          )}
        </div>
      </div>
    );
  };

  /**
   * Individual Progress Indicator
   */
  const ProgressIndicator = ({ 
    label, 
    value, 
    color, 
    style 
  }: { 
    label: string; 
    value: number; 
    color: string; 
    style: 'linear' | 'circular' | 'ambient'; 
  }) => {
    if (style === 'ambient') {
      return (
        <motion.div
          className="w-3 h-16 bg-gray-200 rounded-full overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
        >
          <motion.div
            className="w-full rounded-full"
            style={{ backgroundColor: color }}
            initial={{ height: '0%' }}
            animate={{ height: `${value}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </motion.div>
      );
    }

    if (style === 'circular') {
      const circumference = 2 * Math.PI * 20;
      const strokeDasharray = circumference;
      const strokeDashoffset = circumference - (value / 100) * circumference;

      return (
        <div className="relative w-12 h-12">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke="#E5E7EB"
              strokeWidth="3"
              fill="transparent"
            />
            <motion.circle
              cx="24"
              cy="24"
              r="20"
              stroke={color}
              strokeWidth="3"
              fill="transparent"
              strokeDasharray={strokeDasharray}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-medium">{Math.round(value)}</span>
          </div>
        </div>
      );
    }

    // Linear style
    return (
      <div className="flex flex-col items-center space-y-1">
        <span className="text-xs text-gray-600">{label}</span>
        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: color }}
            initial={{ width: '0%' }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <span className="text-xs font-medium">{Math.round(value)}%</span>
      </div>
    );
  };

  /**
   * Ambient Particles Component
   */
  const AmbientParticles = () => {
    if (!enabled || !adaptiveUIEnabled) return null;

    // Only show particles during flow states
    const shouldShow = [FlowStateLevel.FLOW, FlowStateLevel.PEAK_FLOW].includes(developerState.flowState);
    
    if (!shouldShow) return null;

    const particleCount = developerState.flowState === FlowStateLevel.PEAK_FLOW ? 20 : 10;
    const particles = Array.from({ length: particleCount }, (_, i) => i);

    return (
      <div className="fixed inset-0 pointer-events-none z-10">
        {particles.map((particle) => (
          <motion.div
            key={particle}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20"
            initial={{
              x: Math.random() * window.innerWidth,
              y: window.innerHeight + 10,
              opacity: 0
            }}
            animate={{
              y: -10,
              opacity: [0, 0.6, 0],
              x: Math.random() * window.innerWidth
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "linear"
            }}
          />
        ))}
      </div>
    );
  };

  /**
   * Environmental Cues Component
   */
  const EnvironmentalCues = () => {
    const envConfig = ambientConfig.environmentalCues;
    
    if (!enabled || !adaptiveUIEnabled) return null;

    return (
      <div className="fixed top-4 left-4 z-50">
        {/* Activity indicator */}
        <motion.div
          className="flex items-center space-x-2 bg-black/20 backdrop-blur-sm rounded-lg px-3 py-1"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div 
            className="w-2 h-2 rounded-full"
            style={{ 
              backgroundColor: ambientConfig.flowStateAura.flowStateColors[developerState.flowState]
            }}
          />
          <span className="text-xs text-white/80 capitalize">
            {developerState.currentActivity.replace('_', ' ')}
          </span>
        </motion.div>
      </div>
    );
  };

  // Breathing cycle management
  useEffect(() => {
    if (!ambientConfig.breathingGuide.showBreathingGuide) return;

    const breathingRate = ambientConfig.breathingGuide.breathingRate;
    const cycleDuration = (60 / breathingRate) * 1000; // ms per breath cycle
    const inhaleTime = cycleDuration * 0.4;
    const holdTime = cycleDuration * 0.2;
    const exhaleTime = cycleDuration * 0.4;

    const runBreathingCycle = () => {
      setBreathingPhase('inhale');
      
      setTimeout(() => {
        setBreathingPhase('hold');
        
        setTimeout(() => {
          setBreathingPhase('exhale');
          
          setTimeout(() => {
            runBreathingCycle();
          }, exhaleTime);
        }, holdTime);
      }, inhaleTime);
    };

    runBreathingCycle();
  }, [ambientConfig.breathingGuide]);

  // Progress metrics update
  useEffect(() => {
    const updateProgress = () => {
      setProgressMetrics({
        focus: developerState.focusLevel,
        productivity: productivityMetrics.codeQualityScore,
        wellness: 100 - wellnessMetrics.mentalFatigue
      });
    };

    updateProgress();
    const interval = setInterval(updateProgress, ambientConfig.progressVisualizations.updateFrequency);

    return () => clearInterval(interval);
  }, [
    developerState.focusLevel,
    productivityMetrics.codeQualityScore,
    wellnessMetrics.mentalFatigue,
    ambientConfig.progressVisualizations.updateFrequency
  ]);

  if (!enabled || !adaptiveUIEnabled) return null;

  return (
    <>
      <FlowStateAura />
      <BreathingGuide />
      <ProgressVisualizations />
      <AmbientParticles />
      <EnvironmentalCues />
    </>
  );
}

export default AmbientInterface;