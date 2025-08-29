'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Zap, Target, TrendingUp, Pause, Play } from 'lucide-react';
import {
  CodeRhythmMonitorProps,
  RhythmMetrics,
  FlowStateLevel,
  RhythmVisualization,
  TempoTimeSeriesData,
  ConsistencyIndicator,
  ProbabilityGauge,
  BaselineComparison
} from '@/types';
import { rhythmDetectionEngine } from '@/lib/rhythmDetection';
import { baselineLearningSystem } from '@/lib/baselineLearning';

/**
 * CodeRhythmMonitor Component
 * Real-time visualization of coding rhythm and flow state detection
 */
export const CodeRhythmMonitor: React.FC<CodeRhythmMonitorProps> = ({
  isActive,
  onRhythmChange,
  onFlowStateDetected
}) => {
  const [currentMetrics, setCurrentMetrics] = useState<RhythmMetrics | null>(null);
  const [flowState, setFlowState] = useState<FlowStateLevel>(FlowStateLevel.DISTRACTED);
  const [visualization, setVisualization] = useState<RhythmVisualization | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const tempoHistoryRef = useRef<number[]>([]);
  const timestampHistoryRef = useRef<number[]>([]);

  useEffect(() => {
    if (isActive && !isMonitoring) {
      startMonitoring();
    } else if (!isActive && isMonitoring) {
      stopMonitoring();
    }

    return () => {
      stopMonitoring();
    };
  }, [isActive, isMonitoring]);

  const startMonitoring = () => {
    setIsMonitoring(true);
    
    intervalRef.current = setInterval(() => {
      analyzeRhythm();
    }, 2000); // Analyze every 2 seconds
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const analyzeRhythm = () => {
    try {
      const metrics = rhythmDetectionEngine.analyzeRhythm();
      const predictedFlowState = rhythmDetectionEngine.predictFlowState(metrics);
      
      setCurrentMetrics(metrics);
      setFlowState(predictedFlowState);
      
      // Update tempo history for visualization
      updateTempoHistory(metrics.tempo);
      
      // Create visualization data
      const visualizationData = createVisualizationData(metrics);
      setVisualization(visualizationData);
      
      // Notify parent components
      onRhythmChange(metrics);
      onFlowStateDetected(predictedFlowState);
      
    } catch (error) {
      console.error('Error analyzing rhythm:', error);
    }
  };

  const updateTempoHistory = (tempo: number) => {
    const now = Date.now();
    tempoHistoryRef.current.push(tempo);
    timestampHistoryRef.current.push(now);
    
    // Keep last 30 data points (1 minute of history)
    if (tempoHistoryRef.current.length > 30) {
      tempoHistoryRef.current = tempoHistoryRef.current.slice(-30);
      timestampHistoryRef.current = timestampHistoryRef.current.slice(-30);
    }
  };

  const createVisualizationData = (metrics: RhythmMetrics): RhythmVisualization => {
    const tempoChart: TempoTimeSeriesData = {
      timestamps: [...timestampHistoryRef.current],
      tempoValues: [...tempoHistoryRef.current],
      averageTempo: tempoHistoryRef.current.reduce((a, b) => a + b, 0) / tempoHistoryRef.current.length || 0,
      trendDirection: calculateTrendDirection()
    };

    const consistencyMeter: ConsistencyIndicator = {
      value: metrics.consistency,
      status: getConsistencyStatus(metrics.consistency),
      trend: 'stable' // Would be calculated from historical data
    };

    const flowProbabilityGauge: ProbabilityGauge = {
      currentProbability: getFlowProbability(flowState),
      threshold: 75,
      historicalAverage: 65 // Would be calculated from baseline
    };

    const baselineComparison: BaselineComparison = {
      currentVsBaseline: calculateBaselineComparison(metrics),
      percentileRank: 75, // Would be calculated from personal data
      performanceCategory: 'above' // Would be determined from comparison
    };

    return {
      tempoChart,
      consistencyMeter,
      flowProbabilityGauge,
      baselineComparison
    };
  };

  const calculateTrendDirection = (): 'up' | 'down' | 'stable' => {
    if (tempoHistoryRef.current.length < 2) return 'stable';
    
    const recent = tempoHistoryRef.current.slice(-5);
    const earlier = tempoHistoryRef.current.slice(-10, -5);
    
    if (recent.length === 0 || earlier.length === 0) return 'stable';
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;
    
    const difference = recentAvg - earlierAvg;
    
    if (difference > 10) return 'up';
    if (difference < -10) return 'down';
    return 'stable';
  };

  const getConsistencyStatus = (consistency: number): 'excellent' | 'good' | 'fair' | 'poor' => {
    if (consistency >= 85) return 'excellent';
    if (consistency >= 70) return 'good';
    if (consistency >= 50) return 'fair';
    return 'poor';
  };

  const getFlowProbability = (state: FlowStateLevel): number => {
    const mapping: Record<FlowStateLevel, number> = {
      [FlowStateLevel.DISTRACTED]: 10,
      [FlowStateLevel.FOCUSED]: 35,
      [FlowStateLevel.DEEP_FOCUS]: 65,
      [FlowStateLevel.FLOW]: 85,
      [FlowStateLevel.PEAK_FLOW]: 95
    };
    return mapping[state] || 0;
  };

  const calculateBaselineComparison = (metrics: RhythmMetrics): number => {
    const baseline = baselineLearningSystem.getCurrentBaseline();
    if (!baseline) return 0;
    
    const baselineTempo = baseline.personalRhythm.averageTempo;
    const currentTempo = metrics.tempo;
    
    if (baselineTempo === 0) return 0;
    
    return ((currentTempo - baselineTempo) / baselineTempo) * 100;
  };

  const getFlowStateColor = (state: FlowStateLevel): string => {
    const colors: Record<FlowStateLevel, string> = {
      [FlowStateLevel.DISTRACTED]: 'text-red-500',
      [FlowStateLevel.FOCUSED]: 'text-yellow-500',
      [FlowStateLevel.DEEP_FOCUS]: 'text-blue-500',
      [FlowStateLevel.FLOW]: 'text-green-500',
      [FlowStateLevel.PEAK_FLOW]: 'text-purple-500'
    };
    return colors[state] || 'text-gray-500';
  };

  const getFlowStateIcon = (state: FlowStateLevel) => {
    switch (state) {
      case FlowStateLevel.PEAK_FLOW:
      case FlowStateLevel.FLOW:
        return <Zap className="w-5 h-5" />;
      case FlowStateLevel.DEEP_FOCUS:
        return <Target className="w-5 h-5" />;
      case FlowStateLevel.FOCUSED:
        return <Activity className="w-5 h-5" />;
      default:
        return <Pause className="w-5 h-5" />;
    }
  };

  const formatFlowState = (state: FlowStateLevel): string => {
    return state.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-blue-500" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Code Rhythm Monitor
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={`p-2 rounded-lg transition-colors ${
              isMonitoring 
                ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                : 'bg-green-100 text-green-600 hover:bg-green-200'
            }`}
          >
            {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            isMonitoring ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {isMonitoring ? 'Active' : 'Paused'}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentMetrics && visualization ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Flow State Display */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={getFlowStateColor(flowState)}>
                    {getFlowStateIcon(flowState)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Current Flow State</p>
                    <p className={`font-semibold ${getFlowStateColor(flowState)}`}>
                      {formatFlowState(flowState)}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Flow Probability</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {visualization.flowProbabilityGauge.currentProbability}%
                  </p>
                </div>
              </div>
            </div>

            {/* Rhythm Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Tempo</p>
                </div>
                <p className="text-xl font-bold text-blue-900 dark:text-blue-100">
                  {Math.round(currentMetrics.tempo)}
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400">KPM</p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-green-500" />
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">Consistency</p>
                </div>
                <p className="text-xl font-bold text-green-900 dark:text-green-100">
                  {Math.round(currentMetrics.consistency)}%
                </p>
                <p className="text-xs text-green-600 dark:text-green-400">
                  {visualization.consistencyMeter.status}
                </p>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-yellow-500" />
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Acceleration</p>
                </div>
                <p className="text-xl font-bold text-yellow-900 dark:text-yellow-100">
                  {currentMetrics.acceleration > 0 ? '+' : ''}{Math.round(currentMetrics.acceleration)}
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">KPM/min</p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-purple-500" />
                  <p className="text-sm font-medium text-purple-700 dark:text-purple-300">Error Rate</p>
                </div>
                <p className="text-xl font-bold text-purple-900 dark:text-purple-100">
                  {Math.round(currentMetrics.errorRate * 10) / 10}%
                </p>
                <p className="text-xs text-purple-600 dark:text-purple-400">corrections</p>
              </div>
            </div>

            {/* Tempo Chart */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Tempo Trend
              </h4>
              <div className="h-24 relative">
                <TempoChart data={visualization.tempoChart} />
              </div>
            </div>

            {/* Pause Pattern Analysis */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Pause Pattern
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {currentMetrics.pausePattern.shortPauses}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Short (&lt;2s)</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {currentMetrics.pausePattern.mediumPauses}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Medium (2-10s)</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {currentMetrics.pausePattern.longPauses}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Long (&gt;10s)</p>
                </div>
              </div>
            </div>

            {/* Baseline Comparison */}
            {visualization.baselineComparison.currentVsBaseline !== 0 && (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Personal Baseline Comparison
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">vs Personal Average</p>
                    <p className={`font-semibold ${
                      visualization.baselineComparison.currentVsBaseline > 0 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {visualization.baselineComparison.currentVsBaseline > 0 ? '+' : ''}
                      {Math.round(visualization.baselineComparison.currentVsBaseline)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Performance</p>
                    <p className="font-semibold text-gray-900 dark:text-white capitalize">
                      {visualization.baselineComparison.performanceCategory} Average
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              {isMonitoring ? 'Analyzing rhythm patterns...' : 'Start monitoring to see rhythm analysis'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * Simple Tempo Chart Component
 */
const TempoChart: React.FC<{ data: TempoTimeSeriesData }> = ({ data }) => {
  if (data.tempoValues.length < 2) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-400">
        <p className="text-sm">Collecting data...</p>
      </div>
    );
  }

  const maxTempo = Math.max(...data.tempoValues, 100);
  const minTempo = Math.min(...data.tempoValues, 0);
  const range = maxTempo - minTempo || 1;

  return (
    <div className="w-full h-full relative">
      <svg className="w-full h-full">
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-blue-500"
          points={data.tempoValues.map((tempo, index) => {
            const x = (index / (data.tempoValues.length - 1)) * 100;
            const y = 100 - ((tempo - minTempo) / range) * 100;
            return `${x},${y}`;
          }).join(' ')}
        />
      </svg>
      
      <div className="absolute top-0 right-0 text-xs text-gray-500">
        {Math.round(maxTempo)} KPM
      </div>
      <div className="absolute bottom-0 right-0 text-xs text-gray-500">
        {Math.round(minTempo)} KPM
      </div>
    </div>
  );
};

export default CodeRhythmMonitor;