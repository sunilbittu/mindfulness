'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { ViewType } from '@/types';
import { 
  LayoutDashboard, 
  Heart, 
  Box, 
  Brain, 
  Settings,
  Activity,
  LucideIcon
} from 'lucide-react';

// Define the view type to ensure type safety

const tabs: Array<{id: ViewType, name: string, icon: LucideIcon, description: string}> = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Overview of all metrics'
  },
  {
    id: 'wellness',
    name: 'Wellness',
    icon: Heart,
    description: 'Health and wellbeing tools'
  },
  {
    id: 'rhythm',
    name: 'Code Rhythm',
    icon: Activity,
    description: 'Intelligent typing and coding rhythm analysis'
  },
  {
    id: '3d',
    name: '3D View',
    icon: Box,
    description: 'Code architecture visualization'
  },
  {
    id: 'insights',
    name: 'AI Insights',
    icon: Brain,
    description: 'AI-powered recommendations'
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: Settings,
    description: 'Preferences and configuration'
  }
] as const;

export function NavigationTabs() {
  const { currentView, setCurrentView } = useDeveloperStore();

  return (
    <div className="flex justify-center mb-6">
      <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-lg rounded-2xl p-1 border border-white/20 shadow-xl">
        <div className="flex space-x-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentView === tab.id;
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => setCurrentView(tab.id as ViewType)}
                className={`relative px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-white shadow-lg'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/30 dark:hover:bg-slate-700/30'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isActive && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl"
                    layoutId="activeTab"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                
                <div className="relative flex items-center space-x-2">
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.name}</span>
                </div>
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 dark:bg-slate-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  {tab.description}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}