'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import {
  ViewType,
  FlowStateLevel,
  ActivityType,
  AdaptationLevel,
  NavigationItem,
  NavigationLayout,
  NavigationAdaptation,
  DeveloperContext,
  UIAdaptation,
  AdaptationType
} from '@/types';

interface AdaptiveNavigationProps {
  enabled?: boolean;
  adaptationLevel?: AdaptationLevel;
  onNavigationAdaptation?: (adaptation: UIAdaptation) => void;
  className?: string;
}

export function AdaptiveNavigation({ 
  enabled = true,
  adaptationLevel = AdaptationLevel.MODERATE,
  onNavigationAdaptation,
  className = ""
}: AdaptiveNavigationProps) {
  const {
    developerState,
    currentView,
    setCurrentView,
    wellnessMetrics,
    adaptiveUIEnabled
  } = useDeveloperStore();

  const [navigationLayout, setNavigationLayout] = useState<NavigationLayout>('standard');
  const [visibleItems, setVisibleItems] = useState<NavigationItem[]>([]);
  const [adaptationHistory, setAdaptationHistory] = useState<NavigationAdaptation[]>([]);

  /**
   * Base navigation items configuration
   */
  const baseNavigationItems: NavigationItem[] = useMemo(() => [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'home',
      view: 'dashboard',
      priority: 100,
      contexts: [ActivityType.CODING, ActivityType.DEBUGGING, ActivityType.REVIEWING, ActivityType.PLANNING],
      flowStates: [FlowStateLevel.FOCUSED, FlowStateLevel.DEEP_FOCUS, FlowStateLevel.FLOW],
      accessibility: { essential: true, fatigueHidden: false, stressHidden: false }
    },
    {
      id: 'wellness',
      label: 'Wellness',
      icon: 'heart',
      view: 'wellness',
      priority: 90,
      contexts: [ActivityType.BREAK, ActivityType.LEARNING],
      flowStates: [FlowStateLevel.DISTRACTED, FlowStateLevel.FOCUSED],
      accessibility: { essential: true, fatigueHidden: false, stressHidden: false }
    },
    {
      id: 'rhythm',
      label: 'Rhythm',
      icon: 'activity',
      view: 'rhythm',
      priority: 80,
      contexts: [ActivityType.CODING, ActivityType.DEBUGGING],
      flowStates: [FlowStateLevel.FLOW, FlowStateLevel.PEAK_FLOW],
      accessibility: { essential: false, fatigueHidden: true, stressHidden: false }
    },
    {
      id: '3d',
      label: '3D View',
      icon: 'box',
      view: '3d',
      priority: 70,
      contexts: [ActivityType.REVIEWING, ActivityType.PLANNING, ActivityType.LEARNING],
      flowStates: [FlowStateLevel.FOCUSED, FlowStateLevel.DEEP_FOCUS],
      accessibility: { essential: false, fatigueHidden: true, stressHidden: true }
    },
    {
      id: 'insights',
      label: 'Insights',
      icon: 'brain',
      view: 'insights',
      priority: 85,
      contexts: [ActivityType.PLANNING, ActivityType.LEARNING, ActivityType.REVIEWING],
      flowStates: [FlowStateLevel.FOCUSED, FlowStateLevel.FLOW],
      accessibility: { essential: false, fatigueHidden: false, stressHidden: false }
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'settings',
      view: 'settings',
      priority: 60,
      contexts: [ActivityType.BREAK, ActivityType.PLANNING],
      flowStates: [FlowStateLevel.DISTRACTED, FlowStateLevel.FOCUSED],
      accessibility: { essential: true, fatigueHidden: false, stressHidden: false }
    }
  ], []);

  /**
   * Navigation layout configurations for different states
   */
  const navigationLayouts = useMemo(() => ({
    minimal: {
      maxItems: 3,
      showLabels: false,
      iconSize: 'small',
      spacing: 'compact',
      position: 'corner',
      animation: 'subtle'
    },
    compact: {
      maxItems: 4,
      showLabels: true,
      iconSize: 'medium',
      spacing: 'normal',
      position: 'side',
      animation: 'smooth'
    },
    standard: {
      maxItems: 6,
      showLabels: true,
      iconSize: 'medium',
      spacing: 'normal',
      position: 'top',
      animation: 'smooth'
    },
    expanded: {
      maxItems: 8,
      showLabels: true,
      iconSize: 'large',
      spacing: 'spacious',
      position: 'side',
      animation: 'expressive'
    }
  }), []);

  /**
   * Determines optimal navigation layout based on current context
   */
  const determineNavigationLayout = useCallback((context: DeveloperContext): NavigationLayout => {
    const { flowLevel, fatigueLevel, stressLevel, primaryActivity } = context;

    // Peak flow or deep focus - minimize navigation
    if (flowLevel === FlowStateLevel.PEAK_FLOW || flowLevel === FlowStateLevel.DEEP_FOCUS) {
      return 'minimal';
    }

    // High fatigue or stress - simplify navigation
    if (fatigueLevel > 70 || stressLevel > 75) {
      return 'compact';
    }

    // Break or planning activities - allow more navigation options
    if (primaryActivity === ActivityType.BREAK || primaryActivity === ActivityType.PLANNING) {
      return 'expanded';
    }

    // Default to standard layout
    return 'standard';
  }, []);

  /**
   * Filters navigation items based on current context
   */
  const filterNavigationItems = useCallback((
    items: NavigationItem[], 
    context: DeveloperContext
  ): NavigationItem[] => {
    const { flowLevel, fatigueLevel, stressLevel, primaryActivity } = context;
    
    let filteredItems = items.filter(item => {
      // Check if item is relevant for current activity
      const contextMatch = item.contexts.includes(primaryActivity);
      
      // Check if item is suitable for current flow state
      const flowMatch = item.flowStates.includes(flowLevel);
      
      // Apply accessibility filters
      if (fatigueLevel > 70 && item.accessibility.fatigueHidden) {
        return false;
      }
      
      if (stressLevel > 75 && item.accessibility.stressHidden) {
        return false;
      }

      // Essential items are always shown
      if (item.accessibility.essential) {
        return true;
      }

      // For non-essential items, require context or flow state match
      return contextMatch || flowMatch;
    });

    // Sort by priority and context relevance
    filteredItems.sort((a, b) => {
      const aContextMatch = a.contexts.includes(primaryActivity) ? 20 : 0;
      const aFlowMatch = a.flowStates.includes(flowLevel) ? 10 : 0;
      const bContextMatch = b.contexts.includes(primaryActivity) ? 20 : 0;
      const bFlowMatch = b.flowStates.includes(flowLevel) ? 10 : 0;
      
      const aScore = a.priority + aContextMatch + aFlowMatch;
      const bScore = b.priority + bContextMatch + bFlowMatch;
      
      return bScore - aScore;
    });

    // Limit items based on current layout
    const layout = navigationLayouts[determineNavigationLayout(context)];
    return filteredItems.slice(0, layout.maxItems);
  }, [navigationLayouts, determineNavigationLayout]);

  /**
   * Creates developer context from current state
   */
  const createContext = useCallback((): DeveloperContext => {
    const now = new Date();
    return {
      primaryActivity: developerState.currentActivity,
      flowLevel: developerState.flowState,
      fatigueLevel: wellnessMetrics.mentalFatigue,
      stressLevel: developerState.stressLevel,
      timeInSession: Math.floor((now.getTime() - developerState.codingSessionStart.getTime()) / (1000 * 60)),
      timeOfDay: now.toTimeString().substring(0, 5),
      dayOfWeek: now.getDay(),
      recentInteractions: [],
      codeComplexity: 50,
      collaborationContext: {
        isCollaborating: false,
        collaboratorCount: 0,
        communicationTools: [],
        sharedResources: []
      }
    };
  }, [developerState, wellnessMetrics]);

  /**
   * Adapts navigation based on current context
   */
  const adaptNavigation = useCallback(() => {
    if (!enabled || !adaptiveUIEnabled) return;

    const context = createContext();
    const newLayout = determineNavigationLayout(context);
    const newItems = filterNavigationItems(baseNavigationItems, context);

    // Record adaptation if layout changed
    if (newLayout !== navigationLayout) {
      const adaptation: NavigationAdaptation = {
        id: `nav_adapt_${Date.now()}`,
        timestamp: new Date(),
        fromLayout: navigationLayout,
        toLayout: newLayout,
        context,
        reason: getAdaptationReason(context),
        effectiveness: 0 // Will be updated based on user feedback
      };

      setAdaptationHistory(prev => [...prev.slice(-9), adaptation]);

      // Create UI adaptation event
      const uiAdaptation: UIAdaptation = {
        id: adaptation.id,
        type: AdaptationType.LAYOUT_CHANGE,
        target: {
          componentId: 'adaptive-navigation',
          componentType: 'nav'
        },
        modification: {
          properties: {
            layout: newLayout,
            items: newItems,
            config: navigationLayouts[newLayout]
          },
          cssChanges: {
            '--nav-layout': newLayout,
            '--nav-max-items': navigationLayouts[newLayout].maxItems.toString(),
            '--nav-spacing': navigationLayouts[newLayout].spacing,
            '--nav-position': navigationLayouts[newLayout].position
          }
        },
        duration: 0,
        reversible: true,
        trigger: {
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      };

      onNavigationAdaptation?.(uiAdaptation);
    }

    setNavigationLayout(newLayout);
    setVisibleItems(newItems);
  }, [
    enabled,
    adaptiveUIEnabled,
    createContext,
    determineNavigationLayout,
    filterNavigationItems,
    baseNavigationItems,
    navigationLayout,
    navigationLayouts,
    onNavigationAdaptation
  ]);

  /**
   * Gets adaptation reason for logging
   */
  const getAdaptationReason = useCallback((context: DeveloperContext): string => {
    if (context.flowLevel === FlowStateLevel.PEAK_FLOW) {
      return 'Minimized for peak flow state';
    }
    if (context.fatigueLevel > 70) {
      return 'Simplified due to high fatigue';
    }
    if (context.stressLevel > 75) {
      return 'Reduced complexity for stress management';
    }
    if (context.primaryActivity === ActivityType.BREAK) {
      return 'Expanded for break activity';
    }
    return 'Optimized for current activity';
  }, []);

  /**
   * Handles navigation item click with adaptation tracking
   */
  const handleNavigationClick = useCallback((item: NavigationItem) => {
    setCurrentView(item.view);
    
    // Track navigation usage for future adaptations
    const usageEvent = {
      itemId: item.id,
      timestamp: new Date(),
      context: createContext(),
      layout: navigationLayout
    };

    // This would typically be sent to an analytics service
    console.log('Navigation usage:', usageEvent);
  }, [setCurrentView, createContext, navigationLayout]);

  /**
   * Gets icon component for navigation item
   */
  const getIconComponent = useCallback((iconName: string) => {
    // This would typically return actual icon components
    // For now, return a simple representation
    const iconMap: Record<string, string> = {
      home: '🏠',
      heart: '❤️',
      activity: '📊',
      box: '📦',
      brain: '🧠',
      settings: '⚙️'
    };
    return iconMap[iconName] || '○';
  }, []);

  // Effect to adapt navigation when context changes
  useEffect(() => {
    const debounceTimer = setTimeout(adaptNavigation, 500);
    return () => clearTimeout(debounceTimer);
  }, [
    developerState.currentActivity,
    developerState.flowState,
    developerState.stressLevel,
    wellnessMetrics.mentalFatigue,
    adaptNavigation
  ]);

  // Initial adaptation
  useEffect(() => {
    adaptNavigation();
  }, [adaptNavigation]);

  if (!enabled || !adaptiveUIEnabled) {
    // Fall back to standard navigation
    return (
      <nav className={`navigation-standard ${className}`} data-component-id="adaptive-navigation">
        {baseNavigationItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.view)}
            className={`nav-item ${currentView === item.view ? 'active' : ''}`}
          >
            <span className="nav-icon">{getIconComponent(item.icon)}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    );
  }

  const currentConfig = navigationLayouts[navigationLayout];

  return (
    <motion.nav
      className={`adaptive-navigation navigation-${navigationLayout} ${className}`}
      data-component-id="adaptive-navigation"
      data-layout={navigationLayout}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        '--nav-max-items': currentConfig.maxItems,
        '--nav-spacing': currentConfig.spacing,
        '--nav-position': currentConfig.position,
        '--nav-icon-size': currentConfig.iconSize
      } as React.CSSProperties}
    >
      <AnimatePresence mode="popLayout">
        {visibleItems.map((item, index) => (
          <motion.button
            key={item.id}
            onClick={() => handleNavigationClick(item)}
            className={`nav-item ${currentView === item.view ? 'active' : ''}`}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              duration: currentConfig.animation === 'subtle' ? 0.2 : 
                       currentConfig.animation === 'smooth' ? 0.3 : 0.4,
              delay: index * 0.05
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.span 
              className="nav-icon"
              animate={{ rotate: currentView === item.view ? 360 : 0 }}
              transition={{ duration: 0.5 }}
            >
              {getIconComponent(item.icon)}
            </motion.span>
            
            {currentConfig.showLabels && (
              <motion.span 
                className="nav-label"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {item.label}
              </motion.span>
            )}
            
            {/* Activity indicator */}
            {item.contexts.includes(developerState.currentActivity) && (
              <motion.div
                className="activity-indicator"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.2 }}
              />
            )}
          </motion.button>
        ))}
      </AnimatePresence>

      {/* Adaptation indicator for development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="adaptation-debug">
          <div className="debug-layout">Layout: {navigationLayout}</div>
          <div className="debug-items">Items: {visibleItems.length}/{baseNavigationItems.length}</div>
          <div className="debug-context">Activity: {developerState.currentActivity}</div>
        </div>
      )}
    </motion.nav>
  );
}

export default AdaptiveNavigation;