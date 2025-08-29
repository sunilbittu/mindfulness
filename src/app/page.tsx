'use client';

import React, { useEffect } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import { generateMockBiometricData } from '@/lib/utils';
import { DeveloperDashboard } from '@/components/DeveloperDashboard';

export default function Home() {
  const { 
    startFlowSession,
    updateBiometricData,
    analyzeCodeHealth,
    generateCreativeInsight 
  } = useDeveloperStore();

  useEffect(() => {
    // Initialize the developer session
    startFlowSession();
    
    // Simulate biometric data updates every 5 seconds
    const biometricInterval = setInterval(() => {
      updateBiometricData(generateMockBiometricData());
    }, 5000);
    
    // Generate insights periodically
    const insightInterval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance every interval
        generateCreativeInsight();
      }
    }, 30000);
    
    // Analyze code health periodically
    const analysisInterval = setInterval(() => {
      analyzeCodeHealth();
    }, 60000);
    
    return () => {
      clearInterval(biometricInterval);
      clearInterval(insightInterval);
      clearInterval(analysisInterval);
    };
  }, [startFlowSession, updateBiometricData, analyzeCodeHealth, generateCreativeInsight]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900">
      <DeveloperDashboard />
    </div>
  );
}
