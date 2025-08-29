'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { TrendingUp, Code, Target, Clock, Zap, BarChart3 } from 'lucide-react';

interface ProductivityMetricsProps {
  detailed?: boolean;
}

export function ProductivityMetrics({ detailed = false }: ProductivityMetricsProps): React.JSX.Element {
  const { productivityMetrics } = useDeveloperStore();

  const MetricCard = ({ icon: Icon, label, value, unit, color }: {
    icon: any;
    label: string;
    value: number;
    unit: string;
    color: string;
  }) => (
    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}20` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {label}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
          {value}
        </div>
        <div className="text-xs text-slate-500">
          {unit}
        </div>
      </div>
    </div>
  );

  if (detailed) {
    return (
      <motion.div
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl"
        whileHover={{ scale: 1.01, y: -1 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
            Productivity Analytics
          </h3>
          <BarChart3 className="w-6 h-6 text-slate-500" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MetricCard 
            icon={Code} 
            label="Lines/Hour" 
            value={productivityMetrics?.linesOfCodePerHour || 45}
            unit="LOC"
            color="#3B82F6"
          />
          <MetricCard 
            icon={Target} 
            label="Bug Fix Rate" 
            value={Math.round((productivityMetrics?.bugFixRate || 0.85) * 100)}
            unit="%"
            color="#10B981"
          />
          <MetricCard 
            icon={TrendingUp} 
            label="Feature Rate" 
            value={Math.round((productivityMetrics?.featureCompletionRate || 0.78) * 100)}
            unit="%"
            color="#8B5CF6"
          />
          <MetricCard 
            icon={Zap} 
            label="Code Quality" 
            value={Math.round((productivityMetrics?.codeQualityScore || 0.82) * 100)}
            unit="/100"
            color="#F59E0B"
          />
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
              Today's Summary
            </span>
          </div>
          <div className="text-xs text-blue-700 dark:text-blue-300">
            Excellent coding session! Your productivity is 23% above average.
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl"
      whileHover={{ scale: 1.02, y: -2 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          Productivity
        </h3>
        <TrendingUp className="w-5 h-5 text-slate-500" />
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600 dark:text-slate-400">Lines/Hour</span>
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {productivityMetrics?.linesOfCodePerHour || 45}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600 dark:text-slate-400">Quality</span>
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {Math.round((productivityMetrics?.codeQualityScore || 0.82) * 100)}%
          </span>
        </div>
      </div>
    </motion.div>
  );
}