'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { FlowStateLevel, PostureAlert } from '@/types';
import { flowStateAnalyzer, FlowStateMetrics } from '@/lib/flowStateAlgorithms';
import { formatDuration, getFlowStateColor } from '@/lib/utils';
import { Brain, Timer, Activity, TrendingUp, Zap, Eye, Heart } from 'lucide-react';

interface FlowStateMonitorProps {
  detailed?: boolean;
}

export function FlowStateMonitor({ detailed = false }: FlowStateMonitorProps): React.JSX.Element {
  const { 
    developerState, 
    biometricData, 
    wellnessMetrics, 
    activeSession,
    updateDeveloperState
  } = useDeveloperStore();
  
  const [flowMetrics, setFlowMetrics] = useState<FlowStateMetrics>({
    concentration: 0,
    immersion: 0,
    productivity: 0,
    cognitive_load: 0,
    emotional_state: 0,
    temporal_perception: 0
  });

  const [realTimeInsights, setRealTimeInsights] = useState<string[]>([]);

  // Calculate flow metrics using advanced algorithms
  useEffect(() => {
    const calculateMetrics = () => {
      // Handle null biometric data
      const safeBiometricData = biometricData || {
        posture: { spinalAlignment: 70, shoulderLevel: 70, headPosition: 70, alertLevel: PostureAlert.GOOD },
        keyboardDynamics: { typingSpeed: 50, rhythm: 50, pressure: 50, consistency: 50 },
        mouseMovement: { velocity: 50, acceleration: 50, jitter: 20, precision: 70 }
      };
      
      const metrics = flowStateAnalyzer.calculateFlowMetrics(
        safeBiometricData,
        wellnessMetrics,
        developerState
      );
      
      setFlowMetrics(metrics);
      
      // Update flow level based on metrics  
      const newFlowLevel = flowStateAnalyzer.determineFlowLevel(metrics);
      
      if (newFlowLevel !== developerState.flowState) {
        updateDeveloperState({ flowState: newFlowLevel });
      }
      
      // Add metrics to historical data
      flowStateAnalyzer.addMetrics(metrics);
      
      // Get personalized insights
      const insights = flowStateAnalyzer.getPersonalizedInsights();
      setRealTimeInsights(insights);
    };

    // Calculate metrics every 10 seconds
    const interval = setInterval(calculateMetrics, 10000);
    calculateMetrics(); // Initial calculation

    return () => clearInterval(interval);
  }, [biometricData, wellnessMetrics, developerState, updateDeveloperState]);

  const getFlowStateText = (state: FlowStateLevel) => {
    switch (state) {
      case FlowStateLevel.PEAK_FLOW:
        return { text: 'Peak Flow', description: "You're in the zone! Maximum productivity and creativity." };
      case FlowStateLevel.FLOW:
        return { text: 'Deep Flow', description: "Deep focus achieved. You're performing at your best." };
      case FlowStateLevel.DEEP_FOCUS:
        return { text: 'Deep Focus', description: 'Good concentration. You are making solid progress.' };
      case FlowStateLevel.FOCUSED:
        return { text: 'Focused', description: 'Moderately focused. Room for improvement.' };
      default:
        return { text: 'Distracted', description: 'Attention is scattered. Consider taking a break.' };
    }
  };

  const sessionDuration = Date.now() - developerState.codingSessionStart.getTime();
  const flowStateInfo = getFlowStateText(developerState.flowState);
  const flowColor = getFlowStateColor(developerState.flowState);

  const MetricCard = ({ icon: Icon, label, value, color }: {
    icon: any;
    label: string;
    value: number;
    color: string;
  }) => (
    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
      <div className="flex items-center space-x-2">
        <Icon className="w-4 h-4" style={{ color }} />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="w-16 h-2 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
          <motion.div
            className="h-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 w-8">
          {Math.round(value)}%
        </span>
      </div>
    </div>
  );

  const FlowRing = ({ size = 120 }: { size?: number }) => {
    const radius = (size - 16) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeWidth = 6;
    const flowProgress = (flowMetrics.concentration + flowMetrics.immersion + flowMetrics.productivity) / 3;
    const strokeDashoffset = circumference - (flowProgress / 100) * circumference;

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-slate-200 dark:text-slate-700"
          />
          
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={flowColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className="filter drop-shadow-sm"
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">
              {Math.round(flowProgress)}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Flow</div>
          </div>
        </div>
      </div>
    );
  };

  if (!detailed) {
    return (
      <motion.div
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl"
        whileHover={{ scale: 1.02, y: -2 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Flow State
          </h3>
          <Brain className="w-5 h-5 text-slate-500" />
        </div>
        
        <div className="flex items-center justify-center mb-4">
          <FlowRing size={100} />
        </div>
        
        <div className="text-center">
          <div 
            className="text-sm font-medium mb-1"
            style={{ color: flowColor }}
          >
            {flowStateInfo.text}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">
            {flowStateInfo.description}
          </div>
        </div>
        
        {activeSession && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-600">
            <div className="flex items-center justify-center space-x-2 text-xs text-slate-500">
              <Timer className="w-3 h-3" />
              <span>Session: {formatDuration(sessionDuration)}</span>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl"
      whileHover={{ scale: 1.01, y: -1 }}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          Flow State Analysis
        </h3>
        <Brain className="w-6 h-6 text-slate-500" />
      </div>
      
      <div className="grid grid-cols-2 gap-6">
        <div className="flex justify-center">
          <FlowRing size={140} />
        </div>
        
        <div className="space-y-4">
          <div>
            <div className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
              Current State
            </div>
            <div 
              className="text-lg font-semibold"
              style={{ color: flowColor }}
            >
              {flowStateInfo.text}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {flowStateInfo.description}
            </div>
          </div>
          
          <div className="space-y-3">
            <MetricCard 
              icon={Eye} 
              label="Concentration" 
              value={flowMetrics.concentration}
              color="#3B82F6"
            />
            <MetricCard 
              icon={Activity} 
              label="Immersion" 
              value={flowMetrics.immersion}
              color="#8B5CF6"
            />
            <MetricCard 
              icon={TrendingUp} 
              label="Productivity" 
              value={flowMetrics.productivity}
              color="#10B981"
            />
            <MetricCard 
              icon={Zap} 
              label="Cognitive Load" 
              value={100 - flowMetrics.cognitive_load}
              color="#F59E0B"
            />
          </div>
        </div>
      </div>
      
      {/* Real-time insights */}
      {realTimeInsights.length > 0 && (
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-600">
          <div className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3">
            AI Flow Insights
          </div>
          <div className="space-y-2">
            {realTimeInsights.slice(0, 2).map((insight, index) => (
              <div 
                key={index}
                className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/30 p-2 rounded"
              >
                {insight}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {activeSession && (
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-600">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {formatDuration(sessionDuration)}
              </div>
              <div className="text-xs text-slate-500">Session Time</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {Math.round(flowMetrics.emotional_state)}%
              </div>
              <div className="text-xs text-slate-500">Emotional State</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {Math.round(flowMetrics.temporal_perception)}%
              </div>
              <div className="text-xs text-slate-500">Time Perception</div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}