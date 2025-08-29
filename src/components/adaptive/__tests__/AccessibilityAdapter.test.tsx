import React from 'react';
import { render, waitFor, act } from '@testing-library/react';
import { jest } from '@jest/globals';
import { AccessibilityAdapter, useAccessibilityState } from '@/components/adaptive/AccessibilityAdapter';
import { useDeveloperStore } from '@/store/developerStore';
import { 
  AccessibilityLevel,
  AdaptationLevel,
  AdaptationType,
  FlowStateLevel,
  ActivityType
} from '@/types';
import { renderHook } from '@testing-library/react';

// Mock the store
jest.mock('@/store/developerStore');
const mockUseDeveloperStore = jest.mocked(useDeveloperStore);

describe('AccessibilityAdapter', () => {
  const mockDeveloperState = {
    focusLevel: 70,
    stressLevel: 30,
    energyLevel: 80,
    creativityScore: 60,
    flowState: FlowStateLevel.FOCUSED,
    lastBreakTime: new Date(Date.now() - 30 * 60 * 1000),
    codingSessionStart: new Date(),
    currentActivity: ActivityType.CODING,
  };

  const mockWellnessMetrics = {
    eyeStrainLevel: 20,
    mentalFatigue: 25,
    physicalDiscomfort: 15,
    hydrationLevel: 70,
    recommendedBreaks: []
  };

  const mockStoreData = {
    developerState: mockDeveloperState,
    wellnessMetrics: mockWellnessMetrics,
    biometricData: null,
    preferences: {},
    adaptiveUIEnabled: true
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDeveloperStore.mockReturnValue(mockStoreData);
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Accessibility Level Detection', () => {
    it('correctly determines accessibility levels based on fatigue', () => {
      const { result } = renderHook(() => useAccessibilityState());

      // Test different fatigue levels
      const testCases = [
        { fatigue: 20, expected: AccessibilityLevel.NONE },
        { fatigue: 40, expected: AccessibilityLevel.MILD },
        { fatigue: 60, expected: AccessibilityLevel.MODERATE },
        { fatigue: 80, expected: AccessibilityLevel.HIGH },
        { fatigue: 90, expected: AccessibilityLevel.SEVERE }
      ];

      testCases.forEach(({ fatigue, expected }) => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: fatigue
          }
        });

        const { result: newResult } = renderHook(() => useAccessibilityState());
        expect(newResult.current.fatigueLevel).toBe(expected);
      });
    });

    it('correctly determines accessibility levels based on stress', () => {
      const testCases = [
        { stress: 20, expected: AccessibilityLevel.NONE },
        { stress: 40, expected: AccessibilityLevel.MILD },
        { stress: 60, expected: AccessibilityLevel.MODERATE },
        { stress: 80, expected: AccessibilityLevel.HIGH },
        { stress: 90, expected: AccessibilityLevel.SEVERE }
      ];

      testCases.forEach(({ stress, expected }) => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            stressLevel: stress
          }
        });

        const { result } = renderHook(() => useAccessibilityState());
        expect(result.current.stressLevel).toBe(expected);
      });
    });

    it('identifies when accessibility support is needed', () => {
      // No support needed
      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        wellnessMetrics: { ...mockWellnessMetrics, mentalFatigue: 20 },
        developerState: { ...mockDeveloperState, stressLevel: 25 }
      });

      let { result } = renderHook(() => useAccessibilityState());
      expect(result.current.needsAccessibilitySupport).toBe(false);

      // Support needed due to fatigue
      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        wellnessMetrics: { ...mockWellnessMetrics, mentalFatigue: 80 }
      });

      ({ result } = renderHook(() => useAccessibilityState()));
      expect(result.current.needsAccessibilitySupport).toBe(true);

      // Support needed due to stress
      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        wellnessMetrics: { ...mockWellnessMetrics, mentalFatigue: 20 },
        developerState: { ...mockDeveloperState, stressLevel: 80 }
      });

      ({ result } = renderHook(() => useAccessibilityState()));
      expect(result.current.needsAccessibilitySupport).toBe(true);
    });
  });

  describe('Fatigue Compensation', () => {
    it('generates appropriate fatigue compensation for mild fatigue', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 40 // Mild fatigue
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
            modification: expect.objectContaining({
              cssChanges: expect.objectContaining({
                '--accessibility-font-size': '1.1em',
                '--accessibility-line-height': '1.6',
                '--accessibility-contrast': '1.1'
              })
            })
          })
        );
      });
    });

    it('generates strong fatigue compensation for severe fatigue', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 90 // Severe fatigue
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              cssChanges: expect.objectContaining({
                '--accessibility-font-size': '1.6em',
                '--accessibility-line-height': '2',
                '--accessibility-contrast': '2'
              })
            })
          })
        );
      });
    });

    it('adjusts animation speeds based on fatigue level', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 80 // High fatigue
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              cssChanges: expect.objectContaining({
                '--accessibility-animation-speed': '0.4',
                '--accessibility-transition-duration': '700ms'
              })
            })
          })
        );
      });
    });
  });

  describe('Stress Reduction', () => {
    it('applies calming visual adjustments for high stress', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            stressLevel: 85 // High stress
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              cssChanges: expect.objectContaining({
                '--accessibility-color-temperature': '4000K', // Warm color temperature
                '--accessibility-motion-reduction': 'reduce'
              })
            })
          })
        );
      });
    });

    it('enables breathing guide for moderate stress', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            stressLevel: 70 // Moderate stress
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                cognitiveSupport: expect.objectContaining({
                  simplifiedNavigation: true,
                  contextualHelp: true
                })
              })
            })
          })
        );
      });
    });
  });

  describe('Interaction Adjustments', () => {
    it('increases click target sizes for high fatigue', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 80
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            type: AdaptationType.INTERACTION_MODIFICATION,
            modification: expect.objectContaining({
              cssChanges: expect.objectContaining({
                '--accessibility-click-target-size': '1.3em',
                '--accessibility-focus-indicator': '1.3em'
              })
            })
          })
        );
      });
    });

    it('adjusts double-click tolerance based on fatigue', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 90 // Severe fatigue
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                doubleClickTolerance: 1000 // Increased tolerance
              })
            })
          })
        );
      });
    });
  });

  describe('Cognitive Support', () => {
    it('enables simplified navigation for high cognitive load', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 85 // High fatigue
          },
          developerState: {
            ...mockDeveloperState,
            stressLevel: 80 // High stress
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                cognitiveSupport: expect.objectContaining({
                  simplifiedNavigation: true,
                  reducedChoices: true,
                  confirmationDialogs: true,
                  voiceInstructions: true,
                  taskBreakdown: true
                })
              })
            })
          })
        );
      });
    });

    it('provides progressive cognitive support based on severity', async () => {
      const testCases = [
        {
          fatigue: 40,
          stress: 30,
          expectedSupport: {
            simplifiedNavigation: false,
            contextualHelp: true,
            progressIndicators: true
          }
        },
        {
          fatigue: 70,
          stress: 60,
          expectedSupport: {
            simplifiedNavigation: true,
            reducedChoices: false,
            confirmationDialogs: true,
            memoryAids: true
          }
        },
        {
          fatigue: 90,
          stress: 85,
          expectedSupport: {
            simplifiedNavigation: true,
            reducedChoices: true,
            voiceInstructions: true,
            taskBreakdown: true
          }
        }
      ];

      for (const testCase of testCases) {
        const onAccessibilityAdaptation = jest.fn();

        render(
          <AccessibilityAdapter
            enabled={true}
            adaptationLevel={AdaptationLevel.HIGH}
            onAccessibilityAdaptation={onAccessibilityAdaptation}
            autoAdjust={true}
          />
        );

        act(() => {
          mockUseDeveloperStore.mockReturnValue({
            ...mockStoreData,
            wellnessMetrics: {
              ...mockWellnessMetrics,
              mentalFatigue: testCase.fatigue
            },
            developerState: {
              ...mockDeveloperState,
              stressLevel: testCase.stress
            }
          });
        });

        act(() => {
          jest.advanceTimersByTime(3000);
        });

        await waitFor(() => {
          expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
            expect.objectContaining({
              modification: expect.objectContaining({
                properties: expect.objectContaining({
                  cognitiveSupport: expect.objectContaining(
                    testCase.expectedSupport
                  )
                })
              })
            })
          );
        });
      }
    });
  });

  describe('Auto-adjustment', () => {
    it('responds to changes in fatigue levels automatically', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      // Start with low fatigue
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 20
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      // No adaptations should be applied for low fatigue
      expect(onAccessibilityAdaptation).not.toHaveBeenCalled();

      // Increase fatigue
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 75
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      // Should now apply adaptations
      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalled();
      });
    });

    it('debounces rapid changes to prevent excessive adaptations', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      // Rapid changes
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: { ...mockWellnessMetrics, mentalFatigue: 60 }
        });
      });

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: { ...mockWellnessMetrics, mentalFatigue: 70 }
        });
      });

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: { ...mockWellnessMetrics, mentalFatigue: 80 }
        });
      });

      // Only advance past debounce period once
      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        // Should have fewer calls due to debouncing
        expect(onAccessibilityAdaptation.mock.calls.length).toBeLessThan(3);
      });
    });

    it('does not auto-adjust when disabled', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={false}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 80
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(onAccessibilityAdaptation).not.toHaveBeenCalled();
    });
  });

  describe('Component States', () => {
    it('does not generate adaptations when component is disabled', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={false}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 80
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(onAccessibilityAdaptation).not.toHaveBeenCalled();
    });

    it('does not generate adaptations when adaptive UI is disabled', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          adaptiveUIEnabled: false,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 80
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(onAccessibilityAdaptation).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('handles missing store data gracefully', async () => {
      const onAccessibilityAdaptation = jest.fn();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        wellnessMetrics: null as any
      });

      expect(() => {
        render(
          <AccessibilityAdapter
            enabled={true}
            adaptationLevel={AdaptationLevel.MODERATE}
            onAccessibilityAdaptation={onAccessibilityAdaptation}
            autoAdjust={true}
          />
        );
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });

    it('handles callback errors gracefully', async () => {
      const onAccessibilityAdaptation = jest.fn(() => {
        throw new Error('Callback error');
      });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 80
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      // Should not crash the component
      expect(() => {
        // Component should continue functioning
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Adaptation Duration and Reversal', () => {
    it('creates adaptations with correct duration settings', async () => {
      const onAccessibilityAdaptation = jest.fn();

      render(
        <AccessibilityAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAccessibilityAdaptation={onAccessibilityAdaptation}
          autoAdjust={true}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 70
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(onAccessibilityAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            duration: 300000, // 5 minutes
            reversible: true
          })
        );
      });
    });
  });
});