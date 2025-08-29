import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { jest } from '@jest/globals';
import { AdaptiveNavigation } from '@/components/adaptive/AdaptiveNavigation';
import { useDeveloperStore } from '@/store/developerStore';
import { 
  FlowStateLevel, 
  ActivityType, 
  AdaptationLevel,
  AdaptationType,
  NavigationLayout,
  AccessibilityLevel
} from '@/types';

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    nav: ({ children, ...props }: any) => <nav {...props}>{children}</nav>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

// Mock the store
jest.mock('@/store/developerStore');
const mockUseDeveloperStore = jest.mocked(useDeveloperStore);

describe('AdaptiveNavigation', () => {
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
    currentView: 'dashboard' as const,
    setCurrentView: jest.fn(),
    wellnessMetrics: mockWellnessMetrics,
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

  describe('Component Rendering', () => {
    it('renders all navigation items when enabled', () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByTestId('adaptive-navigation')).toBeInTheDocument();
    });

    it('renders standard navigation when disabled', () => {
      render(
        <AdaptiveNavigation
          enabled={false}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Wellness')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();
    });

    it('renders with correct data attributes', () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      const nav = screen.getByTestId('adaptive-navigation');
      expect(nav).toHaveAttribute('data-component-id', 'adaptive-navigation');
      expect(nav).toHaveAttribute('data-layout');
    });
  });

  describe('Layout Adaptation', () => {
    it('adapts to minimal layout for peak flow state', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.HIGH}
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
        const nav = screen.getByTestId('adaptive-navigation');
        expect(nav).toHaveAttribute('data-layout', 'minimal');
        expect(nav).toHaveClass('navigation-minimal');
      });
    });

    it('adapts to compact layout for high fatigue', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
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
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        const nav = screen.getByTestId('adaptive-navigation');
        expect(nav).toHaveAttribute('data-layout', 'compact');
        expect(nav).toHaveClass('navigation-compact');
      });
    });

    it('adapts to expanded layout for break activity', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            currentActivity: ActivityType.BREAK
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        const nav = screen.getByTestId('adaptive-navigation');
        expect(nav).toHaveAttribute('data-layout', 'expanded');
        expect(nav).toHaveClass('navigation-expanded');
      });
    });

    it('uses standard layout by default', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        const nav = screen.getByTestId('adaptive-navigation');
        expect(nav).toHaveAttribute('data-layout', 'standard');
        expect(nav).toHaveClass('navigation-standard');
      });
    });
  });

  describe('Navigation Item Filtering', () => {
    it('shows relevant items for coding activity', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            currentActivity: ActivityType.CODING,
            flowState: FlowStateLevel.FOCUSED
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Should prioritize items relevant to coding
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Rhythm')).toBeInTheDocument();
      });
    });

    it('shows wellness items for break activity', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            currentActivity: ActivityType.BREAK,
            flowState: FlowStateLevel.DISTRACTED
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Should prioritize wellness items for break
        expect(screen.getByText('Wellness')).toBeInTheDocument();
        expect(screen.getByText('Settings')).toBeInTheDocument();
      });
    });

    it('hides complex items during high fatigue', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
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
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Complex items like 3D View should be hidden during high fatigue
        expect(screen.queryByText('3D View')).not.toBeInTheDocument();
      });
    });

    it('hides stressful items during high stress', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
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
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Stress-inducing items should be hidden
        expect(screen.queryByText('3D View')).not.toBeInTheDocument();
      });
    });

    it('always shows essential items', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          wellnessMetrics: {
            ...mockWellnessMetrics,
            mentalFatigue: 90 // Very high fatigue
          },
          developerState: {
            ...mockDeveloperState,
            stressLevel: 90 // Very high stress
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Essential items should always be visible
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Wellness')).toBeInTheDocument();
        expect(screen.getByText('Settings')).toBeInTheDocument();
      });
    });
  });

  describe('User Interactions', () => {
    it('handles navigation click and updates current view', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      const dashboardButton = screen.getByText('Dashboard');
      fireEvent.click(dashboardButton);

      expect(mockStoreData.setCurrentView).toHaveBeenCalledWith('dashboard');
    });

    it('shows active state for current view', async () => {
      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        currentView: 'wellness'
      });

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      await waitFor(() => {
        const wellnessButton = screen.getByText('Wellness').closest('button');
        expect(wellnessButton).toHaveClass('active');
      });
    });

    it('tracks navigation usage for analytics', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      const insightsButton = screen.getByText('Insights');
      fireEvent.click(insightsButton);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Navigation usage:',
        expect.objectContaining({
          itemId: 'insights',
          timestamp: expect.any(Date),
          context: expect.any(Object),
          layout: expect.any(String)
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Activity Indicators', () => {
    it('shows activity indicator for current activity context', async () => {
      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        mockUseDeveloperStore.mockReturnValue({
          ...mockStoreData,
          developerState: {
            ...mockDeveloperState,
            currentActivity: ActivityType.REVIEWING
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Items relevant to reviewing should show activity indicators
        const indicators = document.querySelectorAll('.activity-indicator');
        expect(indicators.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Responsive Behavior', () => {
    it('adapts layout based on screen size', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // The component should adapt to mobile layout
      // This would be tested through CSS classes or layout changes
    });
  });

  describe('Adaptation Callbacks', () => {
    it('calls onNavigationAdaptation when layout changes', async () => {
      const onNavigationAdaptation = jest.fn();

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onNavigationAdaptation={onNavigationAdaptation}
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
        expect(onNavigationAdaptation).toHaveBeenCalledWith(
          expect.objectContaining({
            type: AdaptationType.LAYOUT_CHANGE,
            target: expect.objectContaining({
              componentId: 'adaptive-navigation'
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
  });

  describe('Performance Optimizations', () => {
    it('debounces rapid state changes', async () => {
      const onNavigationAdaptation = jest.fn();

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onNavigationAdaptation={onNavigationAdaptation}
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
            flowState: FlowStateLevel.PEAK_FLOW
          }
        });
      });

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        // Should debounce and only process the final state
        expect(onNavigationAdaptation.mock.calls.length).toBeLessThan(3);
      });
    });

    it('does not re-render unnecessarily for same state', async () => {
      const onNavigationAdaptation = jest.fn();

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
          onNavigationAdaptation={onNavigationAdaptation}
        />
      );

      // Set state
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
        expect(onNavigationAdaptation).toHaveBeenCalled();
      });

      const callCount = onNavigationAdaptation.mock.calls.length;

      // Set same state again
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

      // Should not trigger additional adaptations for same state
      expect(onNavigationAdaptation.mock.calls.length).toBe(callCount);
    });
  });

  describe('Error Handling', () => {
    it('handles missing store data gracefully', () => {
      mockUseDeveloperStore.mockReturnValue({
        ...mockStoreData,
        developerState: null as any
      });

      expect(() => {
        render(
          <AdaptiveNavigation
            enabled={true}
            adaptationLevel={AdaptationLevel.MODERATE}
          />
        );
      }).not.toThrow();
    });

    it('falls back to standard navigation on errors', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      mockUseDeveloperStore.mockImplementation(() => {
        throw new Error('Store error');
      });

      expect(() => {
        render(
          <AdaptiveNavigation
            enabled={true}
            adaptationLevel={AdaptationLevel.MODERATE}
          />
        );
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Development Mode', () => {
    it('shows debug information in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(screen.getByText(/Layout:/)).toBeInTheDocument();
        expect(screen.getByText(/Items:/)).toBeInTheDocument();
        expect(screen.getByText(/Activity:/)).toBeInTheDocument();
      });

      process.env.NODE_ENV = originalEnv;
    });

    it('hides debug information in production mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      render(
        <AdaptiveNavigation
          enabled={true}
          adaptationLevel={AdaptationLevel.MODERATE}
        />
      );

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(screen.queryByText(/Layout:/)).not.toBeInTheDocument();
      });

      process.env.NODE_ENV = originalEnv;
    });
  });
});