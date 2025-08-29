'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Heart,
  Activity,
  TrendingUp,
  Calendar,
  Target,
  Smile,
  Meh,
  Frown,
  Sun,
  Cloud,
  CloudRain,
  Settings,
  BarChart3,
  BookOpen
} from 'lucide-react';
import { stressDetectionEngine } from '../../lib/stressDetectionEngine';
import {
  DeveloperState,
  EnhancedBiometricData,
  StressAnalysis,
  MoodEntry,
  StressIntervention
} from '../../types';

interface MoodOption {
  id: string;
  label: string;
  value: number;
  icon: React.ComponentType<any>;
  color: string;
}

interface MindfulnessCenterState {
  currentView: 'overview' | 'mood' | 'analytics';
  todayMood: MoodEntry | null;
  weeklyMoods: MoodEntry[];
  currentStress: StressAnalysis | null;
  stressHistory: number[];
  showMoodTracker: boolean;
}

interface MindfulnessCenterProps {
  developerState: DeveloperState;
  biometricData: EnhancedBiometricData;
  onStressReduction: (amount: number) => void;
  onMoodUpdate: (mood: MoodEntry) => void;
}

const MindfulnessCenter: React.FC<MindfulnessCenterProps> = ({
  developerState,
  biometricData,
  onStressReduction,
  onMoodUpdate
}) => {
  const [state, setState] = useState<MindfulnessCenterState>({
    currentView: 'overview',
    todayMood: null,
    weeklyMoods: [],
    currentStress: null,
    stressHistory: [],
    showMoodTracker: false
  });

  const moodOptions: MoodOption[] = [
    { id: 'excellent', label: 'Excellent', value: 5, icon: Sun, color: 'green' },
    { id: 'good', label: 'Good', value: 4, icon: Smile, color: 'blue' },
    { id: 'neutral', label: 'Neutral', value: 3, icon: Meh, color: 'gray' },
    { id: 'stressed', label: 'Stressed', value: 2, icon: Cloud, color: 'orange' },
    { id: 'overwhelmed', label: 'Overwhelmed', value: 1, icon: CloudRain, color: 'red' }
  ];

  /**
   * Analyze current stress state
   */
  const analyzeStress = useCallback(() => {
    try {
      const behaviorData = {
        typingPatterns: {
          speed: biometricData.keyboardDynamics.typingSpeed,
          rhythm: biometricData.keyboardDynamics.rhythm,
          consistency: biometricData.keyboardDynamics.consistency,
          errorRate: 100 - biometricData.keyboardDynamics.consistency,
          pauseFrequency: Math.max(0, 50 - biometricData.keyboardDynamics.rhythm)
        },
        mouseActivity: {
          clickRate: biometricData.mouseMovement.velocity * 0.1,
          movementJitter: biometricData.mouseMovement.jitter,
          scrollBehavior: 50,
          precisionScore: biometricData.mouseMovement.precision
        },
        codeActivity: {
          linesPerMinute: 15,
          deletionRate: Math.max(0, 30 - biometricData.keyboardDynamics.consistency * 0.3),
          undoFrequency: 5,
          taskSwitching: 3
        },
        sessionMetrics: {
          focusTime: (Date.now() - developerState.codingSessionStart.getTime()) / 60000,
          breakTaken: Date.now() - developerState.lastBreakTime.getTime() < 3600000,
          interruptionCount: Math.floor(Math.random() * 5)
        }
      };

      const environmentalFactors = {
        noiseLevel: 45,
        lightingConditions: 75,
        temperature: 22,
        timeOfDay: new Date().getHours(),
        workload: developerState.stressLevel,
        deadlinePressure: Math.min(100, developerState.stressLevel + 20)
      };

      const stressAnalysis = stressDetectionEngine.detectStress(
        biometricData,
        developerState,
        behaviorData,
        environmentalFactors
      );

      setState(prev => ({
        ...prev,
        currentStress: stressAnalysis,
        stressHistory: [...prev.stressHistory, stressAnalysis.stressLevel].slice(-24)
      }));
    } catch (error) {
      console.error('Failed to analyze stress:', error);
    }
  }, [biometricData, developerState]);

  /**
   * Record mood entry
   */
  const recordMood = (moodOption: MoodOption, notes?: string) => {
    const moodEntry: MoodEntry = {
      timestamp: new Date(),
      value: moodOption.value,
      label: moodOption.label,
      notes: notes || '',
      stressLevel: developerState.stressLevel,
      energyLevel: developerState.energyLevel,
      context: {
        activity: developerState.currentActivity,
        workSession: true,
        location: 'office'
      }
    };

    setState(prev => ({
      ...prev,
      todayMood: moodEntry,
      weeklyMoods: [...prev.weeklyMoods, moodEntry].slice(-7),
      showMoodTracker: false
    }));

    onMoodUpdate(moodEntry);
  };

  /**
   * Get stress level indicator
   */
  const getStressIndicator = (level: number) => {
    if (level < 30) return { color: 'green', label: 'Low', icon: Smile };
    if (level < 60) return { color: 'yellow', label: 'Moderate', icon: Meh };
    if (level < 80) return { color: 'orange', label: 'High', icon: Cloud };
    return { color: 'red', label: 'Critical', icon: CloudRain };
  };

  // Analyze stress on component mount and when data changes
  useEffect(() => {
    analyzeStress();
    const interval = setInterval(analyzeStress, 30000);
    return () => clearInterval(interval);
  }, [analyzeStress]);

  const stressIndicator = getStressIndicator(state.currentStress?.stressLevel || 0);
  const recommendations = state.currentStress?.interventions.slice(0, 2) || [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Brain className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Mindfulness Center</h3>
            <p className="text-sm text-gray-500">Comprehensive stress management</p>
          </div>
        </div>

        <button
          onClick={() => setState(prev => ({ ...prev, showMoodTracker: !prev.showMoodTracker }))}
          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
        >
          Track Mood
        </button>
      </div>

      {/* Mood Tracker Modal */}
      <AnimatePresence>
        {state.showMoodTracker && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6"
          >
            <h4 className="text-lg font-semibold text-gray-900 mb-4">How are you feeling?</h4>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {moodOptions.map((mood) => {
                const Icon = mood.icon;
                return (
                  <button
                    key={mood.id}
                    onClick={() => recordMood(mood)}
                    className={`p-4 border-2 border-${mood.color}-200 rounded-lg hover:border-${mood.color}-400 transition-colors text-center`}
                  >
                    <Icon className={`w-8 h-8 text-${mood.color}-600 mx-auto mb-2`} />
                    <div className="text-sm font-medium text-gray-900">{mood.label}</div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overview Content */}
      <div className="space-y-6">
        {/* Current Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`bg-${stressIndicator.color}-50 border border-${stressIndicator.color}-200 rounded-lg p-4`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Stress Level</span>
              <stressIndicator.icon className={`w-4 h-4 text-${stressIndicator.color}-600`} />
            </div>
            <div className={`text-2xl font-bold text-${stressIndicator.color}-700`}>
              {state.currentStress?.stressLevel.toFixed(0) || '0'}%
            </div>
            <div className={`text-sm text-${stressIndicator.color}-600`}>
              {stressIndicator.label}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Today's Mood</span>
              <Smile className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-700">
              {state.todayMood ? state.todayMood.label : 'Not set'}
            </div>
            <div className="text-sm text-blue-600">
              {state.todayMood ? 'Recorded' : 'Track your mood'}
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Trend</span>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-700">
              {state.currentStress?.trend === 'decreasing' ? '↓' : 
               state.currentStress?.trend === 'increasing' ? '↑' : '→'}
            </div>
            <div className="text-sm text-green-600 capitalize">
              {state.currentStress?.trend || 'Stable'}
            </div>
          </div>
        </div>

        {/* Stress Trend Chart */}
        {state.stressHistory.length > 1 && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">Stress Trend</h4>
            <div className="flex items-end space-x-1 h-20">
              {state.stressHistory.map((level, index) => (
                <div
                  key={index}
                  className={`flex-1 rounded-t ${
                    level < 30 ? 'bg-green-400' :
                    level < 60 ? 'bg-yellow-400' :
                    level < 80 ? 'bg-orange-400' : 'bg-red-400'
                  }`}
                  style={{ height: `${Math.max(4, (level / 100) * 80)}px` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Recommended Actions</h4>
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 bg-${rec.urgency === 'immediate' ? 'red' : 'blue'}-100 text-${rec.urgency === 'immediate' ? 'red' : 'blue'}-700 rounded text-sm capitalize`}>
                      {rec.urgency}
                    </span>
                    <span className="text-sm text-gray-500">{rec.duration} min</span>
                  </div>
                  <h5 className="font-medium text-gray-900 capitalize mb-2">{rec.type}</h5>
                  <div className="space-y-1 text-sm text-gray-600">
                    {rec.instructions.slice(0, 2).map((instruction, i) => (
                      <div key={i}>• {instruction}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mood History */}
        {state.weeklyMoods.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Recent Moods</h4>
            <div className="flex space-x-2">
              {state.weeklyMoods.slice(-7).map((mood, index) => {
                const moodOption = moodOptions.find(m => m.value === mood.value);
                const Icon = moodOption?.icon || Meh;
                
                return (
                  <div key={index} className="flex flex-col items-center p-2 bg-gray-50 rounded-lg">
                    <Icon className={`w-6 h-6 text-${moodOption?.color || 'gray'}-600 mb-1`} />
                    <div className="text-xs text-gray-600">
                      {mood.timestamp.getDate()}/{mood.timestamp.getMonth() + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MindfulnessCenter;