# Adaptive UI System

An intelligent user interface that adapts to developer state, context, and needs in real-time.

## ✨ Features

- 🧠 **Smart State Detection** - Monitors flow state, stress, fatigue, and activity
- 🎨 **Dynamic UI Adaptation** - Automatic layout, theme, and interaction adjustments  
- ♿ **Accessibility Enhancement** - Fatigue compensation and stress reduction
- 🤖 **Machine Learning** - Learns user preferences and improves over time
- 📊 **Analytics & Validation** - Tracks effectiveness and user satisfaction

## 🚀 Quick Start

```tsx
import { AdaptiveUIOrchestrator } from '@/components/adaptive/AdaptiveUIOrchestrator';

function App() {
  return (
    <div>
      <AdaptiveUIOrchestrator enabled={true} />
      {/* Your app content */}
    </div>
  );
}
```

## 📖 Documentation

- [Complete Documentation](./docs/adaptive-ui.md) - Full API reference and examples
- [Quick Reference](./docs/adaptive-ui-quick-reference.md) - Cheat sheet for developers

## 🏗️ Architecture

```
AdaptiveUIOrchestrator
├── FlowStateAdapter      # Flow state based adaptations
├── BiometricUIAdapter    # Biometric and wellness adaptations  
├── AccessibilityAdapter  # Dynamic accessibility features
├── ContextualLayoutManager # Activity-based layout optimization
├── PersonalizationEngine  # ML-driven preference learning
└── AdaptationRulesEngine  # Configurable rule processing
```

## 🎯 Adaptation Types

| Type | Description | Examples |
|------|-------------|----------|
| **Flow State** | Adapts to focus levels | Minimal UI for peak flow, wellness features when distracted |
| **Biometric** | Responds to physical state | Posture alerts, eye strain compensation |
| **Accessibility** | Dynamic accessibility | Font scaling, contrast enhancement, cognitive support |
| **Contextual** | Activity-based optimization | Debug tools for debugging, review tools for code review |
| **Temporal** | Time and session aware | Break reminders, session length adaptations |

## 🧪 Testing

```bash
# Run all adaptive UI tests
npm test -- --testPathPattern=adaptive

# Run demo scenarios
npm run dev
# Navigate to /demo/adaptive-ui
```

## 🔧 Configuration

```tsx
// Adaptation intensity levels
enum AdaptationLevel {
  LOW = 'low',        // Subtle changes only
  MODERATE = 'moderate', // Balanced adaptations  
  HIGH = 'high'       // Aggressive adaptations
}

// Enable/disable system
const { enableAdaptiveUI } = useDeveloperStore();
enableAdaptiveUI(true);
```

## 📈 Examples

### Flow State Adaptation
```tsx
// Peak flow → Minimal distractions
// Distracted → Wellness features
// Deep focus → Essential tools only
```

### Fatigue Compensation
```tsx
// High fatigue → Larger fonts, higher contrast
// Eye strain → Reduced motion, break suggestions
// Stress → Calming colors, breathing guides
```

### Activity Context
```tsx
// Debugging → Debug tools prioritized
// Code review → Diff and collaboration tools
// Planning → Roadmap and task management
```

## 🛠️ Components

| Component | Purpose |
|-----------|---------|
| `AdaptiveUIOrchestrator` | Main coordinator |
| `AdaptiveNavigation` | Context-aware navigation |
| `AccessibilityAdapter` | Accessibility enhancements |
| `AdaptiveUIDemo` | Demo scenarios and testing |

## 📊 Monitoring

- Real-time adaptation tracking
- User satisfaction scoring  
- Effectiveness analytics
- A/B testing support
- Performance monitoring

## 🔐 Privacy & Security

- Local processing by default
- Anonymized biometric data
- User consent for all features
- Secure data transmission
- Clear privacy controls

## 🤝 Contributing

1. Add comprehensive tests for new features
2. Update TypeScript interfaces
3. Document changes in both guides
4. Use validation system to test adaptations
5. Consider accessibility impact

## 📝 License

This project is part of the Developer Wellness Dashboard system.

---

For detailed documentation, see [docs/adaptive-ui.md](./docs/adaptive-ui.md)