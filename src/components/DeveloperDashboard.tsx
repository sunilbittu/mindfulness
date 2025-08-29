'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { FlowStateMonitor } from '@/components/wellness/FlowStateMonitor';
import { WellnessDashboard } from '@/components/wellness/WellnessDashboard';
import { ProductivityMetrics } from '@/components/productivity/ProductivityMetrics';
import { CodeVisualization3D } from '@/components/3d/CodeVisualization3D';
import { AIInsightsPanel } from '@/components/ai/AIInsightsPanel';
import { BiometricMonitor } from '@/components/biometric/BiometricMonitor';
import { CodeRhythmMonitor } from '@/components/rhythm/CodeRhythmMonitor';
import { NavigationTabs } from '@/components/ui/NavigationTabs';
import { NotificationCenter } from '@/components/ui/NotificationCenter';
import { QuickActions } from '@/components/ui/QuickActions';
import { WelcomeHeader } from '@/components/ui/WelcomeHeader';
// Adaptive UI Integration
import { AdaptiveUIOrchestrator } from '@/components/adaptive/AdaptiveUIOrchestrator';
import { AdaptationLevel } from '@/types';

export function DeveloperDashboard() {
  const {
    currentView,
    activeSession,
    developerState,
    biometricData,
    wellnessMetrics,
    productivityMetrics,
    creativeInsights,
    aiRecommendations,
    notifications
  } = useDeveloperStore();

  const renderMainContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-6">
              <FlowStateMonitor />
              <CodeRhythmMonitor />
              <WellnessDashboard compact />
              <BiometricMonitor />
            </div>
            <div className="lg:col-span-5 space-y-6">
              <CodeVisualization3D />
              <ProductivityMetrics />
            </div>
            <div className="lg:col-span-3 space-y-6">
              <AIInsightsPanel />
              <QuickActions />
            </div>
          </div>
        );
      
      case 'wellness':
        return (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <WellnessDashboard />
            </div>
            <div className="space-y-6">
              <FlowStateMonitor detailed />
              <CodeRhythmMonitor detailed />
              <BiometricMonitor detailed />
            </div>
          </div>
        );
      
      case 'rhythm':
        return (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            <div className="xl:col-span-3">
              <CodeRhythmMonitor detailed />
            </div>
            <div className="space-y-6">
              <FlowStateMonitor />
              <AIInsightsPanel />
            </div>
          </div>
        );
      
      case '3d':
        return (
          <div className="h-[calc(100vh-200px)]">
            <CodeVisualization3D fullscreen />
          </div>
        );
      
      case 'insights':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AIInsightsPanel expanded />
            <div className="space-y-6">
              <ProductivityMetrics detailed />
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6">
                Settings & Preferences
              </h2>
              <div className="text-center py-8">
                <p className="text-slate-600 dark:text-slate-400">
                  Settings panel will be implemented here
                </p>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="text-center py-8">
            <p className="text-slate-600 dark:text-slate-400">
              Select a view from the navigation above
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen" data-component-id="developer-dashboard">
      {/* Ambient Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-indigo-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      {/* Main Container */}
      <div className="relative z-10 container mx-auto px-4 py-6">
        {/* Header */}
        <WelcomeHeader />
        
        {/* Session Status */}
        {activeSession && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center justify-center"
          >
            <div className="flex items-center space-x-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 px-4 py-2 rounded-full border border-green-200 dark:border-green-700">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">Flow Session Active</span>
            </div>
          </motion.div>
        )}
        
        {/* Navigation */}
        <NavigationTabs />
        
        {/* Main Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="mt-6"
            data-component-id="main-content"
          >
            {renderMainContent()}
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Notification Center */}
      <NotificationCenter />
      
      {/* Adaptive UI Orchestrator */}
      <AdaptiveUIOrchestrator 
        enabled={true}
        adaptationLevel={AdaptationLevel.MODERATE}
        debug={process.env.NODE_ENV === 'development'}
      />
    </div>
  );
}