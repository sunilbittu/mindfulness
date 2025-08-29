'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Box, Grid, Cpu } from 'lucide-react';

interface CodeVisualization3DProps {
  fullscreen?: boolean;
}

export function CodeVisualization3D({ fullscreen = false }: CodeVisualization3DProps): React.JSX.Element {
  if (fullscreen) {
    return (
      <motion.div
        className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-xl h-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-200">
            3D Code Architecture
          </h3>
          <Grid className="w-6 h-6 text-slate-400" />
        </div>
        
        <div className="h-full flex items-center justify-center">
          <LoadingFallback />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl"
      whileHover={{ scale: 1.02, y: -2 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          Code Architecture
        </h3>
        <Box className="w-5 h-5 text-slate-500" />
      </div>
      
      <div className="h-40 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex items-center justify-center">
        <LoadingFallback />
      </div>
      
      <div className="mt-4 text-center">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          Interactive 3D visualization coming soon
        </div>
      </div>
    </motion.div>
  );
}

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-600 dark:text-slate-400">Loading 3D Visualization...</p>
      </div>
    </div>
  );
}
