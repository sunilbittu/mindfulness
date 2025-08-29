'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { Sparkles, Code2, Zap } from 'lucide-react';

export function WelcomeHeader(): React.JSX.Element {
  const { developerState } = useDeveloperStore();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getMotivationalMessage = () => {
    const messages = [
      "Ready to create something amazing?",
      "Let's build the future, one line at a time.",
      "Your next breakthrough is just a commit away.",
      "Time to turn ideas into reality.",
      "Every great app starts with a single line of code."
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mb-8"
    >
      <div className="flex items-center justify-center space-x-2 mb-2">
        <Code2 className="w-8 h-8 text-blue-500" />
        <Sparkles className="w-6 h-6 text-purple-500" />
        <Zap className="w-6 h-6 text-yellow-500" />
      </div>
      
      <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
        Developer Wellness Hub
      </h1>
      
      <p className="text-xl text-slate-600 dark:text-slate-400 mb-1">
        {getGreeting()}, Developer!
      </p>
      
      <p className="text-sm text-slate-500 dark:text-slate-500">
        {getMotivationalMessage()}
      </p>
      
      <div className="flex items-center justify-center space-x-4 mt-4 text-sm text-slate-600 dark:text-slate-400">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span>System Active</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
          <span>AI Monitoring</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
          <span>Wellness Tracking</span>
        </div>
      </div>
    </motion.div>
  );
}