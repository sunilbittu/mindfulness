'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

export function AIInsightsPanel({ expanded = false }: AIInsightsPanelProps) {
  const { 
    creativeInsights, 
    aiRecommendations, 
    addCreativeInsight,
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
      case 'pattern': return <Code className=\"w-4 h-4\" />;
      case 'optimization': return <TrendingUp className=\"w-4 h-4\" />;
      case 'innovation': return <Lightbulb className=\"w-4 h-4\" />;
      case 'alternative': return <ArrowRight className=\"w-4 h-4\" />;
      default: return <Brain className=\"w-4 h-4\" />;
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

  const InsightCard = ({ insight, index }: { insight: CreativeInsight; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className=\"bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-xl border border-purple-200 dark:border-purple-700\"
    >
      <div className=\"flex items-start space-x-3\">
        <div className=\"flex-shrink-0 p-2 bg-purple-100 dark:bg-purple-800 rounded-lg\">
          {getInsightIcon(insight.type)}
        </div>
        <div className=\"flex-1\">
          <div className=\"flex items-center justify-between mb-2\">
            <h4 className=\"font-semibold text-purple-800 dark:text-purple-200\">
              {insight.title}
            </h4>
            <div className=\"text-xs text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-800 px-2 py-1 rounded\">
              {insight.confidence}% confidence
            </div>
          </div>
          <p className=\"text-sm text-purple-700 dark:text-purple-300 mb-3\">
            {insight.description}
          </p>
          {insight.codeExample && (
            <motion.div
              className=\"bg-slate-800 dark:bg-slate-900 p-3 rounded-lg overflow-x-auto\"
              whileHover={{ scale: 1.02 }}
            >
              <pre className=\"text-xs text-green-400\">
                <code>{insight.codeExample}</code>
              </pre>
            </motion.div>
          )}
          {insight.implementation && (
            <div className=\"mt-2 text-xs text-purple-600 dark:text-purple-400\">
              <strong>Implementation:</strong> {insight.implementation}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  const RecommendationCard = ({ recommendation, index }: { 
    recommendation: AIRecommendation; 
    index: number; 
  }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`p-4 rounded-xl border ${getPriorityColor(recommendation.priority)}`}
    >
      <div className=\"flex items-start space-x-3\">
        <div className=\"flex-shrink-0 p-1\">
          {recommendation.priority === 'urgent' && <AlertCircle className=\"w-4 h-4\" />}
          {recommendation.priority === 'high' && <Zap className=\"w-4 h-4\" />}
          {recommendation.priority === 'medium' && <Clock className=\"w-4 h-4\" />}
          {recommendation.priority === 'low' && <CheckCircle className=\"w-4 h-4\" />}
        </div>
        <div className=\"flex-1\">
          <div className=\"flex items-center justify-between mb-2\">
            <span className=\"text-xs font-medium uppercase tracking-wide\">
              {recommendation.category}
            </span>
            <span className=\"text-xs\">
              Impact: {recommendation.estimatedImpact}%
            </span>
          </div>
          <p className=\"text-sm font-medium mb-2\">
            {recommendation.message}
          </p>
          {recommendation.action && (
            <button
              onClick={recommendation.action}
              className=\"text-xs px-3 py-1 bg-white/50 dark:bg-slate-700/50 rounded hover:bg-white/70 dark:hover:bg-slate-600/50 transition-colors\"
            >
              Take Action
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (!expanded) {
    return (
      <motion.div
        className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-xl\"
        whileHover={{ scale: 1.02, y: -2 }}
      >
        <div className=\"flex items-center justify-between mb-4\">
          <h3 className=\"text-lg font-semibold text-slate-800 dark:text-slate-200\">
            AI Insights
          </h3>
          <div className=\"flex items-center space-x-2\">
            <Sparkles className=\"w-5 h-5 text-purple-500\" />
            <button
              onClick={handleGenerateInsight}
              disabled={isGenerating}
              className=\"p-1 text-purple-500 hover:text-purple-600 transition-colors disabled:opacity-50\"
            >
              <Brain className={`w-4 h-4 ${isGenerating ? 'animate-pulse' : ''}`} />
            </button>
          </div>
        </div>
        
        {/* Latest insight preview */}
        {creativeInsights.length > 0 && (
          <div className=\"space-y-2\">
            <InsightCard insight={creativeInsights[0]} index={0} />
          </div>
        )}
        
        {/* Quick stats */}
        <div className=\"mt-4 pt-4 border-t border-slate-200 dark:border-slate-600\">
          <div className=\"grid grid-cols-2 gap-4 text-center\">
            <div>
              <div className=\"text-lg font-bold text-slate-800 dark:text-slate-200\">
                {creativeInsights.length}
              </div>
              <div className=\"text-xs text-slate-500\">Insights</div>
            </div>
            <div>
              <div className=\"text-lg font-bold text-slate-800 dark:text-slate-200\">
                {aiRecommendations.length}
              </div>
              <div className=\"text-xs text-slate-500\">Actions</div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className=\"bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-xl\"
      whileHover={{ scale: 1.01, y: -1 }}
    >
      <div className=\"flex items-center justify-between mb-6\">
        <h3 className=\"text-xl font-bold text-slate-800 dark:text-slate-200\">
          AI Intelligence Hub
        </h3>
        <div className=\"flex items-center space-x-2\">
          <Sparkles className=\"w-6 h-6 text-purple-500\" />
          <button
            onClick={handleGenerateInsight}
            disabled={isGenerating}
            className=\"px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50\"
          >
            {isGenerating ? (
              <div className=\"flex items-center space-x-2\">
                <div className=\"w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin\" />
                <span className=\"text-sm\">Thinking...</span>
              </div>
            ) : (
              <div className=\"flex items-center space-x-2\">
                <Brain className=\"w-4 h-4\" />
                <span className=\"text-sm\">Generate Insight</span>
              </div>
            )}
          </button>
        </div>
      </div>
      
      {/* Tabs */}
      <div className=\"flex space-x-1 mb-6 bg-slate-100 dark:bg-slate-700 p-1 rounded-lg\">
        <button
          onClick={() => setActiveTab('insights')}
          className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'insights'
              ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Creative Insights ({creativeInsights.length})
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'recommendations'
              ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Recommendations ({aiRecommendations.length})
        </button>
      </div>
      
      {/* Content */}
      <AnimatePresence mode=\"wait\">
        {activeTab === 'insights' && (
          <motion.div
            key=\"insights\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className=\"space-y-4 max-h-96 overflow-y-auto\"
          >
            {creativeInsights.length > 0 ? (
              creativeInsights.map((insight, index) => (
                <InsightCard key={index} insight={insight} index={index} />
              ))
            ) : (
              <div className=\"text-center py-8\">
                <Brain className=\"w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4\" />
                <p className=\"text-slate-500 dark:text-slate-400\">
                  No insights yet. Click \"Generate Insight\" to get AI-powered suggestions.
                </p>
              </div>
            )}
          </motion.div>
        )}
        
        {activeTab === 'recommendations' && (
          <motion.div
            key=\"recommendations\"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className=\"space-y-3 max-h-96 overflow-y-auto\"
          >
            {aiRecommendations.length > 0 ? (
              aiRecommendations.map((rec, index) => (
                <RecommendationCard key={index} recommendation={rec} index={index} />
              ))
            ) : (
              <div className=\"text-center py-8\">
                <Lightbulb className=\"w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4\" />
                <p className=\"text-slate-500 dark:text-slate-400\">
                  No recommendations available. Keep coding to receive AI-powered suggestions.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Performance indicator */}
      <div className=\"mt-6 pt-6 border-t border-slate-200 dark:border-slate-600\">
        <div className=\"flex items-center justify-between text-sm\">
          <span className=\"text-slate-600 dark:text-slate-400\">
            AI Performance
          </span>
          <div className=\"flex items-center space-x-2\">
            <div className=\"w-2 h-2 bg-green-500 rounded-full animate-pulse\" />
            <span className=\"text-green-600 dark:text-green-400 font-medium\">
              Optimal
            </span>
          </div>
        </div>
        
        <div className=\"mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2\">
          <motion.div
            className=\"bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full\"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, (creativeInsights.length * 10) + (aiRecommendations.length * 15))}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>
    </motion.div>
  );
}"