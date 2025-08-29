'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { BreakType, Exercise } from '@/types';
import { 
  generateBreakRecommendations, 
  getExercisesForBreakType, 
  formatDuration,
  getMetricColor 
} from '@/lib/utils';
import { 
  Heart, 
  Eye, 
  Brain, 
  Droplets, 
  Clock, 
  Play, 
  Pause,
  RotateCcw,
  Zap,
  AlertTriangle
} from 'lucide-react';

interface WellnessDashboardProps {
  compact?: boolean;
}

export function WellnessDashboard({ compact = false }: WellnessDashboardProps): React.JSX.Element {
  const { 
    wellnessMetrics, 
    developerState, 
    triggerBreak,
    updateWellnessMetrics 
  } = useDeveloperStore();
  
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [exerciseTimer, setExerciseTimer] = useState<number>(0);
  const [isExercising, setIsExercising] = useState(false);

  const sessionDuration = Date.now() - developerState.codingSessionStart.getTime();
  const timeSinceBreak = Date.now() - developerState.lastBreakTime.getTime();
  
  const breakRecommendations = generateBreakRecommendations(
    wellnessMetrics, 
    sessionDuration / (1000 * 60), 
    developerState.lastBreakTime
  );

  const WellnessMetric = ({ 
    icon: Icon, 
    label, 
    value, 
    color, 
    isGoodHigh = true 
  }: {
    icon: any;
    label: string;
    value: number;
    color?: string;
    isGoodHigh?: boolean;
  }) => {
    const metricColor = color || getMetricColor(value, isGoodHigh ? 'good' : 'bad');
    
    return (
      <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <div className="flex items-center space-x-3">
          <Icon className="w-5 h-5" style={{ color: metricColor }} />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {label}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-16 h-2 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
            <motion.div
              className="h-full"
              style={{ backgroundColor: metricColor }}
              initial={{ width: 0 }}
              animate={{ width: `${value}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 w-8">
            {value}%
          </span>
        </div>
      </div>
    );
  };

  if (compact) {
    return (
      <motion.div
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl"
        whileHover={{ scale: 1.02, y: -2 }}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Wellness
          </h3>
          <Heart className="w-5 h-5 text-red-500" />
        </div>
        
        <div className="space-y-2">
          <WellnessMetric 
            icon={Eye} 
            label="Eye Health" 
            value={Math.max(0, 100 - wellnessMetrics.eyeStrainLevel)}
          />
          <WellnessMetric 
            icon={Brain} 
            label="Mental State" 
            value={Math.max(0, 100 - wellnessMetrics.mentalFatigue)} 
          />
          <WellnessMetric 
            icon={Droplets} 
            label="Hydration" 
            value={wellnessMetrics.hydrationLevel}
            color="#3B82F6"
          />
        </div>
        
        {breakRecommendations.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
            <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-medium">
                Break recommended
              </span>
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
          Wellness Dashboard
        </h3>
        <Heart className="w-6 h-6 text-red-500" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <WellnessMetric 
          icon={Eye} 
          label="Eye Comfort" 
          value={Math.max(0, 100 - wellnessMetrics.eyeStrainLevel)}
        />
        <WellnessMetric 
          icon={Brain} 
          label="Mental Clarity" 
          value={Math.max(0, 100 - wellnessMetrics.mentalFatigue)} 
        />
        <WellnessMetric 
          icon={Zap} 
          label="Physical Comfort" 
          value={Math.max(0, 100 - wellnessMetrics.physicalDiscomfort)}
        />
        <WellnessMetric 
          icon={Droplets} 
          label="Hydration" 
          value={wellnessMetrics.hydrationLevel}
          color="#3B82F6"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
          <Clock className="w-6 h-6 mx-auto mb-2 text-slate-500" />
          <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
            {formatDuration(timeSinceBreak)}
          </div>
          <div className="text-xs text-slate-500">Since last break</div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
          <RotateCcw className="w-6 h-6 mx-auto mb-2 text-slate-500" />
          <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
            {breakRecommendations.length}
          </div>
          <div className="text-xs text-slate-500">Recommendations</div>
        </div>
      </div>
    </motion.div>
  );
}