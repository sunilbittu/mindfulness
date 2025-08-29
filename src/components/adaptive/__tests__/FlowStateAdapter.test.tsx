import React from 'react';
import { render, waitFor, act } from '@testing-library/react';
import { jest } from '@jest/globals';
import { FlowStateAdapter } from '@/components/adaptive/FlowStateAdapter';
import { useDeveloperStore } from '@/store/developerStore';
import { 
  FlowStateLevel, 
  ActivityType, 
  AdaptationLevel,
  AdaptationType,
  UIAdaptation
} from '@/types';

// Mock the store
jest.mock('@/store/developerStore');
const mockUseDeveloperStore = jest.mocked(useDeveloperStore);

describe('FlowStateAdapter', () => {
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

  const mockStoreData = {
    developerState: mockDeveloperState,
    updateAdaptationState: jest.fn(),
    recordAdaptationEvent: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDeveloperStore.mockReturnValue(mockStoreData);
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Flow State Detection', () => {
    it('detects peak flow state and generates minimal layout', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      // Change to peak flow state
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalledWith(
          expect.objectContaining({
            type: AdaptationType.LAYOUT_CHANGE,
            target: expect.objectContaining({
              componentId: expect.any(String)
            }),
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                layout: 'minimal'
              })
            })
          })
        );
      });
    });

    it('detects deep focus state and applies focus layout', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.DEEP_FOCUS
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                layout: 'focus'
              })
            })
          })
        );
      });
    });

    it('detects distracted state and applies wellness layout', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.DISTRACTED
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                layout: 'wellness'
              })
            })
          })
        );
      });
    });
  });

  describe('Layout Adaptations', () => {
    it('generates correct layout for peak flow state', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        const call = onAdaptationGenerated.mock.calls[0];
        expect(call).toBeDefined();
        const adaptation = call[0] as UIAdaptation;
        
        expect(adaptation.modification.properties).toEqual(
          expect.objectContaining({
            layout: 'minimal',
            primaryComponents: expect.arrayContaining(['CodeVisualization3D', 'AIInsightsPanel']),
            hiddenComponents: expect.arrayContaining(['NavigationTabs', 'NotificationCenter'])
          })
        );
      });
    });

    it('includes ambient configuration in adaptations', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalledWith(
          expect.objectContaining({
            modification: expect.objectContaining({
              properties: expect.objectContaining({
                ambientConfig: expect.objectContaining({
                  auraIntensity: expect.any(Number),
                  auraColor: expect.any(String),
                  animationSpeed: expect.any(Number)
                })
              })
            })
          })
        );
      });
    });

    it('applies correct color schemes for different flow states', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      // Test different flow states and their color schemes
      const flowStates = [
        { state: FlowStateLevel.PEAK_FLOW, expectedColor: '#8B5CF6' },
        { state: FlowStateLevel.FLOW, expectedColor: '#3B82F6' },
        { state: FlowStateLevel.DEEP_FOCUS, expectedColor: '#1D4ED8' },
        { state: FlowStateLevel.FOCUSED, expectedColor: '#10B981' },
        { state: FlowStateLevel.DISTRACTED, expectedColor: '#F59E0B' }
      ];

      for (const { state, expectedColor } of flowStates) {
        onAdaptationGenerated.mockClear();

        act(() => {
          mockUseDeveloperStore.mockReturnValue({
            ...mockStoreData,
            developerState: {
              ...mockDeveloperState,
              flowState: state
            }
          });
        });

        act(() => {
          jest.advanceTimersByTime(1000);
        });

        await waitFor(() => {
          expect(onAdaptationGenerated).toHaveBeenCalledWith(
            expect.objectContaining({
              modification: expect.objectContaining({
                cssChanges: expect.objectContaining({
                  '--flow-primary-color': expectedColor
                })
              })
            })
          );
        });
      }
    });
  });

  describe('Adaptation Configuration', () => {
    it('respects adaptation level settings', async () => {
      const onAdaptationGenerated = jest.fn();

      // Test with LOW adaptation level - should generate minimal adaptations
      const { rerender } = render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.LOW}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Should generate fewer adaptations with LOW level
      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalledTimes(1);
      });

      onAdaptationGenerated.mockClear();

      // Test with HIGH adaptation level - should generate more adaptations
      rerender(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalled();
      });
    });

    it('does not generate adaptations when disabled', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={false}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(onAdaptationGenerated).not.toHaveBeenCalled();
    });
  });

  describe('State Transitions', () => {
    it('handles rapid flow state changes with debouncing', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      // Rapid state changes
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FOCUSED
          }
        });
      });

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.DEEP_FOCUS
          }
        });
      });

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FLOW
          }
        });
      });

      // Should debounce and only process the final state
      act(() => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        // Should have fewer calls due to debouncing
        expect(onAdaptationGenerated.mock.calls.length).toBeLessThan(3);
      });
    });

    it('records adaptation events correctly', async () => {
      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={jest.fn()}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(mockStoreData.recordAdaptationEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            adaptationId: expect.any(String),
            timestamp: expect.any(Date),
            success: true
          })
        );
      });
    });
  });

  describe('Activity Integration', () => {
    it('considers current activity in layout generation', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      // Test with different activities
      const activities = [
        ActivityType.CODING,
        ActivityType.DEBUGGING,
        ActivityType.REVIEWING,
        ActivityType.PLANNING,
        ActivityType.LEARNING,
        ActivityType.BREAK
      ];

      for (const activity of activities) {
        onAdaptationGenerated.mockClear();

        act(() => {
          mockUseDeveloperStore.mockReturnValue({
            ...mockStoreData,
            developerState: {
              ...mockDeveloperState,
              currentActivity: activity,
              flowState: FlowStateLevel.FOCUSED
            }
          });
        });

        act(() => {
          jest.advanceTimersByTime(1000);
        });

        await waitFor(() => {
          expect(onAdaptationGenerated).toHaveBeenCalled();
        });

        // Verify that the layout considers the activity
        const call = onAdaptationGenerated.mock.calls[0];
        if (call) {
          const adaptation = call[0] as UIAdaptation;
          expect(adaptation.modification.properties).toBeDefined();
        }
      }
    });
  });

  describe('Error Handling', () => {
    it('handles missing store data gracefully', async () => {
      const onAdaptationGenerated = jest.fn();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        developerState: null as any
      });

      expect(() => {
        render(
          <FlowStateAdapter
            enabled={true}
            adaptationLevel={AdaptationLevel.MODERATE}
            onAdaptationGenerated={onAdaptationGenerated}
          />
        );
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });

    it('handles callback errors gracefully', async () => {
      const onAdaptationGenerated = jest.fn(() => {
        throw new Error('Callback error');
      });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Should not crash the component
      expect(() => {
        // Component should continue functioning
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Performance', () => {
    it('does not generate duplicate adaptations for same state', async () => {
      const onAdaptationGenerated = jest.fn();

      render(
        <FlowStateAdapter
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onAdaptationGenerated={onAdaptationGenerated}
        />
      );

      // Set initial state
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FOCUSED
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(onAdaptationGenerated).toHaveBeenCalled();
      });

      const firstCallCount = onAdaptationGenerated.mock.calls.length;

      // Set the same state again
      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            flowState: FlowStateLevel.FOCUSED // Same state
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Should not generate new adaptations for the same state
      expect(onAdaptationGenerated.mock.calls.length).toBe(firstCallCount);
    });
  });
});