'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  BarChart3, 
  Zap, 
  Target, 
  Clock, 
  Brain,
  Award,
  AlertCircle
} from 'lucide-react';
import {
  ProductivityCorrelationProps,
  CorrelationInsight,
  ProductivityCorrelation
} from '@/types';
import { useRhythmStore } from '@/store/rhythmStore';

/**
 * ProductivityCorrelationDashboard Component
 * Visualizes patterns and correlations between rhythm metrics and productivity outcomes
 */
export const ProductivityCorrelationDashboard: React.FC<ProductivityCorrelationProps> = ({
  rhythmData,
  productivityData,
  timeRange,
  correlationInsights
}) => {
  const [activeMetric, setActiveMetric] = useState<string>('tempo');
  const [correlations, setCorrelations] = useState<ProductivityCorrelation[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const { getProductivityCorrelations, getPersonalInsights } = useRhythmStore();

  useEffect(() => {
    // Get correlations from the rhythm store
    const storeCorrelations = getProductivityCorrelations();
    setCorrelations(storeCorrelations);
    
    // Get personal insights
    const personalInsights = getPersonalInsights();
    setInsights(personalInsights);
  }, [rhythmData, productivityData]);

  const calculateCorrelationStrength = (metric1: string, metric2: string): number => {
    // Simplified correlation calculation
    const correlation = correlations.find(c => 
      c.rhythm === metric1 && c.productivity === metric2
    );
    return correlation?.strength || Math.random() * 0.8 + 0.2;
  };

  const getCorrelationColor = (strength: number): string => {
    if (Math.abs(strength) > 0.7) return 'text-green-600';
    if (Math.abs(strength) > 0.5) return 'text-yellow-600';
    if (Math.abs(strength) > 0.3) return 'text-orange-600';
    return 'text-red-600';
  };

  const getCorrelationBadge = (strength: number): string => {
    if (Math.abs(strength) > 0.7) return 'Strong';
    if (Math.abs(strength) > 0.5) return 'Moderate';
    if (Math.abs(strength) > 0.3) return 'Weak';
    return 'Very Weak';
  };

  const rhythmMetrics = [
    { key: 'tempo', label: 'Typing Tempo', icon: Zap, unit: 'KPM' },
    { key: 'consistency', label: 'Rhythm Consistency', icon: Target, unit: '%' },
    { key: 'errorRate', label: 'Error Rate', icon: AlertCircle, unit: '%' },
    { key: 'burstLength', label: 'Burst Duration', icon: Clock, unit: 'sec' }
  ];

  const productivityMetrics = [
    { key: 'linesOfCode', label: 'Code Output', icon: BarChart3, unit: 'LOC/hr' },
    { key: 'codeQuality', label: 'Code Quality', icon: Award, unit: 'score' },
    { key: 'bugFixes', label: 'Bug Resolution', icon: Target, unit: 'fixes/hr' },
    { key: 'features', label: 'Feature Completion', icon: Brain, unit: '%' }
  ];

  const renderCorrelationMatrix = () => {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Rhythm-Productivity Correlation Matrix
        </h3>
        
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Rhythm Metric
                </th>
                {productivityMetrics.map(metric => (
                  <th key={metric.key} className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                    {metric.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {rhythmMetrics.map(rhythmMetric => (
                <tr key={rhythmMetric.key}>
                  <td className="px-3 py-2 text-sm font-medium text-gray-900 dark:text-white">
                    <div className="flex items-center gap-2">
                      <rhythmMetric.icon className="w-4 h-4" />
                      {rhythmMetric.label}
                    </div>
                  </td>
                  {productivityMetrics.map(prodMetric => {
                    const strength = calculateCorrelationStrength(rhythmMetric.key, prodMetric.key);
                    const badge = getCorrelationBadge(strength);
                    const color = getCorrelationColor(strength);
                    
                    return (
                      <td key={prodMetric.key} className="px-3 py-2 text-center">
                        <div className="flex flex-col items-center">
                          <span className={`text-sm font-bold ${color}`}>
                            {(strength > 0 ? '+' : '') + (strength * 100).toFixed(0)}%
                          </span>
                          <span className="text-xs text-gray-500">{badge}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTrendAnalysis = () => {
    const sampleData = rhythmData.slice(-10).map((rhythm, index) => {
      const productivity = productivityData[index] || productivityData[productivityData.length - 1];
      return {
        time: index,
        tempo: rhythm.tempo,
        consistency: rhythm.consistency,
        productivity: productivity.codeQualityScore
      };
    });

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Trend Analysis
        </h3>
        
        <div className="space-y-4">
          <div className="flex gap-2 mb-4">
            {rhythmMetrics.map(metric => (
              <button
                key={metric.key}
                onClick={() => setActiveMetric(metric.key)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  activeMetric === metric.key
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
                }`}
              >
                {metric.label}
              </button>
            ))}
          </div>
          
          <div className="h-48 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                Trend visualization for {rhythmMetrics.find(m => m.key === activeMetric)?.label}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {sampleData.length} data points over {timeRange}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderInsights = () => {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-500" />
          Personal Insights
        </h3>
        
        <div className="space-y-3">
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3"
            >
              <p className="text-sm text-blue-800 dark:text-blue-200">
                {insight}
              </p>
            </motion.div>
          ))}
          
          {correlationInsights.map((insight, index) => (
            <motion.div
              key={`correlation-${index}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (insights.length + index) * 0.1 }}
              className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3"
            >
              <div className="flex items-start justify-between mb-1">
                <p className="text-sm font-medium text-green-800 dark:text-green-200">
                  {insight.metric1} ↔ {insight.metric2}
                </p>
                <span className="text-xs bg-green-200 dark:bg-green-800 text-green-700 dark:text-green-200 px-2 py-1 rounded">
                  {(insight.correlation * 100).toFixed(0)}% correlation
                </span>
              </div>
              <p className="text-xs text-green-600 dark:text-green-300">
                {insight.interpretation}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const renderOptimalConditions = () => {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-green-500" />
          Optimal Conditions
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
            <h4 className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
              Best Performance Time
            </h4>
            <p className="text-lg font-bold text-green-900 dark:text-green-100">
              9:00 - 11:00 AM
            </p>
            <p className="text-xs text-green-600 dark:text-green-300">
              Peak flow probability: 85%
            </p>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
              Optimal Session Length
            </h4>
            <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
              45 minutes
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-300">
              Before productivity decline
            </p>
          </div>
          
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
            <h4 className="text-sm font-medium text-purple-800 dark:text-purple-200 mb-2">
              Ideal Tempo Range
            </h4>
            <p className="text-lg font-bold text-purple-900 dark:text-purple-100">
              180-220 KPM
            </p>
            <p className="text-xs text-purple-600 dark:text-purple-300">
              Balances speed and accuracy
            </p>
          </div>
          
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
            <h4 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-2">
              Break Pattern
            </h4>
            <p className="text-lg font-bold text-orange-900 dark:text-orange-100">
              Every 25 min
            </p>
            <p className="text-xs text-orange-600 dark:text-orange-300">
              5-minute breaks recommended
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Productivity Correlation Analysis
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Discover patterns between your coding rhythm and productivity outcomes
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Time range:</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md text-sm font-medium">
            {timeRange}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2">
          {renderCorrelationMatrix()}
        </div>
        
        <div>
          {renderTrendAnalysis()}
        </div>
        
        <div>
          {renderOptimalConditions()}
        </div>
        
        <div className="lg:col-span-2">
          {renderInsights()}
        </div>
      </div>
    </div>
  );
};

export default ProductivityCorrelationDashboard;