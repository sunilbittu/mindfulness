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
import { NavigationTabs } from '@/components/ui/NavigationTabs';
import { NotificationCenter } from '@/components/ui/NotificationCenter';
import { QuickActions } from '@/components/ui/QuickActions';
import { WelcomeHeader } from '@/components/ui/WelcomeHeader';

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
          <div className=\"grid grid-cols-1 lg:grid-cols-12 gap-6\">
            {/* Left Column - Flow State & Wellness */}
            <div className=\"lg:col-span-4 space-y-6\">
              <FlowStateMonitor />
              <WellnessDashboard compact />
              <BiometricMonitor />
            </div>
            
            {/* Center Column - 3D Visualization & Productivity */}
            <div className=\"lg:col-span-5 space-y-6\">
              <CodeVisualization3D />
              <ProductivityMetrics />
            </div>
            
            {/* Right Column - AI Insights & Actions */}
            <div className=\"lg:col-span-3 space-y-6\">
              <AIInsightsPanel />
              <QuickActions />
            </div>
          </div>
        );
      
      case 'wellness':
        return (
          <div className=\"grid grid-cols-1 xl:grid-cols-3 gap-6\">
            <div className=\"xl:col-span-2\">
              <WellnessDashboard />
            </div>
            <div className=\"space-y-6\">
              <FlowStateMonitor detailed />
              <BiometricMonitor detailed />
            </div>
          </div>
        );
      
      case '3d':
        return (
          <div className=\"h-[calc(100vh-200px)]\">
            <CodeVisualization3D fullscreen />
          </div>
        );
      
      case 'insights':
        return (
          <div className=\"grid grid-cols-1 lg:grid-cols-2 gap-6\">
            <AIInsightsPanel expanded />
            <div className=\"space-y-6\">
              <ProductivityMetrics detailed />
              <div className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl\">
                <h3 className=\"text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200\">
                  Recent Insights
                </h3>
                <div className=\"space-y-3\">
                  {creativeInsights.map((insight, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className=\"p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-600 rounded-lg border-l-4 border-blue-500\"
                    >
                      <h4 className=\"font-medium text-slate-800 dark:text-slate-200\">
                        {insight.title}
                      </h4>
                      <p className=\"text-sm text-slate-600 dark:text-slate-400 mt-1\">
                        {insight.description}
                      </p>
                      {insight.codeExample && (
                        <pre className=\"text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded mt-2 overflow-x-auto\">
                          <code>{insight.codeExample}</code>
                        </pre>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <div className=\"max-w-4xl mx-auto\">
            <div className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl\">
              <h2 className=\"text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6\">
                Settings & Preferences
              </h2>
              <div className=\"grid grid-cols-1 md:grid-cols-2 gap-8\">
                <div>
                  <h3 className=\"text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4\">
                    Wellness Settings
                  </h3>
                  <div className=\"space-y-4\">
                    <div>
                      <label className=\"block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2\">
                        Break Interval (minutes)
                      </label>
                      <input 
                        type=\"range\" 
                        min=\"15\" 
                        max=\"60\" 
                        defaultValue=\"25\"
                        className=\"w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer\"
                      />
                    </div>
                    <div>
                      <label className=\"block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2\">
                        Posture Check Frequency
                      </label>
                      <input 
                        type=\"range\" 
                        min=\"1\" 
                        max=\"15\" 
                        defaultValue=\"5\"
                        className=\"w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer\"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className=\"text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4\">
                    AI & Insights
                  </h3>
                  <div className=\"space-y-4\">
                    <label className=\"flex items-center space-x-3\">
                      <input type=\"checkbox\" defaultChecked className=\"rounded\" />
                      <span className=\"text-sm text-slate-600 dark:text-slate-400\">
                        Creative Insights
                      </span>
                    </label>
                    <label className=\"flex items-center space-x-3\">
                      <input type=\"checkbox\" defaultChecked className=\"rounded\" />
                      <span className=\"text-sm text-slate-600 dark:text-slate-400\">
                        Code Analysis
                      </span>
                    </label>
                    <label className=\"flex items-center space-x-3\">
                      <input type=\"checkbox\" defaultChecked className=\"rounded\" />
                      <span className=\"text-sm text-slate-600 dark:text-slate-400\">
                        Personalized Recommendations
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className=\"min-h-screen\">
      {/* Ambient Background Effects */}
      <div className=\"fixed inset-0 overflow-hidden pointer-events-none\">
        <div className=\"absolute -top-40 -right-40 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl animate-pulse\" />
        <div className=\"absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-pulse\" style={{ animationDelay: '2s' }} />
        <div className=\"absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-indigo-400/10 rounded-full blur-3xl animate-pulse\" style={{ animationDelay: '4s' }} />
      </div>

      {/* Main Container */}
      <div className=\"relative z-10 container mx-auto px-4 py-6\">
        {/* Header */}
        <WelcomeHeader />
        
        {/* Session Status */}
        {activeSession && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"mb-6 flex items-center justify-center\"
          >
            <div className=\"flex items-center space-x-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 px-4 py-2 rounded-full border border-green-200 dark:border-green-700\">
              <div className=\"w-2 h-2 bg-green-500 rounded-full animate-pulse\" />
              <span className=\"text-sm font-medium\">Flow Session Active</span>
            </div>
          </motion.div>
        )}
        
        {/* Navigation */}
        <NavigationTabs />
        
        {/* Main Content */}
        <AnimatePresence mode=\"wait\">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className=\"mt-6\"
          >
            {renderMainContent()}
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Notification Center */}
      <NotificationCenter />
    </div>
  );
}