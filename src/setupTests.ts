import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() {
    return null;
  }
  disconnect() {
    return null;
  }
  unobserve() {
    return null;
  }
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  observe() {
    return null;
  }
  disconnect() {
    return null;
  }
  unobserve() {
    return null;
  }
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // Deprecated
    removeListener: jest.fn(), // Deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock requestAnimationFrame
global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 0));
global.cancelAnimationFrame = jest.fn(id => clearTimeout(id));

// Mock console methods in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeEach(() => {
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Setup DOM environment
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'http://localhost',
  pretendToBeVisual: true,
  resources: 'usable'
});

global.document = dom.window.document;
global.window = dom.window;
global.navigator = dom.window.navigator;

// Mock TensorFlow.js
jest.mock('@tensorflow/tfjs', () => ({
  sequential: jest.fn(() => ({
    add: jest.fn(),
    compile: jest.fn(),
    fit: jest.fn(),
    predict: jest.fn(),
    save: jest.fn()
  })),
  layers: {
    dense: jest.fn(),
    dropout: jest.fn()
  },
  train: {
    adam: jest.fn()
  },
  losses: {
    meanSquaredError: jest.fn()
  },
  metrics: {
    meanAbsoluteError: jest.fn()
  },
  tensor: jest.fn(),
  dispose: jest.fn()
}));

// Mock CSS-in-JS libraries if needed
jest.mock('styled-components', () => ({
  default: jest.fn(),
  css: jest.fn(),
  keyframes: jest.fn(),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children
}));

// Add custom matchers for better assertions
expect.extend({
  toHaveStyle(received, style) {
    const pass = Object.entries(style).every(([property, value]) => {
      const computedStyle = window.getComputedStyle(received);
      return computedStyle.getPropertyValue(property) === value;
    });

    return {
      pass,
      message: () =>
        pass
          ? `Expected element not to have styles ${JSON.stringify(style)}`
          : `Expected element to have styles ${JSON.stringify(style)}`
    };
  },

  toBeAccessible(received) {
    const hasAriaLabel = received.hasAttribute('aria-label');
    const hasAriaLabelledBy = received.hasAttribute('aria-labelledby');
    const hasRole = received.hasAttribute('role');
    const isButton = received.tagName === 'BUTTON';
    const isInput = received.tagName === 'INPUT';

    const pass = hasAriaLabel || hasAriaLabelledBy || hasRole || isButton || isInput;

    return {
      pass,
      message: () =>
        pass
          ? `Expected element not to be accessible`
          : `Expected element to have accessibility attributes (aria-label, aria-labelledby, role, or be a semantic element)`
    };
  }
});

// Global test utilities
global.testUtils = {
  // Helper to wait for async operations
  waitForAsync: (ms = 0) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Helper to simulate user events
  simulateUserEvent: {
    click: (element: Element) => {
      element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    },
    hover: (element: Element) => {
      element.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    },
    keyDown: (element: Element, key: string) => {
      element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    }
  },

  // Helper to create mock store data
  createMockStoreData: (overrides = {}) => ({
    developerState: {
      focusLevel: 70,
      stressLevel: 30,
      energyLevel: 80,
      creativityScore: 60,
      flowState: 'focused',
      lastBreakTime: new Date(Date.now() - 30 * 60 * 1000),
      codingSessionStart: new Date(),
      currentActivity: 'coding',
    },
    wellnessMetrics: {
      eyeStrainLevel: 20,
      mentalFatigue: 25,
      physicalDiscomfort: 15,
      hydrationLevel: 70,
      recommendedBreaks: []
    },
    adaptiveUIEnabled: true,
    currentView: 'dashboard',
    setCurrentView: jest.fn(),
    updateAdaptationState: jest.fn(),
    recordAdaptationEvent: jest.fn(),
    getAdaptationState: jest.fn(() => ({
      currentAdaptations: [],
      adaptationHistory: [],
      userSatisfactionScore: 0.8,
      adaptationEffectiveness: new Map(),
      lastAdaptationTime: new Date(),
      adaptationLevel: 'moderate',
      learningProgress: 0
    })),
    ...overrides
  })
};

// Setup test environment variables
process.env.NODE_ENV = 'test';
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000/api';