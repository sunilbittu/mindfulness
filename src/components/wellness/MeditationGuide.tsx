'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  Square,
  SkipForward,
  Volume2,
  VolumeX,
  Clock,
  Star,
  BookOpen,
  Brain,
  Heart,
  Zap,
  Coffee,
  Target,
  Award,
  Settings,
  Headphones
} from 'lucide-react';
import { meditationLibrary, MeditationStep } from '../../lib/meditationLibrary';
import {
  MeditationProgram,
  MeditationSession,
  MeditationTheme,
  CodingChallenge,
  MeditationPreferences,
  DeveloperState,
  AudioCue
} from '../../types';

interface MeditationGuideState {
  selectedProgram: MeditationProgram | null;
  currentSession: MeditationSession | null;
  currentStep: MeditationStep | null;
  isPlaying: boolean;
  isPaused: boolean;
  stepTimer: number;
  audioEnabled: boolean;
  volume: number;
  showPreferences: boolean;
  sessionHistory: MeditationSession[];
  preferences: MeditationPreferences;
}

interface MeditationGuideProps {
  developerState: DeveloperState;
  timeAvailable?: number;
  onSessionComplete: (session: MeditationSession) => void;
  onStressReduction: (amount: number) => void;
}

const MeditationGuide: React.FC<MeditationGuideProps> = ({
  developerState,
  timeAvailable = 600, // 10 minutes default
  onSessionComplete,
  onStressReduction
}) => {
  const timerRef = useRef<NodeJS.Timeout>();
  const sessionStartRef = useRef<Date>();
  
  const [state, setState] = useState<MeditationGuideState>({
    selectedProgram: null,
    currentSession: null,
    currentStep: null,
    isPlaying: false,
    isPaused: false,
    stepTimer: 0,
    audioEnabled: true,
    volume: 0.7,
    showPreferences: false,
    sessionHistory: [],
    preferences: {
      experienceLevel: 'beginner',
      preferredThemes: [MeditationTheme.STRESS_RELIEF, MeditationTheme.FOCUS],
      preferredInstructors: ['AI Guide'],
      sessionDuration: 300,
      audioEnabled: true,
      reminderFrequency: 'daily'
    }
  });

  /**
   * Get theme icon
   */
  const getThemeIcon = (theme: MeditationTheme) => {
    switch (theme) {
      case MeditationTheme.FOCUS:
        return Target;
      case MeditationTheme.STRESS_RELIEF:
        return Heart;
      case MeditationTheme.CREATIVITY:
        return Brain;
      case MeditationTheme.ENERGY:
        return Zap;
      default:
        return BookOpen;
    }
  };

  /**
   * Get theme color
   */
  const getThemeColor = (theme: MeditationTheme): string => {
    switch (theme) {
      case MeditationTheme.FOCUS:
        return 'blue';
      case MeditationTheme.STRESS_RELIEF:
        return 'green';
      case MeditationTheme.CREATIVITY:
        return 'purple';
      case MeditationTheme.ENERGY:
        return 'orange';
      default:
        return 'gray';
    }
  };

  /**
   * Get recommended programs
   */
  const getRecommendedPrograms = useCallback(() => {
    return meditationLibrary.getRecommendedPrograms(
      developerState.stressLevel,
      developerState.focusLevel,
      timeAvailable,
      state.preferences
    );
  }, [developerState.stressLevel, developerState.focusLevel, timeAvailable, state.preferences]);

  /**
   * Start a meditation session
   */
  const startSession = async (program: MeditationProgram) => {
    const session = await meditationLibrary.startSession(program.id, state.preferences);
    if (!session) return;

    const firstStep = program.steps[0];
    sessionStartRef.current = new Date();

    setState(prev => ({
      ...prev,
      selectedProgram: program,
      currentSession: session,
      currentStep: firstStep,
      isPlaying: true,
      isPaused: false,
      stepTimer: firstStep.duration
    }));

    startStepTimer();
  };

  /**
   * Start step timer
   */
  const startStepTimer = () => {
    timerRef.current = setInterval(() => {
      setState(prev => {
        const newTimer = prev.stepTimer - 1;
        
        if (newTimer <= 0) {
          // Move to next step or complete session
          if (prev.currentSession && prev.selectedProgram) {
            const currentStepIndex = prev.selectedProgram.steps.findIndex(
              step => step.id === prev.currentStep?.id
            );
            
            if (currentStepIndex < prev.selectedProgram.steps.length - 1) {
              const nextStep = prev.selectedProgram.steps[currentStepIndex + 1];
              
              // Play audio cue for new step
              if (nextStep.audioCue && prev.audioEnabled) {
                meditationLibrary.playAudioCue(nextStep.audioCue);
              }
              
              return {
                ...prev,
                currentStep: nextStep,
                stepTimer: nextStep.duration
              };
            } else {
              // Session complete
              completeSession();
              return {
                ...prev,
                isPlaying: false,
                stepTimer: 0
              };
            }
          }
        }
        
        // Update session progress
        if (prev.currentSession && sessionStartRef.current) {
          const timeElapsed = (Date.now() - sessionStartRef.current.getTime()) / 1000;
          const stepIndex = prev.selectedProgram?.steps.findIndex(
            step => step.id === prev.currentStep?.id
          ) || 0;
          
          meditationLibrary.updateSessionProgress(stepIndex, timeElapsed);
        }
        
        return {
          ...prev,
          stepTimer: newTimer
        };
      });
    }, 1000);
  };

  /**
   * Pause/Resume session
   */
  const togglePlayPause = () => {
    if (state.isPlaying && !state.isPaused) {
      // Pause
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setState(prev => ({ ...prev, isPaused: true }));
    } else {
      // Resume
      setState(prev => ({ ...prev, isPaused: false }));
      startStepTimer();
    }
  };

  /**
   * Skip to next step
   */
  const skipToNextStep = () => {
    if (!state.selectedProgram || !state.currentStep) return;
    
    const currentStepIndex = state.selectedProgram.steps.findIndex(
      step => step.id === state.currentStep?.id
    );
    
    if (currentStepIndex < state.selectedProgram.steps.length - 1) {
      const nextStep = state.selectedProgram.steps[currentStepIndex + 1];
      setState(prev => ({
        ...prev,
        currentStep: nextStep,
        stepTimer: nextStep.duration
      }));
    }
  };

  /**
   * Stop session
   */
  const stopSession = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    setState(prev => ({
      ...prev,
      selectedProgram: null,
      currentSession: null,
      currentStep: null,
      isPlaying: false,
      isPaused: false,
      stepTimer: 0
    }));
  };

  /**
   * Complete session
   */
  const completeSession = () => {
    if (!state.currentSession) return;
    
    const completedSession = meditationLibrary.completeSession(5); // Default rating
    if (completedSession) {
      setState(prev => ({
        ...prev,
        sessionHistory: [...prev.sessionHistory, completedSession],
        selectedProgram: null,
        currentSession: null,
        currentStep: null,
        isPlaying: false,
        stepTimer: 0
      }));
      
      onSessionComplete(completedSession);
      
      // Estimate stress reduction
      const stressReduction = Math.min(20, developerState.stressLevel * 0.3);
      onStressReduction(stressReduction);
    }
  };

  /**
   * Rate completed session
   */
  const rateSession = (sessionId: string, rating: number) => {
    setState(prev => ({
      ...prev,
      sessionHistory: prev.sessionHistory.map(session => 
        session.id === sessionId 
          ? { ...session, userRating: rating }
          : session
      )
    }));
  };

  /**
   * Format time display
   */
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const recommendedPrograms = getRecommendedPrograms();
  const allPrograms = meditationLibrary.getAllPrograms();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Brain className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Meditation Guide</h3>
            <p className="text-sm text-gray-500">Mindfulness for developers</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setState(prev => ({ ...prev, audioEnabled: !prev.audioEnabled }))}
            className={`p-2 rounded-lg transition-colors ${
              state.audioEnabled
                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            {state.audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          
          <button
            onClick={() => setState(prev => ({ ...prev, showPreferences: !prev.showPreferences }))}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Session */}
      <AnimatePresence>
        {state.currentSession && state.currentStep && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-6"
          >
            <div className="text-center">
              <div className="mb-4">
                <h4 className="text-xl font-semibold text-gray-900">
                  {state.selectedProgram?.name}
                </h4>
                <p className="text-gray-600">{state.currentStep.instruction}</p>
              </div>

              {/* Visual Cue */}
              {state.currentStep.visualCue && (
                <div className="mb-6">
                  {state.currentStep.visualCue.type === 'breath_circle' && (
                    <div className="flex justify-center">
                      <motion.div
                        className="w-32 h-32 bg-indigo-200 rounded-full flex items-center justify-center"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.6, 1, 0.6]
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        <span className="text-indigo-700 font-medium">Breathe</span>
                      </motion.div>
                    </div>
                  )}
                  
                  {state.currentStep.visualCue.type === 'text' && (
                    <div className="bg-white rounded-lg p-4 border border-indigo-200">
                      <p className="text-gray-700">{state.currentStep.visualCue.content}</p>
                    </div>
                  )}
                  
                  {state.currentStep.visualCue.type === 'waves' && (
                    <div className="flex justify-center space-x-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <motion.div
                          key={i}
                          className="w-2 bg-indigo-400 rounded-full"
                          animate={{
                            height: [20, 40, 20]
                          }}
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            delay: i * 0.2
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Timer */}
              <div className="mb-6">
                <div className="text-4xl font-bold text-indigo-600 mb-2">
                  {formatTime(state.stepTimer)}
                </div>
                
                <div className="w-full bg-indigo-200 rounded-full h-2">
                  <div
                    className="bg-indigo-500 h-2 rounded-full transition-all duration-1000"
                    style={{
                      width: `${100 - (state.stepTimer / (state.currentStep.duration || 1)) * 100}%`
                    }}
                  />
                </div>
              </div>

              {/* Controls */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={togglePlayPause}
                  className="flex items-center space-x-2 px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                >
                  {state.isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  <span>{state.isPaused ? 'Resume' : 'Pause'}</span>
                </button>
                
                <button
                  onClick={skipToNextStep}
                  className="flex items-center space-x-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <SkipForward className="w-5 h-5" />
                  <span>Skip</span>
                </button>
                
                <button
                  onClick={stopSession}
                  className="flex items-center space-x-2 px-4 py-3 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Square className="w-5 h-5" />
                  <span>Stop</span>
                </button>
              </div>

              {/* Progress */}
              <div className="mt-4 text-sm text-gray-600">
                Step {(state.selectedProgram?.steps.findIndex(s => s.id === state.currentStep?.id) || 0) + 1} of {state.selectedProgram?.steps.length}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Program Selection */}
      {!state.currentSession && (
        <div>
          {/* Recommendations */}
          {recommendedPrograms.length > 0 && (
            <div className="mb-6">
              <h4 className="flex items-center space-x-2 font-medium text-gray-900 mb-3">
                <Star className="w-4 h-4 text-yellow-500" />
                <span>Recommended for You</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendedPrograms.map((program) => {
                  const ThemeIcon = getThemeIcon(program.theme);
                  const themeColor = getThemeColor(program.theme);
                  
                  return (
                    <motion.div
                      key={program.id}
                      whileHover={{ scale: 1.02 }}
                      className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-gray-300 transition-colors"
                      onClick={() => startSession(program)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 bg-${themeColor}-100 rounded-lg`}>
                          <ThemeIcon className={`w-4 h-4 text-${themeColor}-600`} />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-medium text-gray-900">{program.name}</h5>
                            <div className="flex items-center space-x-1 text-xs text-gray-500">
                              <Clock className="w-3 h-3" />
                              <span>{Math.round(program.duration / 60)}m</span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{program.description}</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex space-x-1">
                              {program.tags?.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            
                            <span className="text-xs text-gray-500 capitalize">
                              {program.difficulty}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* All Programs */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">All Programs</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allPrograms.map((program) => {
                const ThemeIcon = getThemeIcon(program.theme);
                const themeColor = getThemeColor(program.theme);
                
                return (
                  <motion.div
                    key={program.id}
                    whileHover={{ scale: 1.02 }}
                    className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-gray-300 transition-colors"
                    onClick={() => startSession(program)}
                  >
                    <div className="text-center">
                      <div className={`inline-flex p-3 bg-${themeColor}-100 rounded-lg mb-3`}>
                        <ThemeIcon className={`w-6 h-6 text-${themeColor}-600`} />
                      </div>
                      
                      <h5 className="font-medium text-gray-900 mb-2">{program.name}</h5>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{program.description}</p>
                      
                      <div className="flex items-center justify-center space-x-4 text-xs text-gray-500 mb-3">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{Math.round(program.duration / 60)}m</span>
                        </div>
                        
                        <span className="capitalize">{program.difficulty}</span>
                      </div>
                      
                      <button className={`w-full py-2 px-4 bg-${themeColor}-500 text-white rounded-lg hover:bg-${themeColor}-600 transition-colors text-sm`}>
                        Start Session
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Session History */}
      {state.sessionHistory.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-3">Recent Sessions</h4>
          
          <div className="space-y-2">
            {state.sessionHistory.slice(-5).reverse().map((session) => (
              <div key={session.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div>
                    <span className="text-sm font-medium text-gray-900">
                      {allPrograms.find(p => p.id === session.programId)?.name}
                    </span>
                    <p className="text-xs text-gray-500">
                      {session.startTime.toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {session.userRating && (
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3 h-3 ${
                            star <= session.userRating!
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                  
                  <span className="text-xs text-gray-500">
                    {Math.round(session.progress.completionPercentage)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeditationGuide;