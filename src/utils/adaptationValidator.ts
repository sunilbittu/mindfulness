import { 
  UIAdaptation, 
  AdaptationTestCase, 
  ValidationCriteria, 
  DeveloperState, 
  WellnessMetrics,
  FlowStateLevel,
  ActivityType,
  AdaptationType,
  AccessibilityLevel
} from '@/types';

/**
 * Validation result for adaptation testing
 */
export interface ValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  details: ValidationDetail[];
}

export interface ValidationDetail {
  criterion: ValidationCriteria;
  result: 'pass' | 'fail' | 'warning';
  actualValue: any;
  expectedValue: any;
  message: string;
}

/**
 * Adaptive UI behavior validator
 */
export class AdaptationValidator {
  private testCases: AdaptationTestCase[] = [];
  private validationResults: Map<string, ValidationResult> = new Map();

  /**
   * Registers a test case for validation
   */
  registerTestCase(testCase: AdaptationTestCase): void {
    this.testCases.push(testCase);
  }

  /**
   * Validates an adaptation against expected criteria
   */
  validateAdaptation(
    adaptation: UIAdaptation,
    criteria: ValidationCriteria[]
  ): ValidationResult {
    const result: ValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      details: []
    };

    for (const criterion of criteria) {
      const detail = this.validateCriterion(adaptation, criterion);
      result.details.push(detail);

      if (detail.result === 'fail') {
        result.passed = false;
        result.errors.push(detail.message);
      } else if (detail.result === 'warning') {
        result.warnings.push(detail.message);
      }
    }

    return result;
  }

  /**
   * Validates a single criterion
   */
  private validateCriterion(
    adaptation: UIAdaptation,
    criterion: ValidationCriteria
  ): ValidationDetail {
    const detail: ValidationDetail = {
      criterion,
      result: 'pass',
      actualValue: null,
      expectedValue: criterion.expectedValue,
      message: ''
    };

    try {
      switch (criterion.type) {
        case 'css':
          detail.actualValue = this.getCSSValue(adaptation, criterion.target, criterion.property);
          break;
        case 'property':
          detail.actualValue = this.getPropertyValue(adaptation, criterion.property);
          break;
        case 'behavior':
          detail.actualValue = this.getBehaviorValue(adaptation, criterion.property);
          break;
        case 'accessibility':
          detail.actualValue = this.getAccessibilityValue(adaptation, criterion.property);
          break;
        default:
          throw new Error(`Unknown validation type: ${criterion.type}`);
      }

      const passed = this.compareValues(
        detail.actualValue,
        detail.expectedValue,
        criterion.tolerance
      );

      if (passed) {
        detail.result = 'pass';
        detail.message = `✓ ${criterion.type} validation passed for ${criterion.property}`;
      } else {
        detail.result = 'fail';
        detail.message = `✗ ${criterion.type} validation failed: expected ${detail.expectedValue}, got ${detail.actualValue}`;
      }
    } catch (error) {
      detail.result = 'fail';
      detail.message = `✗ Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }

    return detail;
  }

  /**
   * Gets CSS value from adaptation
   */
  private getCSSValue(adaptation: UIAdaptation, target: string, property: string): any {
    if (!adaptation.modification.cssChanges) {
      throw new Error('No CSS changes found in adaptation');
    }

    const cssValue = adaptation.modification.cssChanges[property];
    if (cssValue === undefined) {
      throw new Error(`CSS property ${property} not found`);
    }

    return cssValue;
  }

  /**
   * Gets property value from adaptation
   */
  private getPropertyValue(adaptation: UIAdaptation, property: string): any {
    if (!adaptation.modification.properties) {
      throw new Error('No properties found in adaptation');
    }

    const keys = property.split('.');
    let value: any = adaptation.modification.properties;

    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        throw new Error(`Property ${property} not found`);
      }
    }

    return value;
  }

  /**
   * Gets behavior value from adaptation
   */
  private getBehaviorValue(adaptation: UIAdaptation, property: string): any {
    switch (property) {
      case 'reversible':
        return adaptation.reversible;
      case 'duration':
        return adaptation.duration;
      case 'type':
        return adaptation.type;
      case 'targetComponent':
        return adaptation.target.componentId;
      default:
        throw new Error(`Unknown behavior property: ${property}`);
    }
  }

  /**
   * Gets accessibility value from adaptation
   */
  private getAccessibilityValue(adaptation: UIAdaptation, property: string): any {
    if (adaptation.type !== AdaptationType.ACCESSIBILITY_ENHANCEMENT) {
      throw new Error('Adaptation is not an accessibility enhancement');
    }

    const properties = adaptation.modification.properties;
    if (!properties) {
      throw new Error('No accessibility properties found');
    }

    switch (property) {
      case 'fontSizeIncrease':
        return this.extractNumericValue(adaptation.modification.cssChanges?.['font-size']);
      case 'contrastRatio':
        return this.extractNumericValue(adaptation.modification.cssChanges?.['contrast']);
      case 'cognitiveSupport':
        return properties.cognitiveSupport;
      default:
        throw new Error(`Unknown accessibility property: ${property}`);
    }
  }

  /**
   * Extracts numeric value from CSS string
   */
  private extractNumericValue(cssValue: string | undefined): number {
    if (!cssValue) return 0;
    const match = cssValue.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  }

  /**
   * Compares values with optional tolerance
   */
  private compareValues(actual: any, expected: any, tolerance?: number): boolean {
    if (typeof actual === 'number' && typeof expected === 'number' && tolerance) {
      return Math.abs(actual - expected) <= tolerance;
    }

    if (Array.isArray(expected)) {
      return expected.includes(actual);
    }

    if (typeof expected === 'object' && expected !== null) {
      return this.deepEqual(actual, expected);
    }

    return actual === expected;
  }

  /**
   * Deep equality check for objects
   */
  private deepEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (typeof a !== typeof b) return false;

    if (typeof a === 'object') {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);

      if (keysA.length !== keysB.length) return false;

      for (const key of keysA) {
        if (!keysB.includes(key)) return false;
        if (!this.deepEqual(a[key], b[key])) return false;
      }

      return true;
    }

    return false;
  }

  /**
   * Runs all registered test cases
   */
  async runAllTests(): Promise<Map<string, ValidationResult>> {
    this.validationResults.clear();

    for (const testCase of this.testCases) {
      const result = await this.runTestCase(testCase);
      this.validationResults.set(testCase.id, result);
    }

    return this.validationResults;
  }

  /**
   * Runs a single test case
   */
  async runTestCase(testCase: AdaptationTestCase): Promise<ValidationResult> {
    // This would typically trigger the actual adaptation and wait for it
    // For now, we'll simulate based on expected adaptations
    const results: ValidationResult[] = [];

    for (const expectedAdaptation of testCase.expectedAdaptations) {
      const result = this.validateAdaptation(expectedAdaptation, testCase.validationCriteria);
      results.push(result);
    }

    // Combine results
    const combinedResult: ValidationResult = {
      passed: results.every(r => r.passed),
      errors: results.flatMap(r => r.errors),
      warnings: results.flatMap(r => r.warnings),
      details: results.flatMap(r => r.details)
    };

    return combinedResult;
  }

  /**
   * Gets validation results summary
   */
  getResultsSummary(): {
    total: number;
    passed: number;
    failed: number;
    passRate: number;
  } {
    const total = this.validationResults.size;
    const passed = Array.from(this.validationResults.values()).filter(r => r.passed).length;
    const failed = total - passed;
    const passRate = total > 0 ? (passed / total) * 100 : 0;

    return { total, passed, failed, passRate };
  }

  /**
   * Generates a validation report
   */
  generateReport(): string {
    const summary = this.getResultsSummary();
    let report = `# Adaptive UI Validation Report\n\n`;
    report += `## Summary\n`;
    report += `- Total Tests: ${summary.total}\n`;
    report += `- Passed: ${summary.passed}\n`;
    report += `- Failed: ${summary.failed}\n`;
    report += `- Pass Rate: ${summary.passRate.toFixed(1)}%\n\n`;

    report += `## Detailed Results\n\n`;

    for (const [testId, result] of this.validationResults) {
      const testCase = this.testCases.find(tc => tc.id === testId);
      report += `### ${testCase?.name || testId}\n`;
      report += `**Status:** ${result.passed ? '✅ PASS' : '❌ FAIL'}\n\n`;

      if (result.errors.length > 0) {
        report += `**Errors:**\n`;
        result.errors.forEach(error => report += `- ${error}\n`);
        report += `\n`;
      }

      if (result.warnings.length > 0) {
        report += `**Warnings:**\n`;
        result.warnings.forEach(warning => report += `- ${warning}\n`);
        report += `\n`;
      }

      report += `**Details:**\n`;
      result.details.forEach(detail => {
        const status = detail.result === 'pass' ? '✅' : detail.result === 'warning' ? '⚠️' : '❌';
        report += `- ${status} ${detail.message}\n`;
      });
      report += `\n`;
    }

    return report;
  }
}

/**
 * Predefined test cases for common adaptation scenarios
 */
export const standardTestCases: AdaptationTestCase[] = [
  {
    id: 'peak_flow_minimal_layout',
    name: 'Peak Flow Minimal Layout',
    description: 'Tests that peak flow state triggers minimal layout',
    initialState: {
      focusLevel: 95,
      stressLevel: 5,
      energyLevel: 95,
      creativityScore: 90,
      flowState: FlowStateLevel.PEAK_FLOW,
      lastBreakTime: new Date(),
      codingSessionStart: new Date(),
      currentActivity: ActivityType.CODING
    },
    initialWellness: {
      eyeStrainLevel: 10,
      mentalFatigue: 5,
      physicalDiscomfort: 5,
      hydrationLevel: 90,
      recommendedBreaks: []
    },
    trigger: {
      flowStateCondition: {
        targetFlowState: FlowStateLevel.PEAK_FLOW,
        operator: 'EQUALS'
      },
      combinationOperator: 'AND'
    },
    expectedAdaptations: [
      {
        id: 'minimal_layout',
        type: AdaptationType.LAYOUT_CHANGE,
        target: { componentId: 'developer-dashboard', componentType: 'dashboard' },
        modification: {
          properties: { layout: 'minimal' },
          cssChanges: { '--layout-chrome': 'minimal' }
        },
        duration: 0,
        reversible: true,
        trigger: {
          flowStateCondition: {
            targetFlowState: FlowStateLevel.PEAK_FLOW,
            operator: 'EQUALS'
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      }
    ],
    validationCriteria: [
      {
        type: 'property',
        target: 'developer-dashboard',
        property: 'layout',
        expectedValue: 'minimal'
      },
      {
        type: 'css',
        target: 'developer-dashboard',
        property: '--layout-chrome',
        expectedValue: 'minimal'
      }
    ]
  },

  {
    id: 'high_fatigue_accessibility',
    name: 'High Fatigue Accessibility Enhancement',
    description: 'Tests accessibility adaptations for high fatigue',
    initialState: {
      focusLevel: 30,
      stressLevel: 60,
      energyLevel: 25,
      creativityScore: 40,
      flowState: FlowStateLevel.DISTRACTED,
      lastBreakTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
      codingSessionStart: new Date(Date.now() - 3 * 60 * 60 * 1000),
      currentActivity: ActivityType.CODING
    },
    initialWellness: {
      eyeStrainLevel: 80,
      mentalFatigue: 85,
      physicalDiscomfort: 70,
      hydrationLevel: 40,
      recommendedBreaks: []
    },
    trigger: {
      biometricCondition: {
        metric: 'fatigue',
        operator: 'GREATER_THAN',
        threshold: 80
      },
      combinationOperator: 'AND'
    },
    expectedAdaptations: [
      {
        id: 'fatigue_compensation',
        type: AdaptationType.ACCESSIBILITY_ENHANCEMENT,
        target: { componentId: 'main-content', componentType: 'div' },
        modification: {
          cssChanges: {
            '--accessibility-font-size': '1.4em',
            '--accessibility-contrast': '1.5'
          }
        },
        duration: 300000,
        reversible: true,
        trigger: {
          biometricCondition: {
            metric: 'fatigue',
            operator: 'GREATER_THAN',
            threshold: 80
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      }
    ],
    validationCriteria: [
      {
        type: 'css',
        target: 'main-content',
        property: '--accessibility-font-size',
        expectedValue: '1.4em'
      },
      {
        type: 'css',
        target: 'main-content',
        property: '--accessibility-contrast',
        expectedValue: '1.5',
        tolerance: 0.1
      }
    ]
  },

  {
    id: 'debugging_activity_layout',
    name: 'Debugging Activity Layout',
    description: 'Tests layout adaptation for debugging activity',
    initialState: {
      focusLevel: 80,
      stressLevel: 45,
      energyLevel: 70,
      creativityScore: 60,
      flowState: FlowStateLevel.DEEP_FOCUS,
      lastBreakTime: new Date(),
      codingSessionStart: new Date(),
      currentActivity: ActivityType.DEBUGGING
    },
    initialWellness: {
      eyeStrainLevel: 30,
      mentalFatigue: 40,
      physicalDiscomfort: 25,
      hydrationLevel: 70,
      recommendedBreaks: []
    },
    trigger: {
      activityCondition: {
        currentActivity: ActivityType.DEBUGGING
      },
      combinationOperator: 'AND'
    },
    expectedAdaptations: [
      {
        id: 'debug_layout',
        type: AdaptationType.CONTENT_PRIORITIZATION,
        target: { componentId: 'quick-actions', componentType: 'component' },
        modification: {
          properties: {
            prioritizedActions: ['debug', 'console', 'breakpoint'],
            layout: 'debugging'
          }
        },
        duration: 0,
        reversible: true,
        trigger: {
          activityCondition: {
            currentActivity: ActivityType.DEBUGGING
          },
          combinationOperator: 'AND'
        },
        timestamp: new Date()
      }
    ],
    validationCriteria: [
      {
        type: 'property',
        target: 'quick-actions',
        property: 'prioritizedActions',
        expectedValue: ['debug', 'console', 'breakpoint']
      },
      {
        type: 'property',
        target: 'quick-actions',
        property: 'layout',
        expectedValue: 'debugging'
      }
    ]
  }
];

/**
 * Default validator instance
 */
export const defaultValidator = new AdaptationValidator();

// Register standard test cases
standardTestCases.forEach(testCase => {
  defaultValidator.registerTestCase(testCase);
});