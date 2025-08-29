'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Play,
  Pause,
  SkipForward,
  Settings,
  Target,
  TrendingUp,
  Calendar,
  Bell,
  BellOff,
  Award,
  Timer,
  Activity,
  CheckCircle,
  XCircle,
  RefreshCw,
  Zap,
  Coffee
} from 'lucide-react';
import { aiBreakEngine } from '../../lib/aiBreakEngine';
import { exerciseLibrary, DetailedExercise } from '../../lib/exerciseLibrary';
import { movementGamification } from '../../lib/movementGamification';
import {
  EnhancedBiometricData,
  DeveloperState,
  WorkSession,
  EnhancedBreakRecommendation,
  BreakType,
  Exercise,
  MovementChallenge
} from '../../types';

interface BreakSchedulerState {
  isActive: boolean;
  currentBreak: EnhancedBreakRecommendation | null;
  nextBreak: EnhancedBreakRecommendation | null;
  timeUntilNextBreak: number;
  isInBreak: boolean;
  breakStartTime: Date | null;
  breakTimer: number;
  selectedExercises: DetailedExercise[];
  currentExercise: DetailedExercise | null;
  exerciseTimer: number;
  notificationsEnabled: boolean;
  adaptiveMode: boolean;
  breakHistory: EnhancedBreakRecommendation[];
  userPreferences: BreakPreferences;
}

interface BreakPreferences {
  preferredTypes: BreakType[];
  favoriteExercises: string[];
  notificationStyle: 'gentle' | 'standard' | 'persistent';
  autoStart: boolean;
  skipWeekends: boolean;
  workingHours: { start: number; end: number };
}

interface BreakSchedulerProps {
  developerState: DeveloperState;
  biometricData: EnhancedBiometricData;
  workHistory: WorkSession[];
  onBreakStarted: (breakRec: EnhancedBreakRecommendation) => void;
  onBreakCompleted: (breakRec: EnhancedBreakRecommendation, rating: number) => void;
  onExerciseCompleted: (exercise: DetailedExercise) => void;
}

const BreakScheduler: React.FC<BreakSchedulerProps> = ({
  developerState,
  biometricData,
  workHistory,
  onBreakStarted,
  onBreakCompleted,
  onExerciseCompleted
}) => {
  const timerRef = useRef<NodeJS.Timeout>();
  const breakTimerRef = useRef<NodeJS.Timeout>();
  const exerciseTimerRef = useRef<NodeJS.Timeout>();
  const notificationRef = useRef<Notification | null>(null);

  const [state, setState] = useState<BreakSchedulerState>({
    isActive: false,
    currentBreak: null,
    nextBreak: null,
    timeUntilNextBreak: 0,
    isInBreak: false,
    breakStartTime: null,
    breakTimer: 0,
    selectedExercises: [],
    currentExercise: null,
    exerciseTimer: 0,
    notificationsEnabled: true,
    adaptiveMode: true,
    breakHistory: [],
    userPreferences: {
      preferredTypes: [BreakType.MICRO, BreakType.SHORT],
      favoriteExercises: [],
      notificationStyle: 'standard',
      autoStart: false,
      skipWeekends: false,
      workingHours: { start: 9, end: 17 }
    }
  });

  /**
   * Initialize break scheduler
   */
  const initializeScheduler = useCallback(() => {
    if (state.isActive) return;

    setState(prev => ({ ...prev, isActive: true }));
    calculateNextBreak();
    startSchedulingLoop();
  }, [state.isActive]);

  /**
   * Calculate next break recommendation
   */
  const calculateNextBreak = useCallback(async () => {
    try {
      const prediction = aiBreakEngine.calculateOptimalBreakTiming(
        developerState,
        biometricData,
        workHistory
      );

      const breakRecommendation = aiBreakEngine.generateBreakRecommendation(prediction);
      const timeUntil = prediction.optimalTiming.getTime() - Date.now();

      setState(prev => ({
        ...prev,
        nextBreak: breakRecommendation,
        timeUntilNextBreak: Math.max(0, timeUntil)
      }));
    } catch (error) {
      console.error('Failed to calculate next break:', error);
    }
  }, [developerState, biometricData, workHistory]);

  /**
   * Start the scheduling loop
   */
  const startSchedulingLoop = useCallback(() => {
    timerRef.current = setInterval(() => {
      setState(prev => {
        const newTimeUntil = Math.max(0, prev.timeUntilNextBreak - 1000);
        
        // Time for break notification
        if (newTimeUntil <= 60000 && newTimeUntil > 59000 && prev.notificationsEnabled) {
          showBreakNotification(prev.nextBreak);
        }
        
        // Time for break
        if (newTimeUntil <= 0 && prev.nextBreak && !prev.isInBreak) {
          triggerBreak(prev.nextBreak);
        }

        return {
          ...prev,
          timeUntilNextBreak: newTimeUntil
        };
      });
    }, 1000);
  }, []);

  /**
   * Show break notification
   */
  const showBreakNotification = (breakRec: EnhancedBreakRecommendation | null) => {
    if (!breakRec || !('Notification' in window)) return;

    if (Notification.permission === 'granted') {
      notificationRef.current = new Notification('Wellness Break Time! 🧘‍♀️', {
        body: `Time for a ${breakRec.duration}-minute ${breakRec.type} break`,
        icon: '/icons/wellness.png',
        tag: 'wellness-break'
      });

      notificationRef.current.onclick = () => {
        window.focus();
        triggerBreak(breakRec);
      };
    }
  };

  /**
   * Request notification permission
   */
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) return;

    const permission = await Notification.requestPermission();
    setState(prev => ({
      ...prev,
      notificationsEnabled: permission === 'granted'
    }));
  };

  /**
   * Trigger a break
   */
  const triggerBreak = (breakRec: EnhancedBreakRecommendation) => {
    // Get recommended exercises
    const recommendedExercises = exerciseLibrary.getRecommendedExercises(
      breakRec.type,
      ['neck', 'eyes', 'posture'], // Target areas
      state.userPreferences.favoriteExercises
    );

    setState(prev => ({
      ...prev,
      currentBreak: breakRec,
      isInBreak: true,
      breakStartTime: new Date(),
      breakTimer: breakRec.duration * 60,
      selectedExercises: recommendedExercises,
      currentExercise: recommendedExercises[0] || null
    }));

    onBreakStarted(breakRec);
    startBreakTimer();

    // Auto-start if enabled
    if (state.userPreferences.autoStart) {
      startExercise(recommendedExercises[0]);
    }
  };

  /**
   * Start break timer
   */
  const startBreakTimer = () => {
    breakTimerRef.current = setInterval(() => {
      setState(prev => {
        const newTime = Math.max(0, prev.breakTimer - 1);
        
        if (newTime === 0) {
          completeBreak();
        }
        
        return { ...prev, breakTimer: newTime };
      });
    }, 1000);
  };

  /**
   * Start an exercise
   */
  const startExercise = (exercise: DetailedExercise | null) => {
    if (!exercise) return;

    setState(prev => ({
      ...prev,
      currentExercise: exercise,
      exerciseTimer: exercise.duration
    }));

    exerciseTimerRef.current = setInterval(() => {
      setState(prev => {
        const newTime = Math.max(0, prev.exerciseTimer - 1);
        
        if (newTime === 0) {
          completeExercise();
        }
        
        return { ...prev, exerciseTimer: newTime };
      });
    }, 1000);
  };

  /**
   * Complete current exercise
   */
  const completeExercise = () => {
    if (exerciseTimerRef.current) {
      clearInterval(exerciseTimerRef.current);
    }

    const { currentExercise } = state;
    if (currentExercise) {
      onExerciseCompleted(currentExercise);
      
      // Update gamification
      movementGamification.updateProgress('exercise', 1);
    }

    setState(prev => ({
      ...prev,
      currentExercise: null,
      exerciseTimer: 0
    }));
  };

  /**
   * Complete break
   */
  const completeBreak = () => {
    if (breakTimerRef.current) {
      clearInterval(breakTimerRef.current);
    }

    const { currentBreak } = state;
    if (currentBreak) {
      setState(prev => ({
        ...prev,
        breakHistory: [...prev.breakHistory, currentBreak].slice(-20), // Keep last 20
        currentBreak: null,
        isInBreak: false,
        breakStartTime: null,
        breakTimer: 0,
        selectedExercises: [],
        currentExercise: null
      }));

      // Default rating for auto-completed breaks
      onBreakCompleted(currentBreak, 3);
      
      // Update gamification
      movementGamification.updateProgress('break', 1);
      
      // Set last break time and calculate next
      aiBreakEngine.setLastBreakTime(new Date());
      setTimeout(calculateNextBreak, 1000);
    }
  };

  /**
   * Skip current break
   */
  const skipBreak = () => {
    if (state.currentBreak) {
      setState(prev => ({
        ...prev,
        currentBreak: null,
        isInBreak: false,
        breakStartTime: null,
        breakTimer: 0,
        selectedExercises: [],
        currentExercise: null
      }));

      if (breakTimerRef.current) {
        clearInterval(breakTimerRef.current);
      }
      if (exerciseTimerRef.current) {
        clearInterval(exerciseTimerRef.current);
      }

      // Calculate next break
      setTimeout(calculateNextBreak, 1000);
    }
  };

  /**
   * Postpone current break
   */
  const postponeBreak = (minutes: number = 5) => {
    setState(prev => ({
      ...prev,
      timeUntilNextBreak: minutes * 60 * 1000,
      currentBreak: null,
      isInBreak: false
    }));

    if (breakTimerRef.current) {
      clearInterval(breakTimerRef.current);
    }
  };

  /**
   * Get active challenges related to breaks
   */
  const getActiveChallenges = (): MovementChallenge[] => {
    return movementGamification.getActiveChallenges().filter(
      challenge => challenge.target.metric === 'breaks' || challenge.target.metric === 'exercises'
    );
  };

  /**
   * Format time display
   */
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Format duration display
   */
  const formatDuration = (ms: number): string => {
    const totalMinutes = Math.floor(ms / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Initialize scheduler on component mount
  useEffect(() => {
    if (!state.isActive) {
      initializeScheduler();
    }

    // Request notification permission
    requestNotificationPermission();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (breakTimerRef.current) clearInterval(breakTimerRef.current);
      if (exerciseTimerRef.current) clearInterval(exerciseTimerRef.current);
    };
  }, [initializeScheduler, state.isActive]);

  // Recalculate breaks when biometric data changes
  useEffect(() => {
    if (state.isActive && state.adaptiveMode && !state.isInBreak) {
      calculateNextBreak();
    }
  }, [biometricData.eyeHealth.strainLevel, biometricData.postureAnalysis.upperBodyAlignment, calculateNextBreak, state.isActive, state.adaptiveMode, state.isInBreak]);

  const activeChallenges = getActiveChallenges();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <Timer className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Smart Break Scheduler</h3>
            <p className="text-sm text-gray-500">AI-powered wellness breaks</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setState(prev => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }))}
            className={`p-2 rounded-lg transition-colors ${
              state.notificationsEnabled
                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            {state.notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
          
          <button
            onClick={() => setState(prev => ({ ...prev, adaptiveMode: !prev.adaptiveMode }))}
            className={`p-2 rounded-lg transition-colors ${
              state.adaptiveMode
                ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            <Zap className="w-4 h-4" />
          </button>

          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Current Break or Next Break Info */}
      {state.isInBreak && state.currentBreak ? (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Coffee className="w-6 h-6 text-green-600" />
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Break Time!</h4>
                <p className="text-sm text-gray-600 capitalize">
                  {state.currentBreak.type} break • {state.currentBreak.duration} minutes
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                {formatTime(state.breakTimer)}
              </div>
              <p className="text-xs text-gray-500">remaining</p>
            </div>
          </div>

          <p className="text-sm text-gray-700 mb-4">{state.currentBreak.reason}</p>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => completeBreak()}
              className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Complete Break</span>
            </button>
            
            <button
              onClick={() => postponeBreak(5)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Clock className="w-4 h-4" />
              <span>+5 min</span>
            </button>
            
            <button
              onClick={skipBreak}
              className="flex items-center space-x-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              <span>Skip</span>
            </button>
          </div>
        </div>
      ) : (
        state.nextBreak && (
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Target className="w-5 h-5 text-blue-600" />
                <div>
                  <h4 className="font-medium text-gray-900">Next Break</h4>
                  <p className="text-sm text-gray-600 capitalize">
                    {state.nextBreak.type} break • {state.nextBreak.duration} minutes
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-xl font-bold text-blue-600">
                  {formatDuration(state.timeUntilNextBreak)}
                </div>
                <p className="text-xs text-gray-500">until break</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                  style={{ 
                    width: `${Math.max(0, 100 - (state.timeUntilNextBreak / (25 * 60 * 1000)) * 100)}%` 
                  }}
                />
              </div>
            </div>

            <div className="mt-3 flex justify-between items-center">
              <p className="text-sm text-gray-600">{state.nextBreak.reason}</p>
              
              <button
                onClick={() => triggerBreak(state.nextBreak!)}
                className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
              >
                <Play className="w-3 h-3" />
                <span>Take Now</span>
              </button>
            </div>
          </div>
        )
      )}

      {/* Current Exercise */}
      <AnimatePresence>
        {state.currentExercise && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Activity className="w-5 h-5 text-purple-600" />
                <div>
                  <h4 className="font-medium text-gray-900">{state.currentExercise.name}</h4>
                  <p className="text-sm text-gray-600">{state.currentExercise.description}</p>
                </div>
              </div>
              
              <div className="text-xl font-bold text-purple-600">
                {formatTime(state.exerciseTimer)}
              </div>
            </div>

            <div className="space-y-2 mb-4">
              {state.currentExercise.instructions.slice(0, 3).map((instruction, index) => (
                <div key={index} className="flex items-start space-x-2 text-sm">
                  <span className="text-purple-500 font-medium">{instruction.step}.</span>
                  <span className="text-gray-700">{instruction.instruction}</span>
                </div>
              ))}
            </div>

            <button
              onClick={completeExercise}
              className="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
            >
              Mark Complete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recommended Exercises */}
      {state.isInBreak && state.selectedExercises.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Recommended Exercises</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.selectedExercises.map((exercise, index) => (
              <div
                key={exercise.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  state.currentExercise?.id === exercise.id
                    ? 'border-purple-300 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => startExercise(exercise)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900 text-sm">{exercise.name}</h5>
                    <p className="text-xs text-gray-600 mt-1">{exercise.description}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {formatTime(exercise.duration)}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">
                        {exercise.difficulty}
                      </span>
                    </div>
                  </div>
                  
                  {state.currentExercise?.id === exercise.id && (
                    <div className="ml-2">
                      <Play className="w-4 h-4 text-purple-600" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Challenges */}
      {activeChallenges.length > 0 && (
        <div className="mb-6">
          <h4 className="flex items-center space-x-2 font-medium text-gray-900 mb-3">
            <Award className="w-4 h-4 text-yellow-500" />
            <span>Active Challenges</span>
          </h4>
          
          <div className="space-y-3">
            {activeChallenges.slice(0, 2).map((challenge) => (
              <div key={challenge.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{challenge.name}</h5>
                  <span className="text-sm font-bold text-yellow-600">
                    {challenge.progress}/{challenge.target.value}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{challenge.description}</p>
                
                <div className="w-full bg-yellow-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (challenge.progress / challenge.target.value) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Break History */}
      {state.breakHistory.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Recent Breaks</h4>
          <div className="space-y-2">
            {state.breakHistory.slice(-5).reverse().map((breakRec, index) => (
              <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <div>
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {breakRec.type} break
                    </span>
                    <p className="text-xs text-gray-500">{breakRec.duration} minutes</p>
                  </div>
                </div>
                
                <span className="text-xs text-gray-500">
                  {new Date(breakRec.timing).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BreakScheduler;