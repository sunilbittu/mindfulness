'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { 
  Coffee, 
  Zap, 
  Brain, 
  Timer, 
  Activity,
  Eye,
  Palette,
  Settings
} from 'lucide-react';

export function QuickActions(): React.JSX.Element {
  const { triggerBreak, startFlowSession, generateCreativeInsight } = useDeveloperStore();

  const ActionButton = ({ icon: Icon, label, onClick, color }: {
    icon: any;
    label: string;
    onClick: () => void;
    color: string;
  }) => (
    <motion.button
      onClick={onClick}
      className="flex items-center space-x-2 p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/50 dark:bg-slate-700/50 hover:bg-white dark:hover:bg-slate-700 transition-colors"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Icon className="w-4 h-4" style={{ color }} />
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </span>
    </motion.button>
  );

  return (
    <motion.div
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl"
      whileHover={{ scale: 1.02, y: -2 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          Quick Actions
        </h3>
        <Zap className="w-5 h-5 text-slate-500" />
      </div>
      
      <div className="space-y-2">
        <ActionButton
          icon={Coffee}
          label="Take Break"
          onClick={() => triggerBreak('general')}
          color="#8B5CF6"
        />
        <ActionButton
          icon={Brain}
          label="Flow Session"
          onClick={startFlowSession}
          color="#3B82F6"
        />
        <ActionButton
          icon={Palette}
          label="Get Inspiration"
          onClick={generateCreativeInsight}
          color="#F59E0B"
        />
        <ActionButton
          icon={Eye}
          label="Eye Exercise"
          onClick={() => triggerBreak('eye')}
          color="#10B981"
        />
      </div>
    </motion.div>
  );
}