'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  AlertTriangle,
  User,
  Activity,
  Target,
  Award,
  TrendingUp,
  Camera,
  Timer,
  Coffee,
  CheckCircle
} from 'lucide-react';
import { useDeveloperStore } from '@/store/developerStore';
import PostureMonitor from './PostureMonitor';
import EyeHealthTracker from './EyeHealthTracker';
import BreakScheduler from './BreakScheduler';
import { computerVisionEngine } from '../../lib/computerVisionEngine';
import { stressDetectionEngine } from '../../lib/stressDetectionEngine';
import { movementGamification } from '../../lib/movementGamification';
import {
  PostureAlertData,
  ErgonomicRecommendation,
  EyeBreakRecommendation,
  EnhancedBreakRecommendation
} from '../../types';

interface EnhancedWellnessDashboardProps {
  compact?: boolean;
}

const EnhancedWellnessDashboard: React.FC<EnhancedWellnessDashboardProps> = ({ 
  compact = false 
}) => {
  const {
    // Enhanced wellness state
    enhancedBiometricData,
    enhancedWellnessMetrics,
    currentPostureAnalysis,
    currentStressAnalysis,
    movementTracking,
    activeBreakRecommendation,
    activeChallenges,
    workSessionHistory,
    
    // Computer vision state
    postureMonitorActive,
    eyeHealthTrackerActive,
    computerVisionPermissions,
    
    // Legacy state
    developerState,
    wellnessMetrics,
    
    // Actions
    updateEnhancedBiometricData,
    updateEnhancedWellnessMetrics,
    updatePostureAnalysis,
    updateStressAnalysis,
    updateMovementTracking,
    setActiveBreakRecommendation,
    setPostureMonitorActive,
    setEyeHealthTrackerActive,
    updateComputerVisionPermissions
  } = useDeveloperStore();
  
  const [activeView, setActiveView] = useState<'overview' | 'posture' | 'eyes' | 'breaks' | 'stress'>('overview');
  const [wellnessScore, setWellnessScore] = useState(75);

  /**
   * Handle posture alerts
   */
  const handlePostureAlert = (alert: PostureAlertData) => {
    // Add notification or trigger alert
    console.log('Posture alert:', alert);
  };

  /**
   * Handle ergonomic recommendations
   */
  const handleErgonomicRecommendation = (rec: ErgonomicRecommendation) => {
    // Display recommendation to user
    console.log('Ergonomic recommendation:', rec);
  };

  /**
   * Handle eye strain detection
   */
  const handleEyeStrainDetected = (level: number) => {
    if (level > 70) {
      // Trigger eye break recommendation
      console.log('High eye strain detected:', level);
    }
  };

  /**
   * Handle eye break recommendations
   */
  const handleEyeBreakRecommended = (rec: EyeBreakRecommendation) => {
    // Show break recommendation
    console.log('Eye break recommended:', rec);
  };

  /**
   * Handle break started
   */
  const handleBreakStarted = (breakRec: EnhancedBreakRecommendation) => {
    console.log('Break started:', breakRec);
  };

  /**
   * Handle break completed
   */
  const handleBreakCompleted = (breakRec: EnhancedBreakRecommendation, rating: number) => {
    // Update gamification progress
    const progress = movementGamification.updateProgress('break', 1);
    console.log('Break completed with rating:', rating, 'Progress:', progress);
  };

  /**
   * Handle exercise completed
   */
  const handleExerciseCompleted = (exercise: any) => {
    // Update gamification progress
    const progress = movementGamification.updateProgress('exercise', 1);
    console.log('Exercise completed:', exercise, 'Progress:', progress);
  };

  /**
   * Calculate overall wellness score
   */
  const calculateWellnessScore = (): number => {
    if (!enhancedWellnessMetrics) return wellnessScore;
    
    const scores = [
      enhancedWellnessMetrics.postureHealth.currentPostureScore,
      100 - enhancedWellnessMetrics.eyeWellness.strainLevel,
      100 - enhancedWellnessMetrics.mentalWellness.stressLevel,
      enhancedWellnessMetrics.movementTracking.movementScore
    ];
    
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  };

  /**
   * Get wellness status color
   */
  const getWellnessStatusColor = (score: number): string => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  /**
   * Format time duration
   */
  const formatDuration = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  // Update wellness score when metrics change
  useEffect(() => {
    setWellnessScore(calculateWellnessScore());
  }, [enhancedWellnessMetrics]);

  if (compact) {
    return (
      <motion.div
        className=\"bg-white rounded-xl shadow-sm border border-gray-200 p-4\"
        whileHover={{ scale: 1.02, y: -2 }}
      >
        <div className=\"flex items-center justify-between mb-4\">
          <h3 className=\"text-lg font-semibold text-gray-900\">Wellness</h3>
          <div className={`text-2xl font-bold ${getWellnessStatusColor(wellnessScore)}`}>
            {wellnessScore}%
          </div>
        </div>
        
        <div className=\"grid grid-cols-2 gap-3\">
          <div className=\"bg-blue-50 rounded-lg p-3\">
            <div className=\"flex items-center space-x-2\">
              <User className=\"w-4 h-4 text-blue-600\" />
              <span className=\"text-sm font-medium text-gray-700\">Posture</span>
            </div>
            <p className=\"text-lg font-bold text-blue-600\">
              {currentPostureAnalysis?.upperBodyAlignment.toFixed(0) || '75'}%
            </p>
          </div>
          
          <div className=\"bg-green-50 rounded-lg p-3\">
            <div className=\"flex items-center space-x-2\">
              <Eye className=\"w-4 h-4 text-green-600\" />
              <span className=\"text-sm font-medium text-gray-700\">Eyes</span>
            </div>
            <p className=\"text-lg font-bold text-green-600\">
              {enhancedWellnessMetrics ? 
                (100 - enhancedWellnessMetrics.eyeWellness.strainLevel).toFixed(0) : '80'}%
            </p>
          </div>
          
          <div className=\"bg-purple-50 rounded-lg p-3\">
            <div className=\"flex items-center space-x-2\">
              <Brain className=\"w-4 h-4 text-purple-600\" />
              <span className=\"text-sm font-medium text-gray-700\">Stress</span>
            </div>
            <p className=\"text-lg font-bold text-purple-600\">
              {currentStressAnalysis ? 
                (100 - currentStressAnalysis.stressLevel).toFixed(0) : '70'}%
            </p>
          </div>
          
          <div className=\"bg-orange-50 rounded-lg p-3\">
            <div className=\"flex items-center space-x-2\">
              <Activity className=\"w-4 h-4 text-orange-600\" />
              <span className=\"text-sm font-medium text-gray-700\">Movement</span>
            </div>
            <p className=\"text-lg font-bold text-orange-600\">
              {movementTracking?.movementScore.toFixed(0) || '65'}%
            </p>
          </div>
        </div>
        
        {activeBreakRecommendation && (
          <div className=\"mt-3 pt-3 border-t border-gray-200\">
            <div className=\"flex items-center space-x-2 text-amber-600\">
              <AlertTriangle className=\"w-4 h-4\" />
              <span className=\"text-sm font-medium\">Break recommended</span>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className=\"bg-white rounded-xl shadow-sm border border-gray-200 p-6\">
      {/* Header */}
      <div className=\"flex items-center justify-between mb-6\">
        <div className=\"flex items-center space-x-3\">
          <div className=\"p-2 bg-green-100 rounded-lg\">
            <Heart className=\"w-6 h-6 text-green-600\" />
          </div>
          <div>
            <h2 className=\"text-xl font-bold text-gray-900\">Enhanced Wellness Dashboard</h2>
            <p className=\"text-sm text-gray-500\">Comprehensive health monitoring</p>
          </div>
        </div>
        
        <div className=\"text-right\">
          <div className={`text-3xl font-bold ${getWellnessStatusColor(wellnessScore)}`}>
            {wellnessScore}%
          </div>
          <p className=\"text-sm text-gray-500\">Overall Score</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className=\"flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1\">
        {[
          { id: 'overview', label: 'Overview', icon: Target },
          { id: 'posture', label: 'Posture', icon: User },
          { id: 'eyes', label: 'Eyes', icon: Eye },
          { id: 'breaks', label: 'Breaks', icon: Coffee },
          { id: 'stress', label: 'Stress', icon: Brain }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id as any)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeView === id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Icon className=\"w-4 h-4\" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content based on active view */}
      <AnimatePresence mode=\"wait\">
        {activeView === 'overview' && (
          <motion.div
            key=\"overview\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className=\"space-y-6\"
          >
            {/* Quick Stats */}
            <div className=\"grid grid-cols-2 md:grid-cols-4 gap-4\">
              <div className=\"bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4\">
                <div className=\"flex items-center justify-between\">
                  <User className=\"w-5 h-5 text-blue-600\" />
                  <span className={`text-lg font-bold ${getWellnessStatusColor(currentPostureAnalysis?.upperBodyAlignment || 75)}`}>
                    {currentPostureAnalysis?.upperBodyAlignment.toFixed(0) || '75'}%
                  </span>
                </div>
                <p className=\"text-sm text-gray-600 mt-1\">Posture Score</p>
              </div>
              
              <div className=\"bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4\">
                <div className=\"flex items-center justify-between\">
                  <Eye className=\"w-5 h-5 text-green-600\" />
                  <span className={`text-lg font-bold ${getWellnessStatusColor(enhancedWellnessMetrics ? 100 - enhancedWellnessMetrics.eyeWellness.strainLevel : 80)}`}>
                    {enhancedWellnessMetrics ? (100 - enhancedWellnessMetrics.eyeWellness.strainLevel).toFixed(0) : '80'}%
                  </span>
                </div>
                <p className=\"text-sm text-gray-600 mt-1\">Eye Health</p>
              </div>
              
              <div className=\"bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg p-4\">
                <div className=\"flex items-center justify-between\">
                  <Brain className=\"w-5 h-5 text-purple-600\" />
                  <span className={`text-lg font-bold ${getWellnessStatusColor(currentStressAnalysis ? 100 - currentStressAnalysis.stressLevel : 70)}`}>
                    {currentStressAnalysis ? (100 - currentStressAnalysis.stressLevel).toFixed(0) : '70'}%
                  </span>
                </div>
                <p className=\"text-sm text-gray-600 mt-1\">Mental State</p>
              </div>
              
              <div className=\"bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4\">
                <div className=\"flex items-center justify-between\">
                  <Activity className=\"w-5 h-5 text-orange-600\" />
                  <span className={`text-lg font-bold ${getWellnessStatusColor(movementTracking?.movementScore || 65)}`}>
                    {movementTracking?.movementScore.toFixed(0) || '65'}%
                  </span>
                </div>
                <p className=\"text-sm text-gray-600 mt-1\">Movement</p>
              </div>
            </div>

            {/* Active Challenges */}
            {activeChallenges.length > 0 && (
              <div className=\"bg-yellow-50 border border-yellow-200 rounded-lg p-4\">
                <div className=\"flex items-center space-x-2 mb-3\">
                  <Award className=\"w-5 h-5 text-yellow-600\" />
                  <h3 className=\"font-medium text-gray-900\">Active Challenges</h3>
                </div>
                
                <div className=\"grid grid-cols-1 md:grid-cols-2 gap-3\">
                  {activeChallenges.slice(0, 2).map((challenge) => (
                    <div key={challenge.id} className=\"bg-white rounded-lg p-3\">
                      <div className=\"flex items-center justify-between mb-2\">
                        <h4 className=\"font-medium text-gray-900\">{challenge.name}</h4>
                        <span className=\"text-sm font-bold text-yellow-600\">
                          {challenge.progress}/{challenge.target.value}
                        </span>
                      </div>
                      
                      <div className=\"w-full bg-yellow-200 rounded-full h-2\">
                        <div 
                          className=\"bg-yellow-500 h-2 rounded-full transition-all duration-300\"
                          style={{ width: `${Math.min(100, (challenge.progress / challenge.target.value) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session Stats */}
            <div className=\"grid grid-cols-3 gap-4\">
              <div className=\"bg-gray-50 rounded-lg p-4 text-center\">
                <Clock className=\"w-6 h-6 mx-auto mb-2 text-gray-500\" />
                <div className=\"text-lg font-bold text-gray-900\">
                  {formatDuration(Date.now() - developerState.codingSessionStart.getTime())}
                </div>
                <div className=\"text-sm text-gray-500\">Session Duration</div>
              </div>
              
              <div className=\"bg-gray-50 rounded-lg p-4 text-center\">
                <Timer className=\"w-6 h-6 mx-auto mb-2 text-gray-500\" />
                <div className=\"text-lg font-bold text-gray-900\">
                  {formatDuration(Date.now() - developerState.lastBreakTime.getTime())}
                </div>
                <div className=\"text-sm text-gray-500\">Since Break</div>
              </div>
              
              <div className=\"bg-gray-50 rounded-lg p-4 text-center\">
                <TrendingUp className=\"w-6 h-6 mx-auto mb-2 text-gray-500\" />
                <div className=\"text-lg font-bold text-gray-900\">
                  {movementTracking?.streak || 0}
                </div>
                <div className=\"text-sm text-gray-500\">Day Streak</div>
              </div>
            </div>
          </motion.div>
        )}

        {activeView === 'posture' && (
          <motion.div
            key=\"posture\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <PostureMonitor
              isActive={postureMonitorActive}
              onPostureAlert={handlePostureAlert}
              onRecommendation={handleErgonomicRecommendation}
            />
          </motion.div>
        )}

        {activeView === 'eyes' && (
          <motion.div
            key=\"eyes\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <EyeHealthTracker
              isActive={eyeHealthTrackerActive}
              onStrainDetected={handleEyeStrainDetected}
              onBreakRecommended={handleEyeBreakRecommended}
            />
          </motion.div>
        )}

        {activeView === 'breaks' && (
          <motion.div
            key=\"breaks\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <BreakScheduler
              developerState={developerState}
              biometricData={enhancedBiometricData!}
              workHistory={workSessionHistory}
              onBreakStarted={handleBreakStarted}
              onBreakCompleted={handleBreakCompleted}
              onExerciseCompleted={handleExerciseCompleted}
            />
          </motion.div>
        )}

        {activeView === 'stress' && (
          <motion.div
            key=\"stress\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className=\"text-center py-8\">
              <Brain className=\"w-12 h-12 text-purple-400 mx-auto mb-4\" />
              <h3 className=\"text-lg font-semibold text-gray-900 mb-2\">Stress Management</h3>
              <p className=\"text-gray-600 mb-4\">Advanced stress detection and mindfulness tools</p>
              
              {currentStressAnalysis && (
                <div className=\"bg-purple-50 rounded-lg p-6 max-w-md mx-auto\">
                  <div className=\"text-3xl font-bold text-purple-600 mb-2\">
                    {currentStressAnalysis.stressLevel.toFixed(0)}%
                  </div>
                  <p className=\"text-sm text-gray-600 mb-4\">Current Stress Level</p>
                  
                  {currentStressAnalysis.interventions.length > 0 && (
                    <div className=\"space-y-2\">
                      <p className=\"text-sm font-medium text-gray-700\">Recommended Actions:</p>
                      {currentStressAnalysis.interventions.slice(0, 2).map((intervention, index) => (
                        <div key={index} className=\"text-sm text-gray-600\">
                          • {intervention.instructions[0]}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EnhancedWellnessDashboard;