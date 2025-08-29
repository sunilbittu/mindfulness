'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  Camera, 
  CameraOff, 
  Settings, 
  TrendingUp,
  User,
  Monitor,
  Calendar,
  Clock,
  AlertCircle
} from 'lucide-react';
import Webcam from 'react-webcam';
import { computerVisionEngine } from '../../lib/computerVisionEngine';
import { 
  PostureAnalysis, 
  PostureAlertData, 
  ErgonomicRecommendation,
  WorkspaceOptimization,
  PostureMonitorProps 
} from '../../types';

interface PostureMonitorState {
  isActive: boolean;
  isCalibrating: boolean;
  currentAnalysis: PostureAnalysis | null;
  alerts: PostureAlertData[];
  recommendations: ErgonomicRecommendation[];
  workspaceOptimization: WorkspaceOptimization | null;
  sessionDuration: number;
  lastCheckTime: Date | null;
  cameraPermission: 'granted' | 'denied' | 'prompt' | 'loading';
}

const PostureMonitor: React.FC<PostureMonitorProps> = ({
  isActive = false,
  onPostureAlert,
  onRecommendation
}) => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<NodeJS.Timeout>();
  
  const [state, setState] = useState<PostureMonitorState>({
    isActive: false,
    isCalibrating: false,
    currentAnalysis: null,
    alerts: [],
    recommendations: [],
    workspaceOptimization: null,
    sessionDuration: 0,
    lastCheckTime: null,
    cameraPermission: 'prompt'
  });

  /**
   * Initialize computer vision engine
   */
  const initializeEngine = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, cameraPermission: 'loading' }));
      await computerVisionEngine.initialize();
      setState(prev => ({ ...prev, cameraPermission: 'granted' }));
    } catch (error) {
      console.error('Failed to initialize computer vision:', error);
      setState(prev => ({ ...prev, cameraPermission: 'denied' }));
    }
  }, []);

  /**
   * Start posture monitoring
   */
  const startMonitoring = useCallback(async () => {
    if (!webcamRef.current?.video) {
      console.error('Webcam not ready');
      return;
    }

    try {
      computerVisionEngine.setVideoElement(
        webcamRef.current.video,
        canvasRef.current || undefined
      );

      setState(prev => ({ ...prev, isActive: true, lastCheckTime: new Date() }));

      // Start analysis loop
      intervalRef.current = setInterval(analyzePosture, 3000); // Every 3 seconds
    } catch (error) {
      console.error('Failed to start monitoring:', error);
    }
  }, []);

  /**
   * Stop posture monitoring
   */
  const stopMonitoring = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setState(prev => ({ 
      ...prev, 
      isActive: false, 
      currentAnalysis: null,
      alerts: [] 
    }));
  }, []);

  /**
   * Analyze current posture
   */
  const analyzePosture = useCallback(async () => {
    try {
      const analysis = await computerVisionEngine.analyzePosture();
      if (!analysis) return;

      // Generate alerts and recommendations
      const alerts = computerVisionEngine.generatePostureAlerts(analysis);
      const recommendations = computerVisionEngine.generateErgonomicRecommendations(analysis);
      const workspaceOpt = computerVisionEngine.analyzeWorkspaceErgonomics(analysis);

      setState(prev => ({
        ...prev,
        currentAnalysis: analysis,
        alerts,
        recommendations,
        workspaceOptimization: workspaceOpt,
        lastCheckTime: new Date()
      }));

      // Trigger callbacks
      alerts.forEach(alert => onPostureAlert?.(alert));
      recommendations.forEach(rec => onRecommendation?.(rec));

    } catch (error) {
      console.error('Error analyzing posture:', error);
    }
  }, [onPostureAlert, onRecommendation]);

  /**
   * Calibrate ideal posture
   */
  const calibratePosture = useCallback(async () => {
    setState(prev => ({ ...prev, isCalibrating: true }));
    
    try {
      await computerVisionEngine.calibrateIdealPosture();
      setTimeout(() => {
        setState(prev => ({ ...prev, isCalibrating: false }));
      }, 3000);
    } catch (error) {
      console.error('Calibration failed:', error);
      setState(prev => ({ ...prev, isCalibrating: false }));
    }
  }, []);

  /**
   * Get posture score color
   */
  const getPostureScoreColor = (score: number): string => {
    if (score >= 90) return 'text-green-500';
    if (score >= 75) return 'text-yellow-500';
    if (score >= 60) return 'text-orange-500';
    return 'text-red-500';
  };

  /**
   * Get alert severity color
   */
  const getAlertColor = (severity: string): string => {
    switch (severity) {
      case 'critical': return 'border-red-500 bg-red-50';
      case 'high': return 'border-orange-500 bg-orange-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-blue-500 bg-blue-50';
    }
  };

  // Update session duration
  useEffect(() => {
    if (state.isActive && state.lastCheckTime) {
      const timer = setInterval(() => {
        setState(prev => ({
          ...prev,
          sessionDuration: Date.now() - (prev.lastCheckTime?.getTime() || 0)
        }));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [state.isActive, state.lastCheckTime]);

  // Initialize when component mounts
  useEffect(() => {
    initializeEngine();
    
    return () => {
      stopMonitoring();
      computerVisionEngine.dispose();
    };
  }, [initializeEngine, stopMonitoring]);

  // Handle isActive prop changes
  useEffect(() => {
    if (isActive && !state.isActive && state.cameraPermission === 'granted') {
      startMonitoring();
    } else if (!isActive && state.isActive) {
      stopMonitoring();
    }
  }, [isActive, state.isActive, state.cameraPermission, startMonitoring, stopMonitoring]);

  const formatDuration = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Posture Monitor</h3>
            <p className="text-sm text-gray-500">Real-time posture analysis</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {state.isActive && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{formatDuration(state.sessionDuration)}</span>
            </div>
          )}
          
          <button
            onClick={calibratePosture}
            disabled={!state.isActive || state.isCalibrating}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Camera Permission State */}
      {state.cameraPermission === 'loading' && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing camera...</p>
        </div>
      )}

      {state.cameraPermission === 'denied' && (
        <div className="text-center py-8">
          <CameraOff className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Camera access required for posture monitoring</p>
          <button
            onClick={initializeEngine}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Enable Camera
          </button>
        </div>
      )}

      {/* Main Content */}
      {state.cameraPermission === 'granted' && (
        <div className="space-y-6">
          {/* Video Feed and Controls */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-lg bg-gray-100">
              <Webcam
                ref={webcamRef}
                audio={false}
                className="w-full h-48 object-cover"
                screenshotFormat="image/jpeg"
                videoConstraints={{
                  width: 640,
                  height: 480,
                  facingMode: "user"
                }}
              />
              
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />

              {/* Status Overlay */}
              <div className="absolute top-4 left-4">
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                  state.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    state.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                  }`} />
                  <span>{state.isActive ? 'Monitoring' : 'Inactive'}</span>
                </div>
              </div>

              {/* Calibration Overlay */}
              <AnimatePresence>
                {state.isCalibrating && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center"
                  >
                    <div className="text-center text-white">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent mx-auto mb-2"></div>
                      <p className="font-medium">Calibrating ideal posture...</p>
                      <p className="text-sm">Sit up straight and look at the camera</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Control Buttons */}
            <div className="flex justify-center space-x-4 mt-4">
              <button
                onClick={state.isActive ? stopMonitoring : startMonitoring}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  state.isActive
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {state.isActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                <span>{state.isActive ? 'Stop' : 'Start'} Monitoring</span>
              </button>
              
              <button
                onClick={calibratePosture}
                disabled={!state.isActive || state.isCalibrating}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <Settings className="w-4 h-4" />
                <span>Calibrate</span>
              </button>
            </div>
          </div>

          {/* Current Analysis */}
          {state.currentAnalysis && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Head Tilt</span>
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                </div>
                <p className={`text-lg font-semibold ${getPostureScoreColor(90 - state.currentAnalysis.headTilt)}`}>
                  {state.currentAnalysis.headTilt.toFixed(1)}°
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Shoulder Level</span>
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                </div>
                <p className={`text-lg font-semibold ${getPostureScoreColor(state.currentAnalysis.shoulderSymmetry)}`}>
                  {state.currentAnalysis.shoulderSymmetry.toFixed(0)}%
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Spine Align</span>
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                </div>
                <p className={`text-lg font-semibold ${getPostureScoreColor(state.currentAnalysis.spinalCurvature)}`}>
                  {state.currentAnalysis.spinalCurvature.toFixed(0)}%
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Overall</span>
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                </div>
                <p className={`text-lg font-semibold ${getPostureScoreColor(state.currentAnalysis.upperBodyAlignment)}`}>
                  {state.currentAnalysis.upperBodyAlignment.toFixed(0)}%
                </p>
              </div>
            </div>
          )}

          {/* Alerts */}
          <AnimatePresence>
            {state.alerts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-3"
              >
                <h4 className="flex items-center space-x-2 text-sm font-medium text-gray-900">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Posture Alerts</span>
                </h4>
                
                {state.alerts.map((alert, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`border rounded-lg p-3 ${getAlertColor(alert.severity)}`}
                  >
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-4 h-4 mt-0.5 text-current" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                        <p className="text-sm text-gray-600 mt-1">{alert.recommendation}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Workspace Optimization */}
          {state.workspaceOptimization && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-3">
                <Monitor className="w-4 h-4" />
                <span>Workspace Score: {state.workspaceOptimization.overallScore.toFixed(0)}%</span>
              </h4>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">Keyboard</span>
                  <p className="font-medium">{state.workspaceOptimization.keyboardPosition.toFixed(0)}%</p>
                </div>
                <div>
                  <span className="text-gray-600">Mouse</span>
                  <p className="font-medium">{state.workspaceOptimization.mousePosition.toFixed(0)}%</p>
                </div>
                <div>
                  <span className="text-gray-600">Chair</span>
                  <p className="font-medium">{state.workspaceOptimization.chairSupport.toFixed(0)}%</p>
                </div>
                <div>
                  <span className="text-gray-600">Lighting</span>
                  <p className="font-medium">{state.workspaceOptimization.lightingQuality.toFixed(0)}%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PostureMonitor;