'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { FlowStateLevel } from '@/types';
import { getFlowStateColor, calculateFlowScore, formatDuration } from '@/lib/utils';
import { 
  flowStateAnalyzer, 
  FlowStateMetrics, 
  FlowStatePattern 
} from '@/lib/flowStateAlgorithms';
import { 
  Activity, 
  Brain, 
  Zap, 
  Timer, 
  TrendingUp, 
  Target, 
  Lightbulb, 
  AlertTriangle,
  CheckCircle,
  Eye,
  Heart
} from 'lucide-react';

interface FlowStateMonitorProps {
  detailed?: boolean;
}

export function FlowStateMonitor({ detailed = false }: FlowStateMonitorProps): React.JSX.Element {
  const { developerState, biometricData, wellnessMetrics, activeSession } = useDeveloperStore();
  const [flowScore, setFlowScore] = useState(0);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [currentMetrics, setCurrentMetrics] = useState<FlowStateMetrics | null>(null);
  const [flowPrediction, setFlowPrediction] = useState<any>(null);
  const [personalizedInsights, setPersonalizedInsights] = useState<string[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      // Calculate advanced flow metrics if we have biometric data
      if (biometricData && wellnessMetrics) {
        const metrics = flowStateAnalyzer.calculateFlowMetrics(
          biometricData,
          wellnessMetrics,
          developerState
        );
        
        setCurrentMetrics(metrics);
        flowStateAnalyzer.addMetrics(metrics);
        
        // Determine flow level using advanced algorithms
        const flowLevel = flowStateAnalyzer.determineFlowLevel(metrics);
        const score = (
          metrics.concentration + 
          metrics.immersion + 
          metrics.productivity
        ) / 3;
        
        setFlowScore(score);
        
        // Get prediction for next flow window
        const prediction = flowStateAnalyzer.predictNextFlowWindow(metrics, []);
        setFlowPrediction(prediction);
        
        // Update insights periodically
        if (Math.random() < 0.1) { // 10% chance per interval
          setPersonalizedInsights(flowStateAnalyzer.getPersonalizedInsights());
        }
      } else {
        // Fallback to basic calculation
        const score = calculateFlowScore(developerState, biometricData || undefined);
        setFlowScore(score);
      }
      
      if (activeSession) {
        const duration = Date.now() - developerState.codingSessionStart.getTime();
        setSessionDuration(duration);
      }
    }, 2000); // Update every 2 seconds for real-time feel

    return () => clearInterval(interval);
  }, [developerState, biometricData, wellnessMetrics, activeSession]);

  const getFlowStateText = (state: FlowStateLevel) => {
    switch (state) {
      case FlowStateLevel.PEAK_FLOW:
        return { text: 'Peak Flow', description: 'You\\'re in the zone! Maximum productivity and creativity.' };
      case FlowStateLevel.FLOW:
        return { text: 'Flow State', description: 'Deep focus achieved. You\\'re performing at your best.' };
      case FlowStateLevel.DEEP_FOCUS:
        return { text: 'Deep Focus', description: 'Good concentration. You\\'re making solid progress.' };
      case FlowStateLevel.FOCUSED:
        return { text: 'Focused', description: 'Moderately focused. Room for improvement.' };
      case FlowStateLevel.DISTRACTED:
        return { text: 'Distracted', description: 'Attention is scattered. Consider taking a break.' };
      default:
        return { text: 'Unknown', description: 'Unable to determine current state.' };
    }
  };

  const flowStateInfo = getFlowStateText(developerState.flowState);
  const flowColor = getFlowStateColor(developerState.flowState);

  // Advanced Metric Card Component
  const MetricCard = ({ icon: Icon, label, value, color }: {
    icon: any;
    label: string;
    value: number;
    color: string;
  }) => (
    <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg">
      <div className="flex items-center space-x-2 mb-2">
        <Icon className="w-4 h-4" style={{ color }} />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {label}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold text-slate-800 dark:text-slate-200">
          {Math.round(value)}%
        </span>
        <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
          <motion.div
            className="h-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
        </div>
      </div>
    </div>
  );

  const FlowRing = ({ size = 120 }: { size?: number }) => {
    const strokeWidth = size * 0.08;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (flowScore / 100) * circumference;

    return (
      <div className=\"relative\" style={{ width: size, height: size }}>
        <svg width={size} height={size} className=\"transform -rotate-90\">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke=\"currentColor\"
            strokeWidth={strokeWidth}
            fill=\"none\"
            className=\"text-slate-200 dark:text-slate-700\"
          />
          
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={flowColor}
            strokeWidth={strokeWidth}
            fill=\"none\"
            strokeLinecap=\"round\"
            strokeDasharray={strokeDasharray}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: \"easeInOut\" }}
            className=\"filter drop-shadow-sm\"
          />
        </svg>
        
        {/* Center content */}
        <div className=\"absolute inset-0 flex items-center justify-center\">
          <div className=\"text-center\">
            <div className=\"text-2xl font-bold text-slate-800 dark:text-slate-200\">
              {Math.round(flowScore)}
            </div>
            <div className=\"text-xs text-slate-500 dark:text-slate-400\">Flow</div>
          </div>
        </div>
      </div>
    );
  };

  if (!detailed) {
    return (
      <motion.div
        className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl\"
        whileHover={{ scale: 1.02, y: -2 }}
        transition={{ type: \"spring\", stiffness: 300, damping: 30 }}
      >
        <div className=\"flex items-center justify-between mb-4\">
          <h3 className=\"text-lg font-semibold text-slate-800 dark:text-slate-200\">
            Flow State
          </h3>
          <Brain className=\"w-5 h-5 text-slate-500\" />
        </div>
        
        <div className=\"flex items-center justify-center mb-4\">
          <FlowRing size={100} />
        </div>
        
        <div className=\"text-center\">
          <div 
            className=\"text-sm font-medium mb-1\"
            style={{ color: flowColor }}
          >
            {flowStateInfo.text}
          </div>
          <div className=\"text-xs text-slate-600 dark:text-slate-400\">
            {flowStateInfo.description}
          </div>
        </div>
        
        {activeSession && (
          <div className=\"mt-4 pt-4 border-t border-slate-200 dark:border-slate-600\">
            <div className=\"flex items-center justify-center space-x-2 text-xs text-slate-500\">
              <Timer className=\"w-3 h-3\" />
              <span>Session: {formatDuration(sessionDuration)}</span>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl\"
      whileHover={{ scale: 1.01, y: -1 }}
    >
      <div className=\"flex items-center justify-between mb-6\">
        <h3 className=\"text-xl font-bold text-slate-800 dark:text-slate-200\">
          Flow State Analysis
        </h3>
        <Brain className=\"w-6 h-6 text-slate-500\" />
      </div>
      
      <div className=\"grid grid-cols-2 gap-6\">
        <div className=\"flex justify-center\">
          <FlowRing size={140} />
        </div>
        
        <div className=\"space-y-4\">
          <div>
            <div className=\"text-sm font-medium text-slate-600 dark:text-slate-400 mb-2\">
              Current State
            </div>
            <div 
              className=\"text-lg font-semibold\"
              style={{ color: flowColor }}
            >
              {flowStateInfo.text}
            </div>
            <div className=\"text-sm text-slate-600 dark:text-slate-400 mt-1\">
              {flowStateInfo.description}
            </div>
          </div>
          
          <div className=\"space-y-3\">
            <div className=\"flex justify-between items-center\">
              <span className=\"text-sm text-slate-600 dark:text-slate-400\">Focus</span>
              <div className=\"flex items-center space-x-2\">
                <div className=\"w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden\">
                  <motion.div
                    className=\"h-full bg-blue-500\"
                    initial={{ width: 0 }}
                    animate={{ width: `${developerState.focusLevel}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className=\"text-sm font-medium text-slate-700 dark:text-slate-300\">
                  {developerState.focusLevel}%
                </span>
              </div>
            </div>
            
            <div className=\"flex justify-between items-center\">
              <span className=\"text-sm text-slate-600 dark:text-slate-400\">Energy</span>
              <div className=\"flex items-center space-x-2\">
                <div className=\"w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden\">
                  <motion.div
                    className=\"h-full bg-green-500\"
                    initial={{ width: 0 }}
                    animate={{ width: `${developerState.energyLevel}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className=\"text-sm font-medium text-slate-700 dark:text-slate-300\">
                  {developerState.energyLevel}%
                </span>
              </div>
            </div>
            
            <div className=\"flex justify-between items-center\">
              <span className=\"text-sm text-slate-600 dark:text-slate-400\">Stress</span>
              <div className=\"flex items-center space-x-2\">
                <div className=\"w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden\">
                  <motion.div
                    className=\"h-full bg-red-500\"
                    initial={{ width: 0 }}
                    animate={{ width: `${developerState.stressLevel}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className=\"text-sm font-medium text-slate-700 dark:text-slate-300\">
                  {developerState.stressLevel}%
                </span>
              </div>
            </div>
            
            <div className=\"flex justify-between items-center\">
              <span className=\"text-sm text-slate-600 dark:text-slate-400\">Creativity</span>
              <div className=\"flex items-center space-x-2\">
                <div className=\"w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden\">
                  <motion.div
                    className=\"h-full bg-purple-500\"
                    initial={{ width: 0 }}
                    animate={{ width: `${developerState.creativityScore}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className=\"text-sm font-medium text-slate-700 dark:text-slate-300\">
                  {developerState.creativityScore}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {activeSession && (
        <div className=\"mt-6 pt-6 border-t border-slate-200 dark:border-slate-600\">
          <div className=\"grid grid-cols-2 gap-4\">
            <div className=\"text-center\">
              <div className=\"text-2xl font-bold text-slate-800 dark:text-slate-200\">
                {formatDuration(sessionDuration)}
              </div>
              <div className=\"text-xs text-slate-500\">Session Time</div>
            </div>
            <div className=\"text-center\">
              <div className=\"text-2xl font-bold text-slate-800 dark:text-slate-200\">
                {developerState.currentActivity.toUpperCase()}
              </div>
              <div className=\"text-xs text-slate-500\">Activity</div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}