'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Wind,
  Heart,
  Zap,
  Moon,
  Sun,
  Settings,
  Target
} from 'lucide-react';

interface BreathingPattern {
  id: string;
  name: string;
  description: string;
  technique: string;
  inhaleCount: number;
  holdCount: number;
  exhaleCount: number;
  holdAfterExhale?: number;
  cycles: number;
  benefits: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  icon: React.ComponentType<any>;
  color: string;
}

interface BreathingExerciseState {
  selectedPattern: BreathingPattern | null;
  currentPhase: 'inhale' | 'hold' | 'exhale' | 'hold_after_exhale' | 'complete';
  isActive: boolean;
  isPaused: boolean;
  currentCount: number;
  cyclesCompleted: number;
  sessionStartTime: Date | null;
  audioEnabled: boolean;
}

interface BreathingExerciseProps {
  onSessionComplete: (duration: number, pattern: string) => void;
  onStressReduction: (amount: number) => void;
}

const BreathingExercise: React.FC<BreathingExerciseProps> = ({
  onSessionComplete,
  onStressReduction
}) => {
  const timerRef = useRef<NodeJS.Timeout>();
  const audioContextRef = useRef<AudioContext | null>(null);
  
  const [state, setState] = useState<BreathingExerciseState>({
    selectedPattern: null,
    currentPhase: 'inhale',
    isActive: false,
    isPaused: false,
    currentCount: 0,
    cyclesCompleted: 0,
    sessionStartTime: null,
    audioEnabled: true
  });

  // Breathing patterns library
  const breathingPatterns: BreathingPattern[] = [
    {
      id: 'box-breathing',
      name: 'Box Breathing',
      description: 'Equal counts for all phases - great for focus and calm',
      technique: '4-4-4-4 breathing pattern',
      inhaleCount: 4,
      holdCount: 4,
      exhaleCount: 4,
      holdAfterExhale: 4,
      cycles: 8,
      benefits: ['Reduces stress', 'Improves focus', 'Calms nervous system'],
      difficulty: 'beginner',
      icon: Target,
      color: 'blue'
    },
    {
      id: 'coding-focus',
      name: 'Coding Focus',
      description: 'Optimized for mental clarity and sustained attention',
      technique: '4-2-6 breathing for developer focus',
      inhaleCount: 4,
      holdCount: 2,
      exhaleCount: 6,
      cycles: 10,
      benefits: ['Enhances concentration', 'Reduces mental fatigue', 'Boosts alertness'],
      difficulty: 'beginner',
      icon: Zap,
      color: 'purple'
    },
    {
      id: 'debug-calm',
      name: 'Debug Calm',
      description: 'Quick stress relief when debugging gets frustrating',
      technique: '3-3-6 calming breath',
      inhaleCount: 3,
      holdCount: 3,
      exhaleCount: 6,
      cycles: 6,
      benefits: ['Quick stress relief', 'Clears mental blocks', 'Restores patience'],
      difficulty: 'beginner',
      icon: Wind,
      color: 'green'
    },
    {
      id: 'energizing',
      name: 'Energizing Breath',
      description: 'Boost energy levels during afternoon slumps',
      technique: '4-1-4-1 energizing pattern',
      inhaleCount: 4,
      holdCount: 1,
      exhaleCount: 4,
      holdAfterExhale: 1,
      cycles: 12,
      benefits: ['Increases alertness', 'Boosts energy', 'Combats fatigue'],
      difficulty: 'intermediate',
      icon: Sun,
      color: 'orange'
    },
    {
      id: 'relaxation',
      name: 'Deep Relaxation',
      description: 'End-of-day relaxation and stress release',
      technique: '4-7-8 relaxation technique',
      inhaleCount: 4,
      holdCount: 7,
      exhaleCount: 8,
      cycles: 8,
      benefits: ['Deep relaxation', 'Reduces anxiety', 'Promotes sleep'],
      difficulty: 'intermediate',
      icon: Moon,
      color: 'indigo'
    },
    {
      id: 'heart-coherence',
      name: 'Heart Coherence',
      description: 'Synchronize heart rate variability for optimal performance',
      technique: '5-5 heart coherence breathing',
      inhaleCount: 5,
      holdCount: 0,
      exhaleCount: 5,
      cycles: 12,
      benefits: ['Improves HRV', 'Emotional balance', 'Peak performance'],
      difficulty: 'intermediate',
      icon: Heart,
      color: 'red'
    }
  ];

  /**
   * Initialize audio context
   */
  const initializeAudio = useCallback(() => {
    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Audio context not supported:', error);
    }
  }, []);

  /**
   * Play audio cue
   */
  const playAudioCue = useCallback((frequency: number, duration: number = 0.1) => {
    if (!state.audioEnabled || !audioContextRef.current) return;

    try {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);

      oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, audioContextRef.current.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + duration);

      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + duration);
    } catch (error) {
      console.error('Failed to play audio cue:', error);
    }
  }, [state.audioEnabled]);

  /**
   * Start breathing exercise
   */
  const startExercise = (pattern: BreathingPattern) => {
    setState(prev => ({
      ...prev,
      selectedPattern: pattern,
      currentPhase: 'inhale',
      isActive: true,
      isPaused: false,
      currentCount: pattern.inhaleCount,
      cyclesCompleted: 0,
      sessionStartTime: new Date()
    }));

    playAudioCue(440, 0.2); // Start chime
    startPhaseTimer(pattern, 'inhale', pattern.inhaleCount);
  };

  /**
   * Start phase timer
   */
  const startPhaseTimer = (pattern: BreathingPattern, phase: typeof state.currentPhase, count: number) => {
    setState(prev => ({ ...prev, currentPhase: phase, currentCount: count }));
    
    timerRef.current = setInterval(() => {
      setState(prev => {
        const newCount = prev.currentCount - 1;
        
        if (newCount <= 0) {
          // Move to next phase
          const nextPhase = getNextPhase(prev.currentPhase, pattern);
          
          if (nextPhase === 'complete') {
            completeExercise();
            return {
              ...prev,
              currentPhase: 'complete',
              isActive: false
            };
          }
          
          const nextCount = getPhaseCount(nextPhase, pattern);
          
          // Play transition audio cue
          if (prev.audioEnabled) {
            const frequency = getPhaseFrequency(nextPhase);
            playAudioCue(frequency, 0.15);
          }
          
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          
          startPhaseTimer(pattern, nextPhase, nextCount);
          
          return {
            ...prev,
            currentPhase: nextPhase,
            currentCount: nextCount
          };
        }
        
        return {
          ...prev,
          currentCount: newCount
        };
      });
    }, 1000);
  };

  /**
   * Get next phase in breathing cycle
   */
  const getNextPhase = (currentPhase: typeof state.currentPhase, pattern: BreathingPattern): typeof state.currentPhase => {
    switch (currentPhase) {
      case 'inhale':
        return pattern.holdCount > 0 ? 'hold' : 'exhale';
      case 'hold':
        return 'exhale';
      case 'exhale':
        if (pattern.holdAfterExhale && pattern.holdAfterExhale > 0) {
          return 'hold_after_exhale';
        } else {
          const nextCycle = state.cyclesCompleted + 1;
          return nextCycle < pattern.cycles ? 'inhale' : 'complete';
        }
      case 'hold_after_exhale':
        const nextCycle = state.cyclesCompleted + 1;
        setState(prev => ({ ...prev, cyclesCompleted: nextCycle }));
        return nextCycle < pattern.cycles ? 'inhale' : 'complete';
      default:
        return 'complete';
    }
  };

  /**
   * Get count for breathing phase
   */
  const getPhaseCount = (phase: typeof state.currentPhase, pattern: BreathingPattern): number => {
    switch (phase) {
      case 'inhale':
        return pattern.inhaleCount;
      case 'hold':
        return pattern.holdCount;
      case 'exhale':
        return pattern.exhaleCount;
      case 'hold_after_exhale':
        return pattern.holdAfterExhale || 0;
      default:
        return 0;
    }
  };

  /**
   * Get audio frequency for phase
   */
  const getPhaseFrequency = (phase: typeof state.currentPhase): number => {
    switch (phase) {
      case 'inhale':
        return 523; // C5
      case 'hold':
        return 659; // E5
      case 'exhale':
        return 392; // G4
      case 'hold_after_exhale':
        return 330; // E4
      default:
        return 440;
    }
  };

  /**
   * Complete exercise
   */
  const completeExercise = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    if (state.sessionStartTime && state.selectedPattern) {
      const duration = (Date.now() - state.sessionStartTime.getTime()) / 1000;
      onSessionComplete(duration, state.selectedPattern.name);
      
      // Estimate stress reduction based on pattern and duration
      const stressReduction = Math.min(15, duration / 60 * 5);
      onStressReduction(stressReduction);
    }
    
    // Play completion chime
    playAudioCue(880, 0.3);
    
    setState(prev => ({
      ...prev,
      currentPhase: 'complete',
      isActive: false
    }));
  };

  /**
   * Get phase instruction text
   */
  const getPhaseInstruction = (phase: typeof state.currentPhase): string => {
    switch (phase) {
      case 'inhale':
        return 'Breathe in slowly';
      case 'hold':
        return 'Hold your breath';
      case 'exhale':
        return 'Breathe out slowly';
      case 'hold_after_exhale':
        return 'Hold empty';
      case 'complete':
        return 'Exercise complete';
      default:
        return 'Get ready';
    }
  };

  /**
   * Get visual element scale based on phase
   */
  const getVisualScale = (): number => {
    if (state.currentPhase === 'inhale') {
      const progress = 1 - (state.currentCount / (state.selectedPattern?.inhaleCount || 1));
      return 0.5 + (progress * 0.5); // Scale from 0.5 to 1
    } else if (state.currentPhase === 'exhale') {
      const progress = state.currentCount / (state.selectedPattern?.exhaleCount || 1);
      return 0.5 + (progress * 0.5); // Scale from 1 to 0.5
    }
    return 1; // Hold phases
  };

  /**
   * Get visual element color
   */
  const getVisualColor = (): string => {
    switch (state.currentPhase) {
      case 'inhale':
        return '#3B82F6'; // Blue
      case 'hold':
        return '#F59E0B'; // Yellow
      case 'exhale':
        return '#10B981'; // Green
      case 'hold_after_exhale':
        return '#8B5CF6'; // Purple
      default:
        return '#6B7280'; // Gray
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-100 rounded-lg">
            <Wind className="w-5 h-5 text-cyan-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Breathing Exercise</h3>
            <p className="text-sm text-gray-500">Interactive breathing guides</p>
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
          
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Exercise */}
      <AnimatePresence>
        {state.isActive && state.selectedPattern && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center mb-8"
          >
            {/* Visual Guide */}
            <div className="mb-6">
              <div className="flex justify-center">
                <motion.div
                  className="w-40 h-40 rounded-full border-4 flex items-center justify-center"
                  style={{ 
                    borderColor: getVisualColor(),
                    backgroundColor: `${getVisualColor()}20`
                  }}
                  animate={{ 
                    scale: getVisualScale(),
                    borderWidth: state.currentPhase === 'hold' || state.currentPhase === 'hold_after_exhale' ? 6 : 4
                  }}
                  transition={{ 
                    duration: 1, 
                    ease: "easeInOut" 
                  }}
                >
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-1" style={{ color: getVisualColor() }}>
                      {state.currentCount}
                    </div>
                    <div className="text-sm font-medium text-gray-600">
                      {getPhaseInstruction(state.currentPhase)}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Phase Info */}
            <div className="mb-6">
              <div className="text-2xl font-bold text-gray-900 mb-2">
                {state.selectedPattern.name}
              </div>
              
              <div className="text-lg text-gray-600 mb-4">
                Cycle {state.cyclesCompleted + 1} of {state.selectedPattern.cycles}
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                  className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((state.cyclesCompleted) / state.selectedPattern.cycles) * 100}%`
                  }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => {
                  if (timerRef.current) clearInterval(timerRef.current);
                  setState(prev => ({ ...prev, isActive: false, selectedPattern: null }));
                }}
                className="flex items-center space-x-2 px-6 py-3 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              >
                <Square className="w-5 h-5" />
                <span>Stop</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Message */}
      <AnimatePresence>
        {state.currentPhase === 'complete' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center mb-8 bg-green-50 border border-green-200 rounded-lg p-6"
          >
            <div className="text-green-600 text-6xl mb-4">✓</div>
            <h4 className="text-xl font-bold text-green-800 mb-2">Exercise Complete!</h4>
            <p className="text-green-700 mb-4">
              Great job! You completed {state.cyclesCompleted} cycles of {state.selectedPattern?.name}.
            </p>
            
            <button
              onClick={() => setState(prev => ({ ...prev, currentPhase: 'inhale', selectedPattern: null }))}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              Choose Another Exercise
            </button>
          </motion.div>
        )}
      </AnimatePresence>

  // Initialize audio on mount
  useEffect(() => {
    initializeAudio();
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [initializeAudio]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-100 rounded-lg">
            <Wind className="w-5 h-5 text-cyan-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Breathing Exercise</h3>
            <p className="text-sm text-gray-500">Interactive breathing guides</p>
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
          
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BreathingExercise;