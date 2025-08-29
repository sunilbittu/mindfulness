'use client';

import React, { useEffect, useImperativeHandle, forwardRef, useCallback, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import { useDeveloperStore } from '@/store/developerStore';
import {
  AdaptationLevel,
  UIAdaptation,
  DeveloperContext,
  PersonalizationModel,
  MLModel,
  TrainingDataPoint,
  UserFeedback,
  BehaviorPattern,
  PreferenceTrend,
  EffectivenessMetric,
  AdaptationPattern,
  PreferenceWeights,
  ContextualPreference,
  LayoutPrediction,
  LearningData
} from '@/types';

interface PersonalizationEngineProps {
  enabled: boolean;
  adaptationLevel: AdaptationLevel;
  onPersonalizationUpdate: () => void;
}

export interface PersonalizationEngineRef {
  trainPersonalizationModel: (userData: TrainingDataPoint[]) => Promise<MLModel>;
  predictOptimalAdaptations: (context: DeveloperContext) => Promise<UIAdaptation[]>;
  evaluateAdaptationEffectiveness: (adaptationId: string, outcome: UserFeedback) => void;
  optimizeAdaptationRules: () => Promise<void>;
  getPersonalizationInsights: () => PersonalizationModel;
}

const PersonalizationEngine = forwardRef<PersonalizationEngineRef, PersonalizationEngineProps>(
  ({ enabled, adaptationLevel, onPersonalizationUpdate }, ref) => {
    const { 
      developerState, 
      biometricData, 
      wellnessMetrics, 
      preferences,
      getAdaptationState,
      recordAdaptationEvent
    } = useDeveloperStore();

    const [personalizationModel, setPersonalizationModel] = useState<PersonalizationModel | null>(null);
    const [mlModel, setMlModel] = useState<tf.Sequential | null>(null);
    const [trainingData, setTrainingData] = useState<TrainingDataPoint[]>([]);
    const [behaviorPatterns, setBehaviorPatterns] = useState<BehaviorPattern[]>([]);
    const [preferenceTrends, setPreferenceTrends] = useState<PreferenceTrend[]>([]);

    /**
     * Default preference weights
     */
    const defaultPreferenceWeights: PreferenceWeights = {
      layout: 0.25,
      visual: 0.20,
      interaction: 0.15,
      accessibility: 0.15,
      productivity: 0.15,
      wellness: 0.10
    };

    /**
     * Initializes the machine learning model
     */
    const initializeMLModel = useCallback(async (): Promise<tf.Sequential> => {
      const model = tf.sequential({
        layers: [
          tf.layers.dense({
            inputShape: [12], // Context features: activity, flow, fatigue, stress, time, etc.
            units: 64,
            activation: 'relu'
          }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({
            units: 32,
            activation: 'relu'
          }),
          tf.layers.dropout({ rate: 0.1 }),
          tf.layers.dense({
            units: 16,
            activation: 'relu'
          }),
          tf.layers.dense({
            units: 8, // Output: adaptation preference scores
            activation: 'sigmoid'
          })
        ]
      });

      model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'meanSquaredError',
        metrics: ['mae']
      });

      return model;
    }, []);

    /**
     * Converts developer context to ML input tensor
     */
    const contextToTensor = useCallback((context: DeveloperContext): tf.Tensor2D => {
      const features = [
        // Activity type (one-hot encoded)
        context.primaryActivity === 'coding' ? 1 : 0,
        context.primaryActivity === 'debugging' ? 1 : 0,
        context.primaryActivity === 'reviewing' ? 1 : 0,
        context.primaryActivity === 'planning' ? 1 : 0,
        context.primaryActivity === 'learning' ? 1 : 0,
        // Normalized metrics
        context.fatigueLevel / 100,
        context.stressLevel / 100,
        // Flow state (normalized)
        Object.values(['distracted', 'focused', 'deep_focus', 'flow', 'peak_flow']).indexOf(context.flowLevel) / 4,
        // Time factors
        context.timeInSession / 480, // Normalize to 8-hour session
        parseInt(context.timeOfDay.split(':')[0]) / 24, // Hour of day
        context.dayOfWeek / 6, // Day of week
        (context.codeComplexity || 50) / 100 // Code complexity
      ];

      return tf.tensor2d([features]);
    }, []);

    /**
     * Extracts behavior patterns from usage data
     */
    const extractBehaviorPatterns = useCallback((): BehaviorPattern[] => {
      const adaptationState = getAdaptationState();
      const patterns: BehaviorPattern[] = [];

      // Analyze adaptation history for patterns
      const adaptationsByContext = new Map<string, number>();
      const successByContext = new Map<string, number>();

      adaptationState.adaptationHistory.forEach(event => {
        const contextKey = `${event.trigger.flowStateCondition?.targetFlowState || 'any'}_${event.trigger.activityCondition?.currentActivity || 'any'}`;
        
        adaptationsByContext.set(contextKey, (adaptationsByContext.get(contextKey) || 0) + 1);
        
        if (event.success) {
          successByContext.set(contextKey, (successByContext.get(contextKey) || 0) + 1);
        }
      });

      // Convert to patterns
      adaptationsByContext.forEach((count, contextKey) => {
        const successCount = successByContext.get(contextKey) || 0;
        const successRate = successCount / count;

        if (count >= 3) { // Minimum pattern threshold
          patterns.push({
            pattern: `context_${contextKey}`,
            frequency: count,
            context: {
              primaryActivity: contextKey.split('_')[1] as any,
              flowLevel: contextKey.split('_')[0] as any,
              fatigueLevel: 0,
              stressLevel: 0,
              timeInSession: 0,
              timeOfDay: '00:00',
              dayOfWeek: 0,
              recentInteractions: []
            },
            outcomes: [`success_rate_${Math.round(successRate * 100)}`],
            confidence: Math.min(count / 10, 1) // Max confidence at 10+ occurrences
          });
        }
      });

      setBehaviorPatterns(patterns);
      return patterns;
    }, [getAdaptationState]);

    /**
     * Analyzes preference trends over time
     */
    const analyzePreferenceTrends = useCallback((): PreferenceTrend[] => {
      const adaptationState = getAdaptationState();
      const trends: PreferenceTrend[] = [];

      // Group adaptations by type and analyze temporal patterns
      const adaptationsByType = new Map<string, { timestamp: Date; success: boolean; feedback?: UserFeedback }[]>();

      adaptationState.adaptationHistory.forEach(event => {
        const key = event.adaptationId.split('_')[0]; // Extract adaptation type
        if (!adaptationsByType.has(key)) {
          adaptationsByType.set(key, []);
        }
        adaptationsByType.get(key)!.push({
          timestamp: event.timestamp,
          success: event.success,
          feedback: event.userFeedback
        });
      });

      // Analyze trends
      adaptationsByType.forEach((events, adaptationType) => {
        if (events.length < 5) return; // Need minimum data points

        const recentEvents = events.slice(-10); // Last 10 events
        const olderEvents = events.slice(0, -10);

        const recentSuccessRate = recentEvents.filter(e => e.success).length / recentEvents.length;
        const olderSuccessRate = olderEvents.length > 0 ? 
          olderEvents.filter(e => e.success).length / olderEvents.length : 0;

        let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
        const difference = recentSuccessRate - olderSuccessRate;

        if (difference > 0.1) trend = 'increasing';
        else if (difference < -0.1) trend = 'decreasing';

        trends.push({
          preference: adaptationType,
          trend,
          confidence: Math.min(events.length / 20, 1),
          timeframe: '30_days'
        });
      });

      setPreferenceTrends(trends);
      return trends;
    }, [getAdaptationState]);

    /**
     * Trains the personalization model with user data
     */
    const trainPersonalizationModel = useCallback(async (userData: TrainingDataPoint[]): Promise<MLModel> => {
      if (!enabled || userData.length < 10) {
        throw new Error('Insufficient training data');
      }

      try {
        // Initialize or get existing model
        let model = mlModel;
        if (!model) {
          model = await initializeMLModel();
          setMlModel(model);
        }

        // Prepare training data
        const inputs: number[][] = [];
        const outputs: number[][] = [];

        userData.forEach(dataPoint => {
          const inputTensor = contextToTensor(dataPoint.input);
          const inputData = inputTensor.dataSync() as Float32Array;
          inputs.push(Array.from(inputData));
          inputTensor.dispose();

          // Convert adaptations to preference scores
          const adaptationTypes = ['layout', 'visual', 'interaction', 'accessibility', 'productivity', 'wellness', 'content', 'navigation'];
          const preferenceScores = new Array(8).fill(0);

          dataPoint.output.forEach(adaptation => {
            const typeIndex = adaptationTypes.findIndex(type => 
              adaptation.type.toLowerCase().includes(type)
            );
            if (typeIndex !== -1) {
              // Score based on effectiveness and user feedback
              const baseScore = dataPoint.effectiveness || 0.5;
              const feedbackBonus = dataPoint.feedback?.helpful ? 0.2 : 0;
              preferenceScores[typeIndex] = Math.min(baseScore + feedbackBonus, 1);
            }
          });

          outputs.push(preferenceScores);
        });

        // Convert to tensors
        const xs = tf.tensor2d(inputs);
        const ys = tf.tensor2d(outputs);

        // Train the model
        const history = await model.fit(xs, ys, {
          epochs: 50,
          batchSize: 16,
          validationSplit: 0.2,
          verbose: 0,
          callbacks: {
            onEpochEnd: (epoch, logs) => {
              if (epoch % 10 === 0) {
                console.log(`Training epoch ${epoch}: loss = ${logs?.loss?.toFixed(4)}`);
              }
            }
          }
        });

        // Clean up tensors
        xs.dispose();
        ys.dispose();

        // Update training data
        setTrainingData(prev => [...prev, ...userData].slice(-1000)); // Keep last 1000 points

        // Create ML model metadata
        const mlModelData: MLModel = {
          id: `personalization_${Date.now()}`,
          version: '1.0.0',
          type: 'preference_learner',
          parameters: {
            epochs: 50,
            batchSize: 16,
            learningRate: 0.001,
            architecture: 'sequential'
          },
          accuracy: 1 - (history.history.loss?.[history.history.loss.length - 1] || 1),
          lastTrained: new Date(),
          trainingData: userData
        };

        // Update personalization model
        const newPersonalizationModel: PersonalizationModel = {
          preferenceWeights: calculatePreferenceWeights(userData),
          adaptationPatterns: extractAdaptationPatterns(userData),
          effectivenessScores: calculateEffectivenessScores(userData),
          contextualPreferences: extractContextualPreferences(userData),
          lastUpdated: new Date(),
          version: '1.0.0'
        };

        setPersonalizationModel(newPersonalizationModel);
        onPersonalizationUpdate();

        return mlModelData;
      } catch (error) {
        console.error('Failed to train personalization model:', error);
        throw error;
      }
    }, [enabled, mlModel, initializeMLModel, contextToTensor, onPersonalizationUpdate]);

    /**
     * Predicts optimal adaptations for a given context
     */
    const predictOptimalAdaptations = useCallback(async (context: DeveloperContext): Promise<UIAdaptation[]> => {
      if (!enabled || !mlModel || !personalizationModel) {
        return [];
      }

      try {
        // Convert context to tensor
        const inputTensor = contextToTensor(context);
        
        // Make prediction
        const prediction = mlModel.predict(inputTensor) as tf.Tensor2D;
        const scores = prediction.dataSync() as Float32Array;
        
        // Clean up tensors
        inputTensor.dispose();
        prediction.dispose();

        // Convert scores to adaptations
        const adaptationTypes = ['layout', 'visual', 'interaction', 'accessibility', 'productivity', 'wellness', 'content', 'navigation'];
        const predictedAdaptations: UIAdaptation[] = [];

        scores.forEach((score, index) => {
          if (score > 0.6) { // Threshold for recommendation
            const adaptationType = adaptationTypes[index];
            
            // Find relevant adaptation patterns
            const relevantPatterns = personalizationModel.adaptationPatterns.filter(pattern => 
              pattern.context.primaryActivity === context.primaryActivity &&
              pattern.preferredAdaptations.some(pref => pref.includes(adaptationType))
            );

            if (relevantPatterns.length > 0) {
              const pattern = relevantPatterns[0];
              
              // Generate adaptation based on pattern
              predictedAdaptations.push({
                id: `ml_predicted_${adaptationType}_${Date.now()}`,
                type: adaptationType as any,
                target: {
                  componentId: `${adaptationType}-target`,
                  componentType: 'component'
                },
                modification: {
                  properties: {
                    mlPredicted: true,
                    confidence: score,
                    pattern: pattern.pattern || 'learned'
                  }
                },
                duration: 300000, // 5 minutes
                reversible: true,
                trigger: {
                  activityCondition: {
                    currentActivity: context.primaryActivity
                  },
                  combinationOperator: 'AND'
                },
                timestamp: new Date(),
                effectiveness: pattern.effectiveness
              });
            }
          }
        });

        return predictedAdaptations.slice(0, 3); // Limit to top 3 predictions
      } catch (error) {
        console.error('Failed to predict adaptations:', error);
        return [];
      }
    }, [enabled, mlModel, personalizationModel, contextToTensor]);

    /**
     * Evaluates adaptation effectiveness based on user feedback
     */
    const evaluateAdaptationEffectiveness = useCallback((adaptationId: string, outcome: UserFeedback) => {
      if (!enabled) return;

      // Update effectiveness scores
      if (personalizationModel) {
        const updatedScores = { ...personalizationModel.effectivenessScores };
        
        if (!updatedScores[adaptationId]) {
          updatedScores[adaptationId] = {
            successRate: 0,
            userSatisfaction: 0,
            usageFrequency: 0,
            contextualEffectiveness: {}
          };
        }

        // Update metrics based on feedback
        const current = updatedScores[adaptationId];
        current.userSatisfaction = (current.userSatisfaction + outcome.rating / 5) / 2;
        current.successRate = outcome.helpful ? 
          (current.successRate + 1) / 2 : 
          current.successRate * 0.9;

        setPersonalizationModel(prev => prev ? {
          ...prev,
          effectivenessScores: updatedScores,
          lastUpdated: new Date()
        } : null);
      }

      // Record training data point
      const newDataPoint: TrainingDataPoint = {
        input: {
          primaryActivity: developerState.currentActivity,
          flowLevel: developerState.flowState,
          fatigueLevel: wellnessMetrics.mentalFatigue,
          stressLevel: developerState.stressLevel,
          timeInSession: 0,
          timeOfDay: new Date().toTimeString().substring(0, 5),
          dayOfWeek: new Date().getDay(),
          recentInteractions: []
        },
        output: [{
          id: adaptationId,
          type: 'LAYOUT_CHANGE' as any,
          target: { componentId: '', componentType: '' },
          modification: {},
          duration: 0,
          reversible: true,
          trigger: { combinationOperator: 'AND' },
          timestamp: new Date()
        }],
        feedback: outcome,
        effectiveness: outcome.rating / 5,
        timestamp: new Date()
      };

      setTrainingData(prev => [...prev, newDataPoint].slice(-1000));
    }, [enabled, personalizationModel, developerState, wellnessMetrics]);

    /**
     * Optimizes adaptation rules based on learned patterns
     */
    const optimizeAdaptationRules = useCallback(async (): Promise<void> => {
      if (!enabled || !personalizationModel) return;

      try {
        // Extract behavior patterns
        const patterns = extractBehaviorPatterns();
        const trends = analyzePreferenceTrends();

        // Update preference weights based on patterns
        const updatedWeights = { ...defaultPreferenceWeights };
        
        patterns.forEach(pattern => {
          if (pattern.confidence > 0.7) {
            // Increase weight for successful patterns
            const successRate = parseFloat(pattern.outcomes[0]?.split('_')[2] || '50') / 100;
            if (successRate > 0.8) {
              Object.keys(updatedWeights).forEach(key => {
                if (pattern.pattern.includes(key)) {
                  updatedWeights[key as keyof PreferenceWeights] *= 1.1;
                }
              });
            }
          }
        });

        // Normalize weights
        const totalWeight = Object.values(updatedWeights).reduce((sum, weight) => sum + weight, 0);
        Object.keys(updatedWeights).forEach(key => {
          updatedWeights[key as keyof PreferenceWeights] /= totalWeight;
        });

        // Update personalization model
        setPersonalizationModel(prev => prev ? {
          ...prev,
          preferenceWeights: updatedWeights,
          adaptationPatterns: patterns.map(p => ({
            context: p.context,
            preferredAdaptations: p.outcomes,
            rejectedAdaptations: [],
            frequency: p.frequency,
            effectiveness: p.confidence
          })),
          lastUpdated: new Date()
        } : null);

        onPersonalizationUpdate();
      } catch (error) {
        console.error('Failed to optimize adaptation rules:', error);
      }
    }, [enabled, personalizationModel, extractBehaviorPatterns, analyzePreferenceTrends, onPersonalizationUpdate]);

    /**
     * Gets current personalization insights
     */
    const getPersonalizationInsights = useCallback((): PersonalizationModel => {
      return personalizationModel || {
        preferenceWeights: defaultPreferenceWeights,
        adaptationPatterns: [],
        effectivenessScores: {},
        contextualPreferences: [],
        lastUpdated: new Date(),
        version: '1.0.0'
      };
    }, [personalizationModel]);

    // Helper functions for model training
    const calculatePreferenceWeights = (data: TrainingDataPoint[]): PreferenceWeights => {
      const weights = { ...defaultPreferenceWeights };
      // Implementation would analyze data to calculate actual weights
      return weights;
    };

    const extractAdaptationPatterns = (data: TrainingDataPoint[]): AdaptationPattern[] => {
      // Implementation would extract patterns from training data
      return [];
    };

    const calculateEffectivenessScores = (data: TrainingDataPoint[]) => {
      // Implementation would calculate effectiveness scores
      return {};
    };

    const extractContextualPreferences = (data: TrainingDataPoint[]): ContextualPreference[] => {
      // Implementation would extract contextual preferences
      return [];
    };

    // Expose methods through ref
    useImperativeHandle(ref, () => ({
      trainPersonalizationModel,
      predictOptimalAdaptations,
      evaluateAdaptationEffectiveness,
      optimizeAdaptationRules,
      getPersonalizationInsights
    }), [
      trainPersonalizationModel,
      predictOptimalAdaptations,
      evaluateAdaptationEffectiveness,
      optimizeAdaptationRules,
      getPersonalizationInsights
    ]);

    // Initialize ML model on component mount
    useEffect(() => {
      if (enabled && !mlModel) {
        initializeMLModel().then(setMlModel).catch(console.error);
      }
    }, [enabled, mlModel, initializeMLModel]);

    // Periodic optimization of adaptation rules
    useEffect(() => {
      if (!enabled) return;

      const interval = setInterval(() => {
        optimizeAdaptationRules();
      }, 24 * 60 * 60 * 1000); // Daily optimization

      return () => clearInterval(interval);
    }, [enabled, optimizeAdaptationRules]);

    return null; // This component only manages logic, no UI rendering
  }
);

PersonalizationEngine.displayName = 'PersonalizationEngine';

export { PersonalizationEngine };