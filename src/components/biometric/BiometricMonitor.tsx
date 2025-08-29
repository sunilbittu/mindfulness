'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { biometricProcessor, ProcessedBiometricData, HealthAlert } from '@/lib/biometricProcessor';
import { LucideIcon } from 'lucide-react';
import { 
  Activity, 
  Heart, 
  Eye, 
  Zap, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Minus,
  Wifi,
  WifiOff
} from 'lucide-react';

interface BiometricMonitorProps {
  detailed?: boolean;
}

export function BiometricMonitor({ detailed = false }: BiometricMonitorProps): React.JSX.Element {
  const { biometricData } = useDeveloperStore();
  const [processedData, setProcessedData] = useState<ProcessedBiometricData | null>(null);
  const [healthAlerts, setHealthAlerts] = useState<HealthAlert[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Process biometric data in real-time
  useEffect(() => {
    if (biometricData) {
      setIsProcessing(true);
      
      biometricProcessor.processBiometricData(biometricData)
        .then(processed => {
          setProcessedData(processed);
          setHealthAlerts(biometricProcessor.getActiveAlerts());
        })
        .catch(error => {
          console.error('Biometric processing error:', error);
        })
        .finally(() => {
          setIsProcessing(false);
        });
    }
  }, [biometricData]);

  const MetricItem = ({ 
    icon: Icon, 
    label, 
    value, 
    unit, 
    trend,
    quality,
    color = '#3B82F6'
  }: {
    icon: LucideIcon;
    label: string;
    value: number | string;
    unit?: string;
    trend?: 'up' | 'down' | 'stable';
    quality?: number;
    color?: string;
  }) => {
    const getTrendIcon = () => {
      switch (trend) {
        case 'up': return <TrendingUp className="w-3 h-3 text-green-500" />;
        case 'down': return <TrendingDown className="w-3 h-3 text-red-500" />;
        default: return <Minus className="w-3 h-3 text-slate-400" />;
      }
    };

    const getQualityIndicator = () => {
      if (!quality) return null;
      if (quality > 80) return <Wifi className="w-3 h-3 text-green-500" />;
      if (quality > 50) return <Wifi className="w-3 h-3 text-yellow-500" />;
      return <WifiOff className="w-3 h-3 text-red-500" />;
    };

    return (
      <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          <div>
            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {label}
            </div>
            {quality && (
              <div className="flex items-center space-x-1 mt-1">
                {getQualityIndicator()}
                <span className="text-xs text-slate-500">Signal: {quality}%</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-right">
            <div className="flex items-center space-x-1">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {value}
              </span>
              {unit && (
                <span className="text-xs text-slate-500">
                  {unit}
                </span>
              )}
            </div>
          </div>
          {getTrendIcon()}
        </div>
      </div>
    );
  };

  const HealthAlertPanel = () => {
    if (healthAlerts.length === 0) return null;

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 space-y-2"
        >
          {healthAlerts.map(alert => {
            const getAlertColor = () => {
              switch (alert.type) {
                case 'critical': return 'border-red-500 bg-red-50 dark:bg-red-900/20';
                case 'warning': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
                default: return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20';
              }
            };

            const getAlertIcon = () => {
              switch (alert.type) {
                case 'critical': return <AlertTriangle className="w-4 h-4 text-red-500" />;
                case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
                default: return <CheckCircle className="w-4 h-4 text-blue-500" />;
              }
            };

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3 rounded-lg border ${getAlertColor()}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getAlertIcon()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {alert.message}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {alert.recommendation}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    );
  };

  if (detailed) {
    return (
      <motion.div
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl"
        whileHover={{ scale: 1.01, y: -1 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
            Advanced Biometric Monitoring
          </h3>
          <div className="flex items-center space-x-2">
            <Activity className="w-6 h-6 text-slate-500" />
            {isProcessing && (
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <MetricItem 
            icon={Heart} 
            label="Heart Rate" 
            value={processedData?.heartRate || biometricData?.heartRate || 72}
            unit=" BPM"
            quality={processedData?.quality.heartRate}
            color="#EF4444"
          />
          <MetricItem 
            icon={Eye} 
            label="Blink Rate" 
            value={processedData?.eyeBlinkRate || biometricData?.eyeBlinkRate || 18}
            unit="/min"
            quality={processedData?.quality.eyeTracking}
            color="#8B5CF6"
          />
          <MetricItem 
            icon={Activity} 
            label="Posture Health" 
            value={processedData?.processed.postureHealth || biometricData?.posture?.spinalAlignment || 85}
            unit="%"
            quality={processedData?.quality.posture}
            color="#10B981"
          />
          <MetricItem 
            icon={Zap} 
            label="Stress Index" 
            value={processedData?.processed.stressIndex || 35}
            unit="%"
            color="#F59E0B"
          />
        </div>

        {processedData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {processedData.processed.heartRateVariability}%
              </div>
              <div className="text-xs text-slate-500">HRV</div>
            </div>
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {processedData.processed.fatigueLevel}%
              </div>
              <div className="text-xs text-slate-500">Fatigue</div>
            </div>
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {processedData.processed.alertnessScore}%
              </div>
              <div className="text-xs text-slate-500">Alertness</div>
            </div>
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {processedData.processed.eyeHealthIndex}%
              </div>
              <div className="text-xs text-slate-500">Eye Health</div>
            </div>
          </div>
        )}

        <HealthAlertPanel />

        {processedData && (
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-600">
            <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
              Data Quality: {processedData.quality.overall}% overall
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${processedData.quality.overall}%` }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        )}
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
          Biometrics
        </h3>
        <div className="flex items-center space-x-1">
          <Activity className="w-5 h-5 text-slate-500" />
          {isProcessing && (
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <MetricItem 
          icon={Heart} 
          label="HR" 
          value={processedData?.heartRate || biometricData?.heartRate || 72}
          unit=" BPM"
          quality={processedData?.quality.heartRate}
          color="#EF4444"
        />
        <MetricItem 
          icon={Eye} 
          label="Posture" 
          value={processedData?.processed.postureHealth || biometricData?.posture?.spinalAlignment || 85}
          unit="%"
          quality={processedData?.quality.posture}
          color="#10B981"
        />
      </div>

      {healthAlerts.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
          <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="w-3 h-3" />
            <span className="text-xs font-medium">
              {healthAlerts.length} health alert{healthAlerts.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}