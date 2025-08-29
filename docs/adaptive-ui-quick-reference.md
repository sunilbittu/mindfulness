# Adaptive UI Quick Reference

## Quick Setup

```tsx
import { AdaptiveUIOrchestrator } from '@/components/adaptive/AdaptiveUIOrchestrator';
import { AdaptationLevel } from '@/types';

// Basic setup
<AdaptiveUIOrchestrator
  enabled={true}
  adaptationLevel={AdaptationLevel.MODERATE}
/>
```

## Component Integration

### Making Components Adaptive

```tsx
// Add data-component-id for targeting
<div data-component-id="my-component">
  Content that can be adapted
</div>

// Use adaptive navigation
import { AdaptiveNavigation } from '@/components/adaptive/AdaptiveNavigation';
<AdaptiveNavigation enabled={true} />

// Check accessibility state
import { useAccessibilityState } from '@/components/adaptive/AccessibilityAdapter';
const { needsAccessibilitySupport, fatigueLevel } = useAccessibilityState();
```

## Store Integration

```tsx
import { useDeveloperStore } from '@/store/developerStore';

const {
  // State
  developerState,
  wellnessMetrics,
  adaptiveUIEnabled,
  
  // Actions
  updateDeveloperState,
  updateWellnessMetrics,
  enableAdaptiveUI,
  addAdaptationRule,
  recordAdaptationEvent
} = useDeveloperStore();
```

## Common Adaptations

### Flow State Adaptations

| Flow State | UI Changes |
|------------|------------|
| `PEAK_FLOW` | Minimal layout, hidden distractions |
| `DEEP_FOCUS` | Focus layout, essential tools only |
| `FOCUSED` | Standard layout with optimizations |
| `DISTRACTED` | Wellness features, break suggestions |

### Fatigue Adaptations

| Fatigue Level | Font Size | Contrast | Spacing |
|---------------|-----------|----------|---------|
| 0-30% | 1.0em | 1.0x | Normal |
| 30-50% | 1.1em | 1.1x | +10% |
| 50-70% | 1.2em | 1.3x | +20% |
| 70-85% | 1.4em | 1.5x | +30% |
| 85%+ | 1.6em | 2.0x | +40% |

### Navigation Layouts

```tsx
// Layout types based on context
type NavigationLayout = 'minimal' | 'compact' | 'standard' | 'expanded';

// Triggers
Peak Flow → minimal (3 items, no labels)
High Fatigue → compact (4 items, simplified)
Standard → standard (6 items, full features)
Break Activity → expanded (8 items, spacious)
```

## CSS Custom Properties

```css
/* Auto-applied by accessibility adapter */
--accessibility-font-size: 1em to 1.6em
--accessibility-line-height: 1.5 to 2.0
--accessibility-contrast: 1 to 2
--accessibility-click-target-size: 1em to 1.4em
--accessibility-motion-reduction: no-preference | reduce

/* Applied by theme adapter */
--flow-primary-color: varies by flow state
--stress-mitigation: active | inactive
--calming-colors: enabled | disabled
```

## Event Handling

```tsx
// Listen for adaptations
<AdaptiveUIOrchestrator
  onAdaptationApplied={(adaptation) => {
    console.log('Applied:', adaptation.type, adaptation.target);
  }}
  onAdaptationReverted={(id) => {
    console.log('Reverted:', id);
  }}
/>

// Record custom events
recordAdaptationEvent({
  id: 'custom_event',
  adaptationId: 'my_adaptation',
  timestamp: new Date(),
  trigger: { combinationOperator: 'AND' },
  success: true,
  duration: 5000
});
```

## Testing Snippets

```tsx
// Mock developer state for testing
const mockState = {
  flowState: FlowStateLevel.PEAK_FLOW,
  stressLevel: 80,
  currentActivity: ActivityType.DEBUGGING
};

// Test accessibility state
import { renderHook } from '@testing-library/react';
import { useAccessibilityState } from '@/components/adaptive/AccessibilityAdapter';

const { result } = renderHook(() => useAccessibilityState());
expect(result.current.needsAccessibilitySupport).toBe(true);

// Validate adaptations
import { defaultValidator } from '@/utils/adaptationValidator';
const result = defaultValidator.validateAdaptation(adaptation, criteria);
```

## Debugging

```tsx
// Enable debug mode
<AdaptiveUIOrchestrator debug={true} />

// Check current state
const { developerState, wellnessMetrics } = useDeveloperStore();
console.log('State:', { 
  flow: developerState.flowState,
  stress: developerState.stressLevel,
  fatigue: wellnessMetrics.mentalFatigue
});

// Monitor adaptations
const { getAdaptationState } = useDeveloperStore();
const adaptationState = getAdaptationState();
console.log('Active adaptations:', adaptationState.currentAdaptations);
```

## Common Patterns

### Custom Adaptation Rule

```tsx
const customRule: AdaptationRule = {
  id: 'my_custom_rule',
  name: 'My Custom Adaptation',
  trigger: {
    flowStateCondition: {
      targetFlowState: FlowStateLevel.DEEP_FOCUS,
      operator: 'EQUALS'
    },
    combinationOperator: 'AND'
  },
  adaptations: [{
    id: 'hide_sidebar',
    type: AdaptationType.LAYOUT_CHANGE,
    target: { componentId: 'sidebar', componentType: 'nav' },
    modification: {
      cssChanges: { 'display': 'none' }
    },
    duration: 0,
    reversible: true,
    trigger: { /* same as rule */ },
    timestamp: new Date()
  }],
  priority: 80,
  effectiveness: 0.8,
  userAcceptanceRate: 0.85,
  isActive: true
};

addAdaptationRule(customRule);
```

### Conditional Rendering

```tsx
function AdaptiveComponent() {
  const { developerState } = useDeveloperStore();
  const { needsAccessibilitySupport } = useAccessibilityState();
  
  return (
    <div>
      {/* Show simplified UI during peak flow */}
      {developerState.flowState === FlowStateLevel.PEAK_FLOW ? (
        <MinimalInterface />
      ) : (
        <StandardInterface />
      )}
      
      {/* Accessibility enhancements */}
      {needsAccessibilitySupport && (
        <AccessibilityToolbar />
      )}
    </div>
  );
}
```

### Activity-Specific Tools

```tsx
function ContextualToolbar() {
  const { developerState } = useDeveloperStore();
  
  const getToolsForActivity = (activity: ActivityType) => {
    const tools = {
      [ActivityType.CODING]: ['format', 'autocomplete', 'refactor'],
      [ActivityType.DEBUGGING]: ['debugger', 'console', 'breakpoints'],
      [ActivityType.REVIEWING]: ['diff', 'comments', 'approve'],
      [ActivityType.PLANNING]: ['roadmap', 'tasks', 'timeline']
    };
    return tools[activity] || [];
  };
  
  return (
    <div data-component-id="contextual-toolbar">
      {getToolsForActivity(developerState.currentActivity).map(tool => (
        <button key={tool}>{tool}</button>
      ))}
    </div>
  );
}
```

## Performance Tips

1. **Use selectors** to avoid unnecessary re-renders:
   ```tsx
   const flowState = useDeveloperStore(state => state.developerState.flowState);
   ```

2. **Debounce rapid changes**:
   ```tsx
   const [debouncedState] = useDebounce(developerState, 1000);
   ```

3. **Memoize expensive computations**:
   ```tsx
   const adaptationConfig = useMemo(() => 
     generateAdaptationConfig(developerState), 
     [developerState.flowState, developerState.stressLevel]
   );
   ```

4. **Use CSS custom properties** for dynamic styling:
   ```css
   .adaptive-component {
     font-size: var(--accessibility-font-size, 1em);
     contrast: var(--accessibility-contrast, 1);
   }
   ```

## Error Handling

```tsx
// Component-level error boundaries
function AdaptiveWrapper({ children }) {
  return (
    <ErrorBoundary
      fallback={<div>Adaptive UI error - using fallback</div>}
      onError={(error) => console.error('Adaptive UI error:', error)}
    >
      {children}
    </ErrorBoundary>
  );
}

// Graceful degradation
function AdaptiveFeature() {
  const { adaptiveUIEnabled } = useDeveloperStore();
  
  if (!adaptiveUIEnabled) {
    return <StandardFeature />;
  }
  
  try {
    return <EnhancedAdaptiveFeature />;
  } catch (error) {
    console.warn('Adaptive feature failed, using fallback:', error);
    return <StandardFeature />;
  }
}
```

## Types Reference

```tsx
// Key enums
enum FlowStateLevel { DISTRACTED, FOCUSED, DEEP_FOCUS, FLOW, PEAK_FLOW }
enum ActivityType { CODING, DEBUGGING, REVIEWING, PLANNING, LEARNING, BREAK }
enum AdaptationType { LAYOUT_CHANGE, VISUAL_ADJUSTMENT, ACCESSIBILITY_ENHANCEMENT, INTERACTION_MODIFICATION, CONTENT_PRIORITIZATION }
enum AdaptationLevel { NONE, LOW, MODERATE, HIGH, MAXIMUM }
enum AccessibilityLevel { NONE, MILD, MODERATE, HIGH, SEVERE }

// Key interfaces
interface UIAdaptation { id, type, target, modification, duration, reversible, trigger, timestamp }
interface AdaptationRule { id, name, trigger, adaptations, priority, effectiveness, userAcceptanceRate, isActive }
interface DeveloperState { focusLevel, stressLevel, energyLevel, creativityScore, flowState, lastBreakTime, codingSessionStart, currentActivity }
interface WellnessMetrics { eyeStrainLevel, mentalFatigue, physicalDiscomfort, hydrationLevel, recommendedBreaks }
```