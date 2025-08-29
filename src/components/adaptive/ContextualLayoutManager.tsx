'use client';

import React, { useEffect, useImperativeHandle, forwardRef, useCallback, useState } from 'react';
import { useDeveloperStore } from '@/store/developerStore';
import {
  ActivityType,
  FlowStateLevel,
  AdaptationLevel,
  UIAdaptation,
  AdaptationType,
  DeveloperContext,
  LayoutAdaptation,
  LayoutStyle,
  ComponentTarget,
  StateTrigger,
  ContextualToolSurfacing,
  ToolPriority,
  QuickAction
} from '@/types';

interface ContextualLayoutManagerProps {
  enabled: boolean;
  adaptationLevel: AdaptationLevel;
  onLayoutChange: (adaptation: UIAdaptation) => Promise<boolean>;
}

export interface ContextualLayoutManagerRef {
  analyzeCurrentContext: () => DeveloperContext;
  prioritizeComponents: (context: DeveloperContext) => string[];
  generateLayoutAdaptation: (context: DeveloperContext) => UIAdaptation[];
  optimizeWorkspace: (activity: ActivityType) => Promise<void>;
}

const ContextualLayoutManager = forwardRef<ContextualLayoutManagerRef, ContextualLayoutManagerProps>(
  ({ enabled, adaptationLevel, onLayoutChange }, ref) => {
    const { 
      developerState, 
      biometricData, 
      wellnessMetrics, 
      productivityMetrics,
      currentView 
    } = useDeveloperStore();

    const [currentContext, setCurrentContext] = useState<DeveloperContext | null>(null);
    const [layoutHistory, setLayoutHistory] = useState<LayoutAdaptation[]>([]);

    /**
     * Activity-specific layout configurations
     */
    const getActivityLayouts = useCallback((): Record<ActivityType, LayoutAdaptation> => {
      return {
        [ActivityType.CODING]: {
          flowState: FlowStateLevel.FOCUSED,
          layout: 'focus',
          primaryComponents: ['CodeVisualization3D', 'AIInsightsPanel', 'ProductivityMetrics'],
          secondaryComponents: ['FlowStateMonitor', 'QuickActions'],
          hiddenComponents: ['WellnessDashboard'],
          layoutStyle: {
            chrome: 'standard',
            spacing: 'compact',
            density: 'high',
            animations: true,
            transparency: 85
          }
        },
        [ActivityType.DEBUGGING]: {
          flowState: FlowStateLevel.DEEP_FOCUS,
          layout: 'analysis',
          primaryComponents: ['CodeVisualization3D', 'AIInsightsPanel', 'BiometricMonitor'],
          secondaryComponents: ['ProductivityMetrics', 'FlowStateMonitor'],
          hiddenComponents: ['WellnessDashboard', 'NotificationCenter'],
          layoutStyle: {
            chrome: 'minimal',
            spacing: 'compact',
            density: 'high',
            animations: false,
            transparency: 90
          }
        },
        [ActivityType.REVIEWING]: {
          flowState: FlowStateLevel.FOCUSED,
          layout: 'analysis',
          primaryComponents: ['CodeVisualization3D', 'ProductivityMetrics', 'AIInsightsPanel'],
          secondaryComponents: ['FlowStateMonitor'],
          hiddenComponents: ['BiometricMonitor'],
          layoutStyle: {
            chrome: 'standard',
            spacing: 'normal',
            density: 'medium',
            animations: true,
            transparency: 80
          }
        },
        [ActivityType.PLANNING]: {
          flowState: FlowStateLevel.FOCUSED,
          layout: 'standard',
          primaryComponents: ['AIInsightsPanel', 'ProductivityMetrics', 'QuickActions'],
          secondaryComponents: ['FlowStateMonitor', 'CodeVisualization3D'],
          hiddenComponents: [],
          layoutStyle: {
            chrome: 'full',
            spacing: 'spacious',
            density: 'low',
            animations: true,
            transparency: 75
          }
        },
        [ActivityType.LEARNING]: {
          flowState: FlowStateLevel.FOCUSED,
          layout: 'learning',
          primaryComponents: ['AIInsightsPanel', 'CodeVisualization3D', 'ProductivityMetrics'],
          secondaryComponents: ['FlowStateMonitor', 'QuickActions'],
          hiddenComponents: ['BiometricMonitor'],
          layoutStyle: {
            chrome: 'full',
            spacing: 'normal',
            density: 'medium',
            animations: true,
            transparency: 70
          }
        },
        [ActivityType.BREAK]: {
          flowState: FlowStateLevel.DISTRACTED,
          layout: 'wellness',
          primaryComponents: ['WellnessDashboard', 'FlowStateMonitor', 'BiometricMonitor'],
          secondaryComponents: ['QuickActions'],
          hiddenComponents: ['CodeVisualization3D', 'AIInsightsPanel', 'ProductivityMetrics'],
          layoutStyle: {
            chrome: 'minimal',
            spacing: 'spacious',
            density: 'low',
            animations: true,
            transparency: 60
          }
        }
      };
    }, []);

    /**
     * Tool prioritization based on activity context
     */
    const getToolPriorities = useCallback((): Record<ActivityType, ToolPriority[]> => {
      return {
        [ActivityType.CODING]: [
          { toolId: 'code-editor', priority: 100, relevance: 95, usage: 90, context: ['editing', 'syntax'] },
          { toolId: 'ai-suggestions', priority: 90, relevance: 85, usage: 75, context: ['completion', 'optimization'] },
          { toolId: 'flow-monitor', priority: 80, relevance: 70, usage: 60, context: ['productivity', 'focus'] },
          { toolId: 'code-visualization', priority: 70, relevance: 80, usage: 50, context: ['architecture', 'dependencies'] }
        ],
        [ActivityType.DEBUGGING]: [
          { toolId: 'debugger', priority: 100, relevance: 95, usage: 85, context: ['debugging', 'breakpoints'] },
          { toolId: 'code-visualization', priority: 95, relevance: 90, usage: 80, context: ['flow-analysis', 'dependencies'] },
          { toolId: 'error-analysis', priority: 85, relevance: 85, usage: 70, context: ['errors', 'stack-trace'] },
          { toolId: 'ai-suggestions', priority: 75, relevance: 75, usage: 60, context: ['fixes', 'optimization'] }
        ],
        [ActivityType.REVIEWING]: [
          { toolId: 'diff-viewer', priority: 100, relevance: 95, usage: 90, context: ['comparison', 'changes'] },
          { toolId: 'code-quality', priority: 90, relevance: 85, usage: 80, context: ['metrics', 'standards'] },
          { toolId: 'collaboration', priority: 80, relevance: 80, usage: 70, context: ['comments', 'approval'] },
          { toolId: 'ai-insights', priority: 70, relevance: 75, usage: 50, context: ['suggestions', 'patterns'] }
        ],
        [ActivityType.PLANNING]: [
          { toolId: 'project-overview', priority: 100, relevance: 95, usage: 85, context: ['roadmap', 'tasks'] },
          { toolId: 'ai-insights', priority: 90, relevance: 90, usage: 75, context: ['recommendations', 'analysis'] },
          { toolId: 'productivity-metrics', priority: 80, relevance: 80, usage: 70, context: ['progress', 'velocity'] },
          { toolId: 'collaboration', priority: 70, relevance: 70, usage: 60, context: ['team', 'communication'] }
        ],
        [ActivityType.LEARNING]: [
          { toolId: 'documentation', priority: 100, relevance: 95, usage: 90, context: ['reference', 'examples'] },
          { toolId: 'ai-tutor', priority: 95, relevance: 90, usage: 80, context: ['explanations', 'guidance'] },
          { toolId: 'code-examples', priority: 85, relevance: 85, usage: 75, context: ['samples', 'patterns'] },
          { toolId: 'progress-tracker', priority: 75, relevance: 70, usage: 60, context: ['learning-path', 'milestones'] }
        ],
        [ActivityType.BREAK]: [
          { toolId: 'wellness-dashboard', priority: 100, relevance: 95, usage: 85, context: ['health', 'recovery'] },
          { toolId: 'break-activities', priority: 90, relevance: 90, usage: 80, context: ['exercises', 'relaxation'] },
          { toolId: 'environment-controls', priority: 80, relevance: 75, usage: 60, context: ['lighting', 'temperature'] },
          { toolId: 'meditation-guide', priority: 70, relevance: 70, usage: 50, context: ['mindfulness', 'stress-relief'] }
        ]
      };
    }, []);

    /**
     * Quick actions based on context
     */
    const getContextualActions = useCallback((): Record<ActivityType, QuickAction[]> => {
      return {
        [ActivityType.CODING]: [
          { id: 'format-code', label: 'Format Code', icon: 'code', action: () => {}, category: 'editing', priority: 90, contextRelevance: 95 },
          { id: 'run-tests', label: 'Run Tests', icon: 'play', action: () => {}, category: 'testing', priority: 85, contextRelevance: 80 },
          { id: 'git-commit', label: 'Commit Changes', icon: 'git-commit', action: () => {}, category: 'version-control', priority: 80, contextRelevance: 75 },
          { id: 'ai-review', label: 'AI Code Review', icon: 'bot', action: () => {}, category: 'quality', priority: 75, contextRelevance: 85 }
        ],
        [ActivityType.DEBUGGING]: [
          { id: 'set-breakpoint', label: 'Set Breakpoint', icon: 'circle', action: () => {}, category: 'debugging', priority: 95, contextRelevance: 90 },
          { id: 'step-through', label: 'Step Through', icon: 'step-forward', action: () => {}, category: 'debugging', priority: 90, contextRelevance: 95 },
          { id: 'inspect-variables', label: 'Inspect Variables', icon: 'search', action: () => {}, category: 'debugging', priority: 85, contextRelevance: 85 },
          { id: 'analyze-stack', label: 'Stack Analysis', icon: 'layers', action: () => {}, category: 'debugging', priority: 80, contextRelevance: 80 }
        ],
        [ActivityType.REVIEWING]: [
          { id: 'approve-pr', label: 'Approve PR', icon: 'check', action: () => {}, category: 'review', priority: 90, contextRelevance: 95 },
          { id: 'request-changes', label: 'Request Changes', icon: 'edit', action: () => {}, category: 'review', priority: 85, contextRelevance: 90 },
          { id: 'add-comment', label: 'Add Comment', icon: 'message-circle', action: () => {}, category: 'review', priority: 80, contextRelevance: 85 },
          { id: 'view-diff', label: 'View Diff', icon: 'git-compare', action: () => {}, category: 'review', priority: 75, contextRelevance: 90 }
        ],
        [ActivityType.PLANNING]: [
          { id: 'create-task', label: 'Create Task', icon: 'plus', action: () => {}, category: 'planning', priority: 90, contextRelevance: 95 },
          { id: 'update-roadmap', label: 'Update Roadmap', icon: 'map', action: () => {}, category: 'planning', priority: 85, contextRelevance: 85 },
          { id: 'schedule-meeting', label: 'Schedule Meeting', icon: 'calendar', action: () => {}, category: 'collaboration', priority: 80, contextRelevance: 75 },
          { id: 'analyze-velocity', label: 'Analyze Velocity', icon: 'trending-up', action: () => {}, category: 'metrics', priority: 75, contextRelevance: 80 }
        ],
        [ActivityType.LEARNING]: [
          { id: 'bookmark-resource', label: 'Bookmark', icon: 'bookmark', action: () => {}, category: 'learning', priority: 85, contextRelevance: 90 },
          { id: 'take-notes', label: 'Take Notes', icon: 'edit-3', action: () => {}, category: 'learning', priority: 80, contextRelevance: 85 },
          { id: 'practice-exercise', label: 'Practice', icon: 'target', action: () => {}, category: 'learning', priority: 75, contextRelevance: 95 },
          { id: 'ask-ai', label: 'Ask AI', icon: 'help-circle', action: () => {}, category: 'support', priority: 90, contextRelevance: 90 }
        ],
        [ActivityType.BREAK]: [
          { id: 'start-exercise', label: 'Start Exercise', icon: 'activity', action: () => {}, category: 'wellness', priority: 95, contextRelevance: 95 },
          { id: 'breathing-exercise', label: 'Breathing', icon: 'wind', action: () => {}, category: 'wellness', priority: 90, contextRelevance: 90 },
          { id: 'posture-check', label: 'Posture Check', icon: 'user-check', action: () => {}, category: 'wellness', priority: 85, contextRelevance: 85 },
          { id: 'hydration-reminder', label: 'Hydrate', icon: 'droplet', action: () => {}, category: 'wellness', priority: 80, contextRelevance: 80 }
        ]
      };
    }, []);

    /**
     * Analyzes current developer context
     */
    const analyzeCurrentContext = useCallback((): DeveloperContext => {
      const now = new Date();
      const sessionDuration = Math.floor((now.getTime() - developerState.codingSessionStart.getTime()) / (1000 * 60));
      
      // Calculate code complexity based on productivity metrics
      const codeComplexity = Math.round(
        (100 - productivityMetrics.codeQualityScore) * 
        (productivityMetrics.bugFixRate / 100) * 
        1.5
      );

      const context: DeveloperContext = {
        primaryActivity: developerState.currentActivity,
        flowLevel: developerState.flowState,
        fatigueLevel: wellnessMetrics.mentalFatigue,
        stressLevel: developerState.stressLevel,
        timeInSession: sessionDuration,
        timeOfDay: now.toTimeString().substring(0, 5),
        dayOfWeek: now.getDay(),
        recentInteractions: [], // Would be populated by interaction tracking
        codeComplexity,
        collaborationContext: {
          isCollaborating: false, // Would be determined by active collaboration tools
          collaboratorCount: 0,
          communicationTools: [],
          sharedResources: []
        }
      };

      setCurrentContext(context);
      return context;
    }, [developerState, wellnessMetrics, productivityMetrics]);

    /**
     * Prioritizes components based on context
     */
    const prioritizeComponents = useCallback((context: DeveloperContext): string[] => {
      const activityLayouts = getActivityLayouts();
      const currentLayout = activityLayouts[context.primaryActivity];
      
      if (!currentLayout) return [];

      const prioritized = [
        ...currentLayout.primaryComponents,
        ...currentLayout.secondaryComponents
      ];

      // Adjust based on flow state
      if (context.flowLevel === FlowStateLevel.PEAK_FLOW || context.flowLevel === FlowStateLevel.DEEP_FOCUS) {
        // Prioritize focus-enhancing components
        return prioritized.filter(comp => 
          !['NotificationCenter', 'QuickActions'].includes(comp)
        );
      }

      // Adjust based on fatigue level
      if (context.fatigueLevel > 70) {
        // Prioritize wellness components
        return ['WellnessDashboard', 'FlowStateMonitor', 'BiometricMonitor', ...prioritized];
      }

      // Adjust based on stress level
      if (context.stressLevel > 75) {
        // Simplify layout
        return prioritized.slice(0, Math.floor(prioritized.length * 0.7));
      }

      return prioritized;
    }, [getActivityLayouts]);

    /**
     * Generates layout adaptations for current context
     */
    const generateLayoutAdaptation = useCallback((context: DeveloperContext): UIAdaptation[] => {
      if (!enabled) return [];

      const activityLayouts = getActivityLayouts();
      const toolPriorities = getToolPriorities();
      const contextualActions = getContextualActions();

      const currentLayout = activityLayouts[context.primaryActivity];
      const currentTools = toolPriorities[context.primaryActivity] || [];
      const currentActions = contextualActions[context.primaryActivity] || [];

      if (!currentLayout) return [];

      const adaptations: UIAdaptation[] = [];

      // Main layout adaptation
      adaptations.push({
        id: `layout_${context.primaryActivity}_${Date.now()}`,
        type: AdaptationType.LAYOUT_CHANGE,
        target: {
          componentId: 'developer-dashboard',
          componentType: 'dashboard'
        },
        modification: {
          properties: {
            layout: currentLayout.layout,
            primaryComponents: currentLayout.primaryComponents,
            secondaryComponents: currentLayout.secondaryComponents,
            hiddenComponents: currentLayout.hiddenComponents,
            layoutStyle: currentLayout.layoutStyle
          },
          cssChanges: {
            '--layout-chrome': currentLayout.layoutStyle.chrome,
            '--layout-spacing': currentLayout.layoutStyle.spacing,
            '--layout-density': currentLayout.layoutStyle.density,
            '--layout-transparency': `${currentLayout.layoutStyle.transparency}%`,
            '--animations-enabled': currentLayout.layoutStyle.animations.toString()
          },
          layoutChanges: {
            visibility: 'visible',
            priority: 100
          }
        },
        duration: 0, // Persistent until activity changes
        reversible: true,
        trigger: {
          activityCondition: {
            currentActivity: context.primaryActivity
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      });

      // Tool surfacing adaptations
      const topTools = currentTools
        .sort((a, b) => b.priority - a.priority)
        .slice(0, 5);

      topTools.forEach((tool, index) => {
        adaptations.push({
          id: `tool_surface_${tool.toolId}_${Date.now()}`,
          type: AdaptationType.CONTENT_PRIORITIZATION,
          target: {
            componentId: tool.toolId,
            componentType: 'tool'
          },
          modification: {
            properties: {
              priority: tool.priority,
              relevance: tool.relevance,
              visible: true,
              order: index
            },
            layoutChanges: {
              visibility: 'visible',
              order: index,
              priority: tool.priority
            }
          },
          duration: 0,
          reversible: true,
          trigger: {
            activityCondition: {
              currentActivity: context.primaryActivity
            },
            combinationOperator: 'AND'
          },
          timestamp: new Date()
        });
      });

      // Quick actions surfacing
      const topActions = currentActions
        .sort((a, b) => b.contextRelevance - a.contextRelevance)
        .slice(0, 4);

      adaptations.push({
        id: `actions_surface_${context.primaryActivity}_${Date.now()}`,
        type: AdaptationType.CONTENT_PRIORITIZATION,
        target: {
          componentId: 'quick-actions',
          componentType: 'component'
        },
        modification: {
          properties: {
            actions: topActions,
            context: context.primaryActivity
          },
          layoutChanges: {
            visibility: 'visible',
            priority: 80
          }
        },
        duration: 0,
        reversible: true,
        trigger: {
          activityCondition: {
            currentActivity: context.primaryActivity
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      });

      return adaptations;
    }, [enabled, getActivityLayouts, getToolPriorities, getContextualActions]);

    /**
     * Optimizes workspace for specific activity
     */
    const optimizeWorkspace = useCallback(async (activity: ActivityType): Promise<void> => {
      if (!enabled) return;

      const context: DeveloperContext = {
        ...analyzeCurrentContext(),
        primaryActivity: activity
      };

      const adaptations = generateLayoutAdaptation(context);
      
      // Apply adaptations sequentially
      for (const adaptation of adaptations) {
        try {
          await onLayoutChange(adaptation);
        } catch (error) {
          console.error(`Failed to apply layout adaptation: ${adaptation.id}`, error);
        }
      }

      // Update layout history
      const activityLayouts = getActivityLayouts();
      const newLayout = activityLayouts[activity];
      if (newLayout) {
        setLayoutHistory(prev => [...prev.slice(-4), newLayout]);
      }
    }, [enabled, analyzeCurrentContext, generateLayoutAdaptation, onLayoutChange, getActivityLayouts]);

    // Expose methods through ref
    useImperativeHandle(ref, () => ({
      analyzeCurrentContext,
      prioritizeComponents,
      generateLayoutAdaptation,
      optimizeWorkspace
    }), [analyzeCurrentContext, prioritizeComponents, generateLayoutAdaptation, optimizeWorkspace]);

    // Effect to monitor activity changes
    useEffect(() => {
      if (!enabled) return;

      const context = analyzeCurrentContext();
      const adaptations = generateLayoutAdaptation(context);

      // Apply layout adaptations
      adaptations.forEach(async (adaptation) => {
        try {
          await onLayoutChange(adaptation);
        } catch (error) {
          console.error('Failed to apply contextual layout adaptation:', error);
        }
      });
    }, [enabled, developerState.currentActivity, analyzeCurrentContext, generateLayoutAdaptation, onLayoutChange]);

    // Effect to monitor context changes that might require layout adjustments
    useEffect(() => {
      if (!enabled || !currentContext) return;

      const significantChange = 
        Math.abs(currentContext.fatigueLevel - wellnessMetrics.mentalFatigue) > 15 ||
        Math.abs(currentContext.stressLevel - developerState.stressLevel) > 20 ||
        currentContext.flowLevel !== developerState.flowState;

      if (significantChange) {
        const newContext = analyzeCurrentContext();
        const adaptations = generateLayoutAdaptation(newContext);

        adaptations.forEach(async (adaptation) => {
          try {
            await onLayoutChange(adaptation);
          } catch (error) {
            console.error('Failed to apply context change adaptation:', error);
          }
        });
      }
    }, [enabled, currentContext, wellnessMetrics.mentalFatigue, developerState.stressLevel, developerState.flowState, analyzeCurrentContext, generateLayoutAdaptation, onLayoutChange]);

    return null; // This component only manages logic, no UI rendering
  }
);

ContextualLayoutManager.displayName = 'ContextualLayoutManager';

export { ContextualLayoutManager };