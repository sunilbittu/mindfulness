'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  AlertTriangle,
  Sun,
  Moon,
  Clock,
  Activity,
  Droplets,
  Target,
  Timer,
  Coffee,
  Lightbulb,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { computerVisionEngine } from '../../lib/computerVisionEngine';
import {
  EyeHealthMetrics,
  EyeBreakRecommendation,
  BlinkAnalysis,
  GazeAnalysis,
  EyeHealthTrackerProps
} from '../../types';

interface EyeHealthState {
  isTracking: boolean;
  eyeHealth: EyeHealthMetrics | null;
  blinkAnalysis: BlinkAnalysis | null;
  gazeAnalysis: GazeAnalysis | null;
  strainLevel: number;
  recommendations: EyeBreakRecommendation[];
  sessionDuration: number;
  lastBlinkTime: number;
  blinkCount: number;
  screenTime: number;
  blueLightLevel: number;
}

const EyeHealthTracker: React.FC<EyeHealthTrackerProps> = ({
  isActive = false,
  onStrainDetected,
  onBreakRecommended
}) => {
  const intervalRef = useRef<NodeJS.Timeout>();
  const blinkIntervalRef = useRef<NodeJS.Timeout>();
  const sessionStartRef = useRef<number>(Date.now());

  const [state, setState] = useState<EyeHealthState>({
    isTracking: false,
    eyeHealth: null,
    blinkAnalysis: null,
    gazeAnalysis: null,
    strainLevel: 0,
    recommendations: [],
    sessionDuration: 0,
    lastBlinkTime: 0,
    blinkCount: 0,
    screenTime: 0,
    blueLightLevel: 65 // Simulated blue light level
  });

  /**
   * Start eye health tracking
   */
  const startTracking = useCallback(() => {
    setState(prev => ({ ...prev, isTracking: true }));
    sessionStartRef.current = Date.now();

    // Start eye health analysis
    intervalRef.current = setInterval(analyzeEyeHealth, 10000); // Every 10 seconds
    
    // Start blink detection (more frequent)
    blinkIntervalRef.current = setInterval(detectBlinks, 1000); // Every second

  }, []);

  /**
   * Stop eye health tracking
   */
  const stopTracking = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      isTracking: false,
      eyeHealth: null,
      recommendations: []
    }));

    if (intervalRef.current) clearInterval(intervalRef.current);
    if (blinkIntervalRef.current) clearInterval(blinkIntervalRef.current);
  }, []);

  /**
   * Analyze eye health metrics
   */
  const analyzeEyeHealth = useCallback(() => {
    const eyeHealth = computerVisionEngine.analyzeEyeHealth();
    const recommendations = generateEyeBreakRecommendations(eyeHealth);
    
    setState(prev => ({
      ...prev,
      eyeHealth,
      strainLevel: eyeHealth.strainLevel,
      recommendations
    }));

    // Trigger callbacks
    onStrainDetected?.(eyeHealth.strainLevel);
    recommendations.forEach(rec => onBreakRecommended?.(rec));

  }, [onStrainDetected, onBreakRecommended]);

  /**
   * Detect blinks (simulated)
   */
  const detectBlinks = useCallback(() => {
    // In a real implementation, this would use computer vision
    // For now, we'll simulate blink detection
    const now = Date.now();
    const timeSinceLastBlink = now - state.lastBlinkTime;
    
    // Simulate natural blinking pattern (10-20 blinks per minute)
    const shouldBlink = Math.random() < 0.25 && timeSinceLastBlink > 2000;
    
    if (shouldBlink) {
      setState(prev => ({
        ...prev,
        lastBlinkTime: now,
        blinkCount: prev.blinkCount + 1
      }));
    }

    // Check for dry eyes (low blink rate)
    if (timeSinceLastBlink > 8000) { // 8 seconds without blinking
      setState(prev => ({
        ...prev,
        strainLevel: Math.min(100, prev.strainLevel + 5)
      }));
    }
  }, [state.lastBlinkTime]);

  /**
   * Generate eye break recommendations
   */
  const generateEyeBreakRecommendations = (eyeHealth: EyeHealthMetrics): EyeBreakRecommendation[] => {
    const recommendations: EyeBreakRecommendation[] = [];

    // 20-20-20 rule recommendation
    if (state.screenTime > 1200) { // 20 minutes
      recommendations.push({
        type: '20-20-20',
        urgency: 'medium',
        duration: 20,
        instructions: [
          'Look at something 20 feet away',
          'Hold for 20 seconds',
          'Blink several times',
          'Return to work refreshed'
        ],
        reason: 'Extended screen time detected'
      });
    }

    // Blink exercise for dry eyes
    if (eyeHealth.dryness > 60) {
      recommendations.push({
        type: 'blink_exercise',
        urgency: 'high',
        duration: 30,
        instructions: [
          'Close eyes gently for 2 seconds',
          'Open and blink rapidly 10 times',
          'Close eyes again for 2 seconds',
          'Repeat 3 times'
        ],
        reason: 'High eye dryness detected'
      });
    }

    // Eye massage for strain
    if (eyeHealth.strainLevel > 70) {
      recommendations.push({
        type: 'eye_massage',
        urgency: 'high',
        duration: 60,
        instructions: [
          'Close eyes and relax',
          'Gently massage temples in circles',
          'Press palms over closed eyes for 10 seconds',
          'Look up, down, left, right slowly'
        ],
        reason: 'High eye strain detected'
      });
    }

    // Distance gazing for focus fatigue
    if (eyeHealth.fatigue > 50) {
      recommendations.push({
        type: 'distance_gaze',
        urgency: 'medium',
        duration: 45,
        instructions: [
          'Stand up and look out a window',
          'Focus on distant objects',
          'Let your eyes relax and wander',
          'Take deep breaths while gazing'
        ],
        reason: 'Eye focus fatigue detected'
      });
    }

    return recommendations;
  };

  /**
   * Get strain level color
   */
  const getStrainColor = (level: number): string => {
    if (level < 30) return 'text-green-500';
    if (level < 60) return 'text-yellow-500';
    if (level < 80) return 'text-orange-500';
    return 'text-red-500';
  };

  /**
   * Get blue light color
   */
  const getBlueLightColor = (level: number): string => {
    if (level < 40) return 'text-green-500';
    if (level < 70) return 'text-yellow-500';
    return 'text-blue-500';
  };

  /**
   * Format time duration
   */
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Update session duration
  useEffect(() => {
    if (state.isTracking) {
      const timer = setInterval(() => {
        const duration = Math.floor((Date.now() - sessionStartRef.current) / 1000);
        setState(prev => ({
          ...prev,
          sessionDuration: duration,
          screenTime: duration
        }));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [state.isTracking]);

  // Handle isActive prop changes
  useEffect(() => {
    if (isActive && !state.isTracking) {
      startTracking();
    } else if (!isActive && state.isTracking) {
      stopTracking();
    }
  }, [isActive, state.isTracking, startTracking, stopTracking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (blinkIntervalRef.current) clearInterval(blinkIntervalRef.current);
    };
  }, []);

  // Calculate blink rate per minute
  const blinkRate = state.sessionDuration > 0 ? 
    Math.round((state.blinkCount / state.sessionDuration) * 60) : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Eye className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Eye Health Tracker</h3>
            <p className="text-sm text-gray-500">Monitor strain, blinks & blue light</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {state.isTracking && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Timer className="w-4 h-4" />
              <span>{formatTime(state.sessionDuration)}</span>
            </div>
          )}
          
          <div className={`w-3 h-3 rounded-full ${
            state.isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
          }`} />
        </div>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Eye Strain Level */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <span className="text-xs text-gray-500">STRAIN</span>
          </div>
          <p className={`text-2xl font-bold ${getStrainColor(state.strainLevel)}`}>
            {state.strainLevel.toFixed(0)}%
          </p>
          <p className="text-xs text-gray-600">
            {state.strainLevel < 30 ? 'Low' :
             state.strainLevel < 60 ? 'Moderate' :
             state.strainLevel < 80 ? 'High' : 'Critical'}
          </p>
        </div>

        {/* Blink Rate */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-5 h-5 text-blue-500" />
            <span className="text-xs text-gray-500">BLINKS</span>
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {blinkRate}
          </p>
          <p className="text-xs text-gray-600">per minute</p>
        </div>

        {/* Blue Light Exposure */}
        <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Sun className="w-5 h-5 text-yellow-500" />
            <span className="text-xs text-gray-500">BLUE LIGHT</span>
          </div>
          <p className={`text-2xl font-bold ${getBlueLightColor(state.blueLightLevel)}`}>
            {state.blueLightLevel}%
          </p>
          <p className="text-xs text-gray-600">exposure</p>
        </div>

        {/* Screen Time */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-5 h-5 text-purple-500" />
            <span className="text-xs text-gray-500">SCREEN TIME</span>
          </div>
          <p className="text-2xl font-bold text-purple-600">
            {Math.floor(state.screenTime / 60)}m
          </p>
          <p className="text-xs text-gray-600">this session</p>
        </div>
      </div>

      {/* Detailed Metrics */}
      {state.eyeHealth && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Detailed Analysis</h4>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Dryness</span>
              <div className="flex items-center space-x-2">
                <Droplets className="w-4 h-4 text-blue-400" />
                <span className="font-medium">{state.eyeHealth.dryness.toFixed(0)}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600">Fatigue</span>
              <div className="flex items-center space-x-2">
                <Coffee className="w-4 h-4 text-amber-500" />
                <span className="font-medium">{state.eyeHealth.fatigue.toFixed(0)}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600">Focus Stability</span>
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-green-500" />
                <span className="font-medium">{state.eyeHealth.gazeStability.toFixed(0)}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600">Screen Distance</span>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-gray-500" />
                <span className="font-medium">{state.eyeHealth.screenDistance}cm</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600">Blink Quality</span>
              <div className="flex items-center space-x-2">
                <Eye className="w-4 h-4 text-blue-500" />
                <span className="font-medium">{state.eyeHealth.blinkQuality.toFixed(0)}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600">Blue Light</span>
              <div className="flex items-center space-x-2">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                <span className="font-medium">{state.eyeHealth.blueLightExposure.toFixed(1)}h</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations */}
      <AnimatePresence>
        {state.recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <h4 className="flex items-center space-x-2 text-sm font-medium text-gray-900">
              <EyeOff className="w-4 h-4 text-blue-500" />
              <span>Eye Health Recommendations</span>
            </h4>

            {state.recommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`border rounded-lg p-4 ${
                  rec.urgency === 'immediate' ? 'border-red-200 bg-red-50' :
                  rec.urgency === 'high' ? 'border-orange-200 bg-orange-50' :
                  rec.urgency === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {rec.type === '20-20-20' && <Timer className="w-4 h-4 text-blue-600" />}
                    {rec.type === 'blink_exercise' && <Activity className="w-4 h-4 text-cyan-600" />}
                    {rec.type === 'eye_massage' && <Target className="w-4 h-4 text-purple-600" />}
                    {rec.type === 'distance_gaze' && <TrendingUp className="w-4 h-4 text-green-600" />}
                    
                    <h5 className="font-medium text-gray-900 capitalize">
                      {rec.type.replace('_', ' ')} Exercise
                    </h5>
                  </div>
                  
                  <span className="text-xs text-gray-500">{rec.duration}s</span>
                </div>

                <p className="text-sm text-gray-600 mb-3">{rec.reason}</p>

                <div className="space-y-1">
                  {rec.instructions.map((instruction, i) => (
                    <div key={i} className="flex items-start space-x-2 text-sm">
                      <span className="text-gray-400 mt-1">•</span>
                      <span className="text-gray-700">{instruction}</span>
                    </div>
                  ))}
                </div>

                <button className="mt-3 w-full px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  Start Exercise
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => {
            setState(prev => ({ ...prev, strainLevel: Math.max(0, prev.strainLevel - 10) }));
          }}
          className="flex items-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
        >
          <Moon className="w-4 h-4" />
          <span>Blue Light Filter</span>
        </button>

        <button
          onClick={() => {
            setState(prev => ({ ...prev, blinkCount: prev.blinkCount + 10 }));
          }}
          className="flex items-center space-x-2 px-3 py-2 bg-cyan-100 text-cyan-700 rounded-lg hover:bg-cyan-200 transition-colors text-sm"
        >
          <Activity className="w-4 h-4" />
          <span>Blink Reminder</span>
        </button>

        <button
          onClick={() => {
            // Simulate taking a break
            setState(prev => ({ 
              ...prev, 
              strainLevel: Math.max(0, prev.strainLevel - 20),
              recommendations: []
            }));
          }}
          className="flex items-center space-x-2 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
        >
          <Timer className="w-4 h-4" />
          <span>Take Break</span>
        </button>
      </div>
    </div>
  );
};

export default EyeHealthTracker;