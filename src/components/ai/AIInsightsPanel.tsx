'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { CreativeInsight, AIRecommendation } from '@/types';
import { 
  Brain, 
  Lightbulb, 
  Code, 
  Zap, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface AIInsightsPanelProps {
  expanded?: boolean;
}

export function AIInsightsPanel({ expanded = false }: AIInsightsPanelProps): React.JSX.Element {
  const { 
    creativeInsights, 
    aiRecommendations, 
    generateCreativeInsight,
    developerState
  } = useDeveloperStore();
  
  const [activeTab, setActiveTab] = useState<'insights' | 'recommendations'>('insights');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateInsight = async () => {
    setIsGenerating(true);
    await generateCreativeInsight();
    setTimeout(() => setIsGenerating(false), 1500);
  };

  const getInsightIcon = (type: CreativeInsight['type']) => {
    switch (type) {
      case 'pattern': return <Code className="w-4 h-4" />;
      case 'optimization': return <TrendingUp className="w-4 h-4" />;
      case 'innovation': return <Lightbulb className="w-4 h-4" />;
      case 'alternative': return <ArrowRight className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: AIRecommendation['priority']) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
      case 'high': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30';
      case 'low': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
      default: return 'text-slate-600 bg-slate-100 dark:bg-slate-900/30';
    }
  };

  if (!expanded) {
    return (
      <motion.div
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl"
        whileHover={{ scale: 1.02, y: -2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            AI Insights
          </h3>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <button
              onClick={handleGenerateInsight}
              disabled={isGenerating}
              className="p-1 text-purple-500 hover:text-purple-600 transition-colors disabled:opacity-50"
            >
              <Brain className={`w-4 h-4 ${isGenerating ? 'animate-pulse' : ''}`} />
            </button>
          </div>
        </div>
        
        {/* Latest insight preview */}
        {creativeInsights.length > 0 && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-3 rounded-xl border border-purple-200 dark:border-purple-700">
            <div className="flex items-start space-x-2">
              <div className="flex-shrink-0 p-1 bg-purple-100 dark:bg-purple-800 rounded">
                {getInsightIcon(creativeInsights[0].type)}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-purple-800 dark:text-purple-200 text-sm">
                  {creativeInsights[0].title}
                </h4>
                <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                  {creativeInsights[0].description.substring(0, 80)}...
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Quick stats */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-600">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {creativeInsights.length}
              </div>
              <div className="text-xs text-slate-500">Insights</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-200">
                {aiRecommendations.length}
              </div>
              <div className="text-xs text-slate-500">Actions</div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl"
      whileHover={{ scale: 1.01, y: -1 }}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          AI Insights & Recommendations
        </h3>
        <Sparkles className="w-6 h-6 text-purple-500" />
      </div>
      
      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('insights')}
          className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'insights'
              ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Insights ({creativeInsights.length})
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'recommendations'
              ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Actions ({aiRecommendations.length})
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activeTab === 'insights' && (
          <>
            {creativeInsights.length === 0 ? (
              <div className="text-center py-8">
                <Brain className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className="text-slate-500 mb-4">No insights yet. Generate your first AI insight!</p>
                <button
                  onClick={handleGenerateInsight}
                  disabled={isGenerating}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
                >
                  {isGenerating ? 'Generating...' : 'Generate Insight'}
                </button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    Latest AI-powered insights
                  </span>
                  <button
                    onClick={handleGenerateInsight}
                    disabled={isGenerating}
                    className="text-xs px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50"
                  >
                    {isGenerating ? 'Generating...' : 'Generate New'}
                  </button>
                </div>
                {creativeInsights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-xl border border-purple-200 dark:border-purple-700"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 p-2 bg-purple-100 dark:bg-purple-800 rounded-lg">
                        {getInsightIcon(insight.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-purple-800 dark:text-purple-200">
                            {insight.title}
                          </h4>
                          <div className="text-xs text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-800 px-2 py-1 rounded">
                            {insight.confidence}% confidence
                          </div>
                        </div>
                        <p className="text-sm text-purple-700 dark:text-purple-300">
                          {insight.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </>
            )}
          </>
        )}

        {activeTab === 'recommendations' && (
          <>
            {aiRecommendations.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className="text-slate-500">All good! No recommendations at the moment.</p>
              </div>
            ) : (
              aiRecommendations.map((recommendation, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border ${getPriorityColor(recommendation.priority)}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 p-1">
                      {recommendation.priority === 'urgent' && <AlertCircle className="w-4 h-4" />}
                      {recommendation.priority === 'high' && <Zap className="w-4 h-4" />}
                      {recommendation.priority === 'medium' && <Clock className="w-4 h-4" />}
                      {recommendation.priority === 'low' && <CheckCircle className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium uppercase tracking-wide">
                          {recommendation.category}
                        </span>
                        <span className="text-xs">
                          Impact: {recommendation.estimatedImpact}%
                        </span>
                      </div>
                      <p className="text-sm font-medium">
                        {recommendation.message}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}