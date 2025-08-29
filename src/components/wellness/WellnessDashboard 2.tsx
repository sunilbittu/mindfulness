'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

export function WellnessDashboard({ compact = false }: WellnessDashboardProps) {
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

  const startExercise = (exercise: Exercise) => {
    setActiveExercise(exercise);
    setExerciseTimer(exercise.duration);
    setIsExercising(true);
    
    const interval = setInterval(() => {
      setExerciseTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsExercising(false);
          setActiveExercise(null);
          // Improve wellness metrics after exercise
          updateWellnessMetrics({
            eyeStrainLevel: Math.max(0, wellnessMetrics.eyeStrainLevel - 5),
            physicalDiscomfort: Math.max(0, wellnessMetrics.physicalDiscomfort - 10),
            mentalFatigue: Math.max(0, wellnessMetrics.mentalFatigue - 3)
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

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
      <div className=\"flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg\">
        <div className=\"flex items-center space-x-3\">
          <Icon className=\"w-5 h-5\" style={{ color: metricColor }} />
          <span className=\"text-sm font-medium text-slate-700 dark:text-slate-300\">
            {label}
          </span>
        </div>
        <div className=\"flex items-center space-x-2\">
          <div className=\"w-16 h-2 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden\">
            <motion.div
              className=\"h-full\"
              style={{ backgroundColor: metricColor }}
              initial={{ width: 0 }}
              animate={{ width: `${value}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className=\"text-sm font-bold text-slate-800 dark:text-slate-200 w-8\">
            {value}%
          </span>
        </div>
      </div>
    );
  };

  if (compact) {
    return (
      <motion.div
        className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl\"
        whileHover={{ scale: 1.02, y: -2 }}
      >
        <div className=\"flex items-center justify-between mb-3\">
          <h3 className=\"text-lg font-semibold text-slate-800 dark:text-slate-200\">
            Wellness
          </h3>
          <Heart className=\"w-5 h-5 text-red-500\" />
        </div>
        
        <div className=\"space-y-2\">
          <WellnessMetric 
            icon={Eye} 
            label=\"Eye Health\" 
            value={Math.max(0, 100 - wellnessMetrics.eyeStrainLevel)}
          />
          <WellnessMetric 
            icon={Brain} 
            label=\"Mental State\" 
            value={Math.max(0, 100 - wellnessMetrics.mentalFatigue)} 
          />
          <WellnessMetric 
            icon={Droplets} 
            label=\"Hydration\" 
            value={wellnessMetrics.hydrationLevel}
            color=\"#3B82F6\"
          />
        </div>
        
        {breakRecommendations.length > 0 && (
          <div className=\"mt-3 pt-3 border-t border-slate-200 dark:border-slate-600\">
            <div className=\"flex items-center space-x-2 text-amber-600 dark:text-amber-400\">
              <AlertTriangle className=\"w-4 h-4\" />
              <span className=\"text-xs font-medium\">
                Break recommended
              </span>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className=\"space-y-6\">
      {/* Main Wellness Metrics */}
      <motion.div
        className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl\"
        whileHover={{ scale: 1.01, y: -1 }}
      >
        <div className=\"flex items-center justify-between mb-6\">
          <h3 className=\"text-xl font-bold text-slate-800 dark:text-slate-200\">
            Wellness Dashboard
          </h3>
          <Heart className=\"w-6 h-6 text-red-500\" />
        </div>
        
        <div className=\"grid grid-cols-1 md:grid-cols-2 gap-4 mb-6\">
          <WellnessMetric 
            icon={Eye} 
            label=\"Eye Comfort\" 
            value={Math.max(0, 100 - wellnessMetrics.eyeStrainLevel)}
          />
          <WellnessMetric 
            icon={Brain} 
            label=\"Mental Clarity\" 
            value={Math.max(0, 100 - wellnessMetrics.mentalFatigue)} 
          />
          <WellnessMetric 
            icon={Zap} 
            label=\"Physical Comfort\" 
            value={Math.max(0, 100 - wellnessMetrics.physicalDiscomfort)}
          />
          <WellnessMetric 
            icon={Droplets} 
            label=\"Hydration\" 
            value={wellnessMetrics.hydrationLevel}
            color=\"#3B82F6\"
          />
        </div>
        
        <div className=\"grid grid-cols-2 gap-4 text-center\">
          <div className=\"bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg\">
            <Clock className=\"w-6 h-6 mx-auto mb-2 text-slate-500\" />
            <div className=\"text-lg font-bold text-slate-800 dark:text-slate-200\">
              {formatDuration(timeSinceBreak)}
            </div>
            <div className=\"text-xs text-slate-500\">Since last break</div>
          </div>
          <div className=\"bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg\">
            <RotateCcw className=\"w-6 h-6 mx-auto mb-2 text-slate-500\" />
            <div className=\"text-lg font-bold text-slate-800 dark:text-slate-200\">
              {breakRecommendations.length}
            </div>
            <div className=\"text-xs text-slate-500\">Recommendations</div>
          </div>
        </div>
      </motion.div>
      
      {/* Break Recommendations */}
      {breakRecommendations.length > 0 && (
        <motion.div
          className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl\"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h4 className=\"text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4\">
            Break Recommendations
          </h4>
          <div className=\"space-y-3\">
            {breakRecommendations.map((rec, index) => {
              const urgencyColors = {
                low: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-700',
                medium: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-700',
                high: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700',
                critical: 'bg-red-200 dark:bg-red-900/50 text-red-900 dark:text-red-100 border-red-300 dark:border-red-600'
              };
              
              return (
                <motion.div
                  key={index}
                  className={`p-4 rounded-lg border ${urgencyColors[rec.urgency as keyof typeof urgencyColors]}`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className=\"flex items-center justify-between\">
                    <div>
                      <div className=\"font-medium\">{rec.type.toUpperCase()} BREAK</div>
                      <div className=\"text-sm opacity-80\">{rec.reason}</div>
                    </div>
                    <button
                      onClick={() => {
                        triggerBreak(rec.type);
                        const exercises = getExercisesForBreakType(rec.type);
                        if (exercises.length > 0) {
                          startExercise(exercises[0]);
                        }
                      }}
                      className=\"px-4 py-2 bg-white/50 dark:bg-slate-700/50 rounded-lg hover:bg-white/70 dark:hover:bg-slate-600/50 transition-colors\"
                    >
                      Take Break
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
      
      {/* Active Exercise */}
      <AnimatePresence>
        {activeExercise && (
          <motion.div
            className=\"bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-2xl p-6 border border-green-200 dark:border-green-700 shadow-xl\"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
          >
            <div className=\"text-center\">
              <h4 className=\"text-xl font-bold text-green-800 dark:text-green-200 mb-2\">
                {activeExercise.name}
              </h4>
              <p className=\"text-green-700 dark:text-green-300 mb-4\">
                {activeExercise.description}
              </p>
              
              <div className=\"text-4xl font-bold text-green-600 dark:text-green-400 mb-4\">
                {exerciseTimer}s
              </div>
              
              <div className=\"w-full bg-green-200 dark:bg-green-800 rounded-full h-3 mb-4\">
                <motion.div
                  className=\"bg-green-500 h-3 rounded-full\"
                  initial={{ width: '100%' }}
                  animate={{ width: `${(exerciseTimer / activeExercise.duration) * 100}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              
              {isExercising ? (
                <div className=\"flex items-center justify-center space-x-2 text-green-700 dark:text-green-300\">
                  <Pause className=\"w-5 h-5\" />
                  <span>Exercise in progress...</span>
                </div>
              ) : (
                <div className=\"flex items-center justify-center space-x-2 text-green-700 dark:text-green-300\">
                  <Play className=\"w-5 h-5\" />
                  <span>Great job! Exercise completed.</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}