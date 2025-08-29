'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { getTimeOfDay } from '@/lib/utils';
import { Sun, Moon, Cloud, Star } from 'lucide-react';

export function WelcomeHeader() {
  const { developerState, activeSession } = useDeveloperStore();
  const timeOfDay = getTimeOfDay();

  const getGreeting = () => {
    switch (timeOfDay) {
      case 'morning': return 'Good morning';
      case 'afternoon': return 'Good afternoon';
      case 'evening': return 'Good evening';
      case 'night': return 'Working late';
      default: return 'Hello';
    }
  };

  const getTimeIcon = () => {
    switch (timeOfDay) {
      case 'morning': return Sun;
      case 'afternoon': return Sun;
      case 'evening': return Cloud;
      case 'night': return Moon;
      default: return Star;
    }
  };

  const TimeIcon = getTimeIcon();

  return (
    <motion.div
      className="text-center mb-8"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-center space-x-3 mb-2">
        <TimeIcon className="w-6 h-6 text-amber-500" />
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {getGreeting()}, Developer!
        </h1>
      </div>
      <p className="text-slate-600 dark:text-slate-400">
        Welcome to your revolutionary productivity workspace
      </p>
      {activeSession && (
        <div className="mt-2 text-sm text-green-600 dark:text-green-400">
          Flow session in progress - You're in your productive zone!
        </div>
      )}
    </motion.div>
  );
}

export function QuickActions() {
  const { 
    startFlowSession, 
    endFlowSession, 
    triggerBreak, 
    activeSession,
    generateCreativeInsight
  } = useDeveloperStore();

  const actions = [
    {
      label: activeSession ? 'End Session' : 'Start Flow',
      action: activeSession ? endFlowSession : startFlowSession,
      color: activeSession ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-green-100 text-green-600 dark:bg-green-900/30',
      icon: '🎯'
    },
    {
      label: 'Quick Break',
      action: () => triggerBreak('micro'),
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
      icon: '☕'
    },
    {
      label: 'Get Insight',
      action: generateCreativeInsight,
      color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30',
      icon: '💡'
    }
  ];

  return (
    <motion.div
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl"
      whileHover={{ scale: 1.02, y: -2 }}
    >
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
        Quick Actions
      </h3>
      <div className="space-y-2">
        {actions.map((action, index) => (
          <motion.button
            key={action.label}
            onClick={action.action}
            className={`w-full p-3 rounded-lg text-left transition-colors ${action.color} hover:opacity-80`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center space-x-3">
              <span className="text-lg">{action.icon}</span>
              <span className="font-medium">{action.label}</span>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

export function NotificationCenter() {
  const { notifications, clearNotifications } = useDeveloperStore();

  if (notifications.length === 0) return null;

  return (
    <motion.div
      className="fixed top-4 right-4 z-50 space-y-2"
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
    >
      {notifications.map((notification, index) => (
        <motion.div
          key={index}
          className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg min-w-80"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {notification.title}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {notification.message}
              </div>
            </div>
            <button
              onClick={clearNotifications}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ×
            </button>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}