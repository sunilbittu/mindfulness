'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, 
  Sparkles, 
  TreePine, 
  Palette, 
  Music, 
  Building, 
  Atom,
  RefreshCw,
  CheckCircle,
  Code,
  ArrowRight,
  Star
} from 'lucide-react';
import {
  CreativeInsightsPanelProps,
  CreativeInsight,
  CrossDomainInspiration,
  InsightDisplay,
  CreativeContext,
  CodeContext
} from '@/types';
import { creativeInspirationEngine } from '@/lib/creativeInspiration';

/**
 * CreativeInspirationPanel Component
 * Displays context-aware creative insights and cross-domain inspiration
 */
export const CreativeInspirationPanel: React.FC<CreativeInsightsPanelProps> = ({
  codeContext,
  creativityScore,
  currentInsights,
  onInsightApplied
}) => {
  const [activeTab, setActiveTab] = useState<'insights' | 'inspiration' | 'patterns'>('insights');
  const [isGenerating, setIsGenerating] = useState(false);
  const [insights, setInsights] = useState<CreativeInsight[]>(currentInsights);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [appliedInsights, setAppliedInsights] = useState<Set<string>>(new Set());

  useEffect(() => {
    setInsights(currentInsights);
  }, [currentInsights]);

  const generateNewInsight = useCallback(async () => {
    if (isGenerating) return;

    setIsGenerating(true);
    try {
      const newInsight = await creativeInspirationEngine.generateCreativeInsight(codeContext);
      setInsights(prev => [newInsight, ...prev.slice(0, 4)]); // Keep max 5 insights
    } catch (error) {
      console.error('Error generating insight:', error);
    } finally {
      setTimeout(() => setIsGenerating(false), 1500);
    }
  }, [codeContext, isGenerating]);

  const handleInsightApply = (insight: CreativeInsight) => {
    const insightId = `${insight.type}-${insight.title}-${Date.now()}`;
    setAppliedInsights(prev => new Set([...prev, insightId]));
    onInsightApplied(insight);
  };

  const getDomainIcon = (domain: string) => {
    switch (domain) {
      case 'nature': return <TreePine className="w-4 h-4" />;
      case 'art': return <Palette className="w-4 h-4" />;
      case 'music': return <Music className="w-4 h-4" />;
      case 'architecture': return <Building className="w-4 h-4" />;
      case 'science': return <Atom className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const getInsightTypeIcon = (type: string) => {
    switch (type) {
      case 'pattern': return <Code className="w-4 h-4" />;
      case 'optimization': return <RefreshCw className="w-4 h-4" />;
      case 'innovation': return <Star className="w-4 h-4" />;
      case 'alternative': return <ArrowRight className="w-4 h-4" />;
      default: return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getInsightTypeColor = (type: string) => {
    switch (type) {
      case 'pattern': return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
      case 'optimization': return 'text-green-500 bg-green-50 dark:bg-green-900/20';
      case 'innovation': return 'text-purple-500 bg-purple-50 dark:bg-purple-900/20';
      case 'alternative': return 'text-orange-500 bg-orange-50 dark:bg-orange-900/20';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getCreativityScoreColor = (score: number) => {
    if (score >= 80) return 'text-purple-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-green-600';
    if (score >= 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderInsightCard = (insight: CreativeInsight, index: number) => {
    const insightId = `${insight.type}-${insight.title}-${Date.now()}`;
    const isApplied = appliedInsights.has(insightId);

    return (
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ delay: index * 0.1 }}
        className={`bg-white dark:bg-gray-800 rounded-lg border p-4 hover:shadow-md transition-shadow ${
          isApplied ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : 'border-gray-200 dark:border-gray-700'
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${getInsightTypeColor(insight.type)}`}>
              {getInsightTypeIcon(insight.type)}
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">
                {insight.title}
              </h4>
              <p className="text-xs text-gray-500 capitalize">
                {insight.type} • {insight.confidence}% confidence
              </p>
            </div>
          </div>
          
          {isApplied ? (
            <CheckCircle className="w-5 h-5 text-green-500" />
          ) : (
            <button
              onClick={() => handleInsightApply(insight)}
              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
            >
              Apply
            </button>
          )}
        </div>

        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
          {insight.description}
        </p>

        {insight.implementation && (
          <div className="mb-3">
            <h5 className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Implementation
            </h5>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {insight.implementation}
            </p>
          </div>
        )}

        {insight.codeExample && (
          <details className="mt-3">
            <summary className="text-xs font-medium text-blue-600 cursor-pointer hover:text-blue-700">
              View Code Example
            </summary>
            <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs overflow-x-auto">
              <code>{insight.codeExample}</code>
            </pre>
          </details>
        )}
      </motion.div>
    );
  };

  const renderDomainInspiration = () => {
    const domains = ['nature', 'art', 'music', 'architecture', 'science'];
    
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-5 gap-2">
          {domains.map(domain => (
            <button
              key={domain}
              onClick={() => setSelectedDomain(selectedDomain === domain ? null : domain)}
              className={`p-3 rounded-lg text-center transition-colors ${
                selectedDomain === domain
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
              }`}
            >
              {getDomainIcon(domain)}
              <p className="text-xs mt-1 capitalize">{domain}</p>
            </button>
          ))}
        </div>

        {selectedDomain && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
          >
            <h4 className="font-medium text-gray-900 dark:text-white mb-2 capitalize">
              {selectedDomain} Inspiration
            </h4>
            <div className="space-y-3">
              {getDomainExamples(selectedDomain).map((example, index) => (
                <div key={index} className="border-l-2 border-blue-200 pl-3">
                  <h5 className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {example.title}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {example.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    );
  };

  const getDomainExamples = (domain: string) => {
    const examples = {
      nature: [
        { title: 'Biomimetic Algorithms', description: 'Learn from ant colonies for optimal pathfinding' },
        { title: 'Fractal Structures', description: 'Use self-similar patterns for scalable architecture' },
        { title: 'Evolutionary Adaptation', description: 'Apply natural selection to code optimization' }
      ],
      art: [
        { title: 'Visual Composition', description: 'Apply golden ratio to UI layout design' },
        { title: 'Color Harmony', description: 'Use complementary colors for status indicators' },
        { title: 'Minimalist Design', description: 'Achieve clarity through purposeful simplicity' }
      ],
      music: [
        { title: 'Harmonic Structure', description: 'Create flowing APIs with musical progression' },
        { title: 'Rhythmic Patterns', description: 'Design predictable yet engaging user interactions' },
        { title: 'Counterpoint', description: 'Balance multiple concurrent processes harmoniously' }
      ],
      architecture: [
        { title: 'Structural Integrity', description: 'Build robust systems with proper foundations' },
        { title: 'Modular Construction', description: 'Create reusable components like building blocks' },
        { title: 'Load Distribution', description: 'Distribute system load like architectural supports' }
      ],
      science: [
        { title: 'Quantum Superposition', description: 'Handle multiple states with lazy evaluation' },
        { title: 'Thermodynamic Balance', description: 'Optimize for energy-efficient solutions' },
        { title: 'Chemical Catalysis', description: 'Use middleware to enable efficient reactions' }
      ]
    };

    return examples[domain] || [];
  };

  const renderPatternSuggestions = () => {
    const patterns = [
      { name: 'Observer Pattern', usage: 'Event-driven updates', benefit: 'Loose coupling' },
      { name: 'Strategy Pattern', usage: 'Algorithm selection', benefit: 'Flexibility' },
      { name: 'Factory Pattern', usage: 'Object creation', benefit: 'Abstraction' },
      { name: 'Decorator Pattern', usage: 'Feature enhancement', benefit: 'Extensibility' }
    ];

    return (
      <div className="space-y-3">
        {patterns.map((pattern, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900 dark:text-white">
                {pattern.name}
              </h4>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                {pattern.benefit}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Use case:</span> {pattern.usage}
            </p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Lightbulb className="w-6 h-6 text-yellow-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Creative Inspiration
            </h3>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-gray-500">Creativity Score</p>
              <p className={`font-bold ${getCreativityScoreColor(creativityScore)}`}>
                {Math.round(creativityScore)}%
              </p>
            </div>
            
            <button
              onClick={generateNewInsight}
              disabled={isGenerating}
              className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex space-x-1">
          {[
            { id: 'insights', label: 'Insights', icon: Lightbulb },
            { id: 'inspiration', label: 'Cross-Domain', icon: Sparkles },
            { id: 'patterns', label: 'Patterns', icon: Code }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {insights.length > 0 ? (
                insights.map((insight, index) => renderInsightCard(insight, index))
              ) : (
                <div className="text-center py-8">
                  <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    No insights yet. Generate your first creative insight!
                  </p>
                  <button
                    onClick={generateNewInsight}
                    disabled={isGenerating}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {isGenerating ? 'Generating...' : 'Generate Insight'}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'inspiration' && (
            <motion.div
              key="inspiration"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {renderDomainInspiration()}
            </motion.div>
          )}

          {activeTab === 'patterns' && (
            <motion.div
              key="patterns"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {renderPatternSuggestions()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CreativeInspirationPanel;