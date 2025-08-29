'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeveloperStore } from '@/store/developerStore';
import { AdaptiveUIOrchestrator } from '@/components/adaptive/AdaptiveUIOrchestrator';
import { AdaptiveNavigation } from '@/components/adaptive/AdaptiveNavigation';
import { AccessibilityAdapter } from '@/components/adaptive/AccessibilityAdapter';
import {
  FlowStateLevel,
  ActivityType,
  AdaptationLevel,
  UIAdaptation,
  AccessibilityLevel,
  NavigationLayout,
  DemoScenario,
  DemoState
} from '@/types';

interface AdaptiveUIDemoProps {
  onScenarioChange?: (scenario: DemoScenario) => void;
  onAdaptationApplied?: (adaptation: UIAdaptation) => void;
}

export function AdaptiveUIDemo({
  onScenarioChange,
  onAdaptationApplied
}: AdaptiveUIDemoProps) {
  const {
    developerState,
    wellnessMetrics,
    updateDeveloperState,
    updateWellnessMetrics,
    adaptiveUIEnabled,
    enableAdaptiveUI
  } = useDeveloperStore();

  const [currentScenario, setCurrentScenario] = useState<DemoScenario>('normal');
  const [demoState, setDemoState] = useState<DemoState>('stopped');
  const [adaptationLog, setAdaptationLog] = useState<UIAdaptation[]>([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentStep, setCurrentStep] = useState(0);

  /**
   * Demo scenarios with different developer states
   */
  const demoScenarios: Record<DemoScenario, {
    name: string;
    description: string;
    steps: Array<{
      name: string;
      duration: number;
      state: Partial<typeof developerState>;
      wellness: Partial<typeof wellnessMetrics>;
      expectedAdaptations: string[];
    }>;
  }> = {
    normal: {
      name: 'Normal Working Session',
      description: 'Standard coding session with moderate focus and low stress',
      steps: [
        {
          name: 'Session Start',
          duration: 5000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 20,
            energyLevel: 80,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 15,
            eyeStrainLevel: 10
          },
          expectedAdaptations: ['Standard layout', 'Normal navigation']
        }
      ]
    },

    peakFlow: {
      name: 'Peak Flow State',
      description: 'Developer enters deep focus with minimal distractions',
      steps: [
        {
          name: 'Building Focus',
          duration: 3000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 15,
            energyLevel: 85,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 10,
            eyeStrainLevel: 5
          },
          expectedAdaptations: ['Standard layout']
        },
        {
          name: 'Deep Focus',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.DEEP_FOCUS,
            stressLevel: 10,
            energyLevel: 90,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 5,
            eyeStrainLevel: 8
          },
          expectedAdaptations: ['Focus layout', 'Reduced distractions']
        },
        {
          name: 'Peak Flow',
          duration: 6000,
          state: {
            flowState: FlowStateLevel.PEAK_FLOW,
            stressLevel: 5,
            energyLevel: 95,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 0,
            eyeStrainLevel: 10
          },
          expectedAdaptations: ['Minimal layout', 'Hidden navigation', 'Immersive mode']
        }
      ]
    },

    highStress: {
      name: 'High Stress Situation',
      description: 'Debugging session with mounting pressure and stress',
      steps: [
        {
          name: 'Problem Discovery',
          duration: 3000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 40,
            energyLevel: 70,
            currentActivity: ActivityType.DEBUGGING
          },
          wellness: {
            mentalFatigue: 30,
            eyeStrainLevel: 25
          },
          expectedAdaptations: ['Debug layout', 'Tool prioritization']
        },
        {
          name: 'Mounting Pressure',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.DISTRACTED,
            stressLevel: 70,
            energyLevel: 50,
            currentActivity: ActivityType.DEBUGGING
          },
          wellness: {
            mentalFatigue: 50,
            eyeStrainLevel: 40
          },
          expectedAdaptations: ['Stress reduction colors', 'Simplified interface']
        },
        {
          name: 'High Stress',
          duration: 5000,
          state: {
            flowState: FlowStateLevel.DISTRACTED,
            stressLevel: 85,
            energyLevel: 30,
            currentActivity: ActivityType.DEBUGGING
          },
          wellness: {
            mentalFatigue: 70,
            eyeStrainLevel: 60
          },
          expectedAdaptations: ['Calming colors', 'Breathing guide', 'Minimal distractions']
        }
      ]
    },

    fatigue: {
      name: 'Increasing Fatigue',
      description: 'Long session leading to eye strain and mental fatigue',
      steps: [
        {
          name: 'Fresh Start',
          duration: 2000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 20,
            energyLevel: 85,
            currentActivity: ActivityType.REVIEWING
          },
          wellness: {
            mentalFatigue: 10,
            eyeStrainLevel: 5
          },
          expectedAdaptations: ['Review layout']
        },
        {
          name: 'Mild Fatigue',
          duration: 3000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 30,
            energyLevel: 70,
            currentActivity: ActivityType.REVIEWING
          },
          wellness: {
            mentalFatigue: 40,
            eyeStrainLevel: 30
          },
          expectedAdaptations: ['Slight font increase', 'Better contrast']
        },
        {
          name: 'Moderate Fatigue',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.DISTRACTED,
            stressLevel: 40,
            energyLevel: 50,
            currentActivity: ActivityType.REVIEWING
          },
          wellness: {
            mentalFatigue: 70,
            eyeStrainLevel: 55
          },
          expectedAdaptations: ['Larger fonts', 'Increased spacing', 'Break suggestion']
        },
        {
          name: 'High Fatigue',
          duration: 5000,
          state: {
            flowState: FlowStateLevel.DISTRACTED,
            stressLevel: 50,
            energyLevel: 30,
            currentActivity: ActivityType.BREAK
          },
          wellness: {
            mentalFatigue: 85,
            eyeStrainLevel: 75
          },
          expectedAdaptations: ['High contrast', 'Large text', 'Wellness focus', 'Eye rest mode']
        }
      ]
    },

    contextualActivity: {
      name: 'Activity Context Changes',
      description: 'Switching between different development activities',
      steps: [
        {
          name: 'Coding',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 25,
            energyLevel: 80,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 20,
            eyeStrainLevel: 15
          },
          expectedAdaptations: ['Code-focused layout', 'Development tools priority']
        },
        {
          name: 'Debugging',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.DEEP_FOCUS,
            stressLevel: 35,
            energyLevel: 75,
            currentActivity: ActivityType.DEBUGGING
          },
          wellness: {
            mentalFatigue: 30,
            eyeStrainLevel: 25
          },
          expectedAdaptations: ['Debug tools priority', 'Analysis layout']
        },
        {
          name: 'Code Review',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 20,
            energyLevel: 70,
            currentActivity: ActivityType.REVIEWING
          },
          wellness: {
            mentalFatigue: 35,
            eyeStrainLevel: 30
          },
          expectedAdaptations: ['Review layout', 'Comparison tools']
        },
        {
          name: 'Planning',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 15,
            energyLevel: 75,
            currentActivity: ActivityType.PLANNING
          },
          wellness: {
            mentalFatigue: 25,
            eyeStrainLevel: 20
          },
          expectedAdaptations: ['Planning layout', 'Overview tools']
        },
        {
          name: 'Learning',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 30,
            energyLevel: 65,
            currentActivity: ActivityType.LEARNING
          },
          wellness: {
            mentalFatigue: 40,
            eyeStrainLevel: 35
          },
          expectedAdaptations: ['Learning layout', 'Educational tools']
        }
      ]
    },

    accessibilityNeeds: {
      name: 'Accessibility Adaptations',
      description: 'Demonstrating accessibility features for different needs',
      steps: [
        {
          name: 'Standard View',
          duration: 3000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 20,
            energyLevel: 80,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 15,
            eyeStrainLevel: 10
          },
          expectedAdaptations: ['Standard accessibility']
        },
        {
          name: 'Mild Accessibility Needs',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.FOCUSED,
            stressLevel: 45,
            energyLevel: 70,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 45,
            eyeStrainLevel: 35
          },
          expectedAdaptations: ['Slightly larger text', 'Better focus indicators']
        },
        {
          name: 'Moderate Accessibility Needs',
          duration: 4000,
          state: {
            flowState: FlowStateLevel.DISTRACTED,
            stressLevel: 65,
            energyLevel: 50,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 70,
            eyeStrainLevel: 60
          },
          expectedAdaptations: ['Larger text', 'Higher contrast', 'Simplified navigation']
        },
        {
          name: 'High Accessibility Needs',
          duration: 5000,
          state: {
            flowState: FlowStateLevel.DISTRACTED,
            stressLevel: 85,
            energyLevel: 30,
            currentActivity: ActivityType.CODING
          },
          wellness: {
            mentalFatigue: 90,
            eyeStrainLevel: 85
          },
          expectedAdaptations: ['Very large text', 'High contrast', 'Cognitive support', 'Motion reduction']
        }
      ]
    }
  };

  /**
   * Runs a demo scenario
   */
  const runScenario = useCallback(async (scenarioKey: DemoScenario) => {
    const scenario = demoScenarios[scenarioKey];
    if (!scenario) return;

    setCurrentScenario(scenarioKey);
    setDemoState('running');
    setCurrentStep(0);
    setAdaptationLog([]);
    onScenarioChange?.(scenarioKey);

    // Enable adaptive UI for demo
    if (!adaptiveUIEnabled) {
      enableAdaptiveUI(true);
    }

    for (let i = 0; i < scenario.steps.length; i++) {
      const step = scenario.steps[i];
      setCurrentStep(i);

      // Update developer state
      updateDeveloperState(step.state);
      updateWellnessMetrics(step.wellness);

      // Wait for step duration
      await new Promise(resolve => 
        setTimeout(resolve, step.duration / playbackSpeed)
      );

      if (demoState === 'stopped') break;
    }

    setDemoState('completed');
    setCurrentStep(scenario.steps.length);
  }, [
    demoScenarios,
    updateDeveloperState,
    updateWellnessMetrics,
    adaptiveUIEnabled,
    enableAdaptiveUI,
    playbackSpeed,
    demoState,
    onScenarioChange
  ]);

  /**
   * Stops the current demo
   */
  const stopDemo = useCallback(() => {
    setDemoState('stopped');
    setCurrentStep(0);
  }, []);

  /**
   * Handles adaptation events for logging
   */
  const handleAdaptationApplied = useCallback((adaptation: UIAdaptation) => {
    setAdaptationLog(prev => [...prev.slice(-9), adaptation]);
    onAdaptationApplied?.(adaptation);
  }, [onAdaptationApplied]);

  /**
   * Auto-play functionality
   */
  useEffect(() => {
    if (!autoPlay || demoState !== 'stopped') return;

    const scenarios = Object.keys(demoScenarios) as DemoScenario[];
    let currentIndex = scenarios.indexOf(currentScenario);
    
    const playNext = async () => {
      currentIndex = (currentIndex + 1) % scenarios.length;
      await runScenario(scenarios[currentIndex]);
      
      if (autoPlay && demoState === 'completed') {
        setTimeout(playNext, 2000); // 2 second pause between scenarios
      }
    };

    const timeout = setTimeout(playNext, 1000);
    return () => clearTimeout(timeout);
  }, [autoPlay, demoState, currentScenario, runScenario, demoScenarios]);

  /**
   * Gets current scenario step info
   */
  const getCurrentStepInfo = () => {
    const scenario = demoScenarios[currentScenario];
    if (!scenario) return null;
    
    const step = scenario.steps[currentStep];
    return step || null;
  };

  const currentStepInfo = getCurrentStepInfo();

  return (
    <div className="adaptive-ui-demo" data-component-id="adaptive-ui-demo">
      {/* Demo Controls */}
      <div className="demo-controls">
        <div className="demo-header">
          <h2>Adaptive UI Demo</h2>
          <p>Experience how the UI adapts to different developer states and contexts</p>
        </div>

        <div className="demo-scenarios">
          <h3>Demo Scenarios</h3>
          <div className="scenario-grid">
            {Object.entries(demoScenarios).map(([key, scenario]) => (
              <motion.button
                key={key}
                className={`scenario-card ${currentScenario === key ? 'active' : ''}`}
                onClick={() => runScenario(key as DemoScenario)}
                disabled={demoState === 'running'}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <h4>{scenario.name}</h4>
                <p>{scenario.description}</p>
                <div className="step-count">{scenario.steps.length} steps</div>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="demo-controls-panel">
          <div className="control-group">
            <label>
              <input
                type="checkbox"
                checked={autoPlay}
                onChange={(e) => setAutoPlay(e.target.checked)}
              />
              Auto-play all scenarios
            </label>
          </div>

          <div className="control-group">
            <label>
              Playback Speed: {playbackSpeed}x
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="control-buttons">
            <button
              onClick={stopDemo}
              disabled={demoState === 'stopped'}
              className="stop-button"
            >
              Stop Demo
            </button>
            
            <button
              onClick={() => runScenario(currentScenario)}
              disabled={demoState === 'running'}
              className="replay-button"
            >
              Replay Current
            </button>
          </div>
        </div>
      </div>

      {/* Demo Status */}
      <div className="demo-status">
        <div className="status-header">
          <h3>Current Status</h3>
          <span className={`status-indicator ${demoState}`}>
            {demoState.charAt(0).toUpperCase() + demoState.slice(1)}
          </span>
        </div>

        {currentStepInfo && (
          <div className="current-step">
            <h4>Step {currentStep + 1}: {currentStepInfo.name}</h4>
            <div className="step-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${((currentStep + 1) / demoScenarios[currentScenario].steps.length) * 100}%` 
                  }}
                />
              </div>
              <span>{currentStep + 1} / {demoScenarios[currentScenario].steps.length}</span>
            </div>
            
            <div className="expected-adaptations">
              <strong>Expected Adaptations:</strong>
              <ul>
                {currentStepInfo.expectedAdaptations.map((adaptation, index) => (
                  <li key={index}>{adaptation}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Current State Display */}
        <div className="current-state">
          <div className="state-grid">
            <div className="state-item">
              <label>Flow State</label>
              <span className={`flow-state ${developerState.flowState}`}>
                {developerState.flowState.replace('_', ' ')}
              </span>
            </div>
            <div className="state-item">
              <label>Activity</label>
              <span className="activity">{developerState.currentActivity}</span>
            </div>
            <div className="state-item">
              <label>Stress Level</label>
              <span className="stress">{developerState.stressLevel}%</span>
            </div>
            <div className="state-item">
              <label>Mental Fatigue</label>
              <span className="fatigue">{wellnessMetrics.mentalFatigue}%</span>
            </div>
            <div className="state-item">
              <label>Eye Strain</label>
              <span className="eye-strain">{wellnessMetrics.eyeStrainLevel}%</span>
            </div>
            <div className="state-item">
              <label>Energy Level</label>
              <span className="energy">{developerState.energyLevel}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Adaptation Log */}
      <div className="adaptation-log">
        <h3>Adaptation Log</h3>
        <div className="log-container">
          <AnimatePresence>
            {adaptationLog.map((adaptation, index) => (
              <motion.div
                key={adaptation.id}
                className="log-entry"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="log-header">
                  <span className="log-time">
                    {adaptation.timestamp.toLocaleTimeString()}
                  </span>
                  <span className={`log-type ${adaptation.type}`}>
                    {adaptation.type.replace('_', ' ')}
                  </span>
                </div>
                <div className="log-details">
                  <div>Target: {adaptation.target.componentId}</div>
                  {adaptation.modification.properties && (
                    <div>Properties: {Object.keys(adaptation.modification.properties).join(', ')}</div>
                  )}
                  {adaptation.modification.cssChanges && (
                    <div>CSS Changes: {Object.keys(adaptation.modification.cssChanges).length} properties</div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {adaptationLog.length === 0 && (
            <div className="log-empty">
              No adaptations logged yet. Start a demo scenario to see adaptations in action.
            </div>
          )}
        </div>
      </div>

      {/* Adaptive UI Components (for demonstration) */}
      <div className="demo-ui-area">
        <AdaptiveUIOrchestrator
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAdaptationApplied={handleAdaptationApplied}
          debug={true}
        />
        
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onNavigationAdaptation={handleAdaptationApplied}
        />
        
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAccessibilityAdaptation={handleAdaptationApplied}
          autoAdjust={true}
        />

        {/* Sample content that adapts */}
        <div className="demo-content" data-component-id="main-content">
          <h1>Adaptive UI Demonstration</h1>
          <p>This content will adapt based on the current demo scenario.</p>
          
          <div className="demo-components">
            <div className="component-card" data-component-id="code-visualization">
              <h3>Code Visualization</h3>
              <p>3D representation of code structure</p>
            </div>
            
            <div className="component-card" data-component-id="ai-insights">
              <h3>AI Insights</h3>
              <p>Intelligent code analysis and suggestions</p>
            </div>
            
            <div className="component-card" data-component-id="wellness-dashboard">
              <h3>Wellness Dashboard</h3>
              <p>Health and productivity metrics</p>
            </div>
            
            <div className="component-card" data-component-id="quick-actions">
              <h3>Quick Actions</h3>
              <p>Context-aware development tools</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdaptiveUIDemo;