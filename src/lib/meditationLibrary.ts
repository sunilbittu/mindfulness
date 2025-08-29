import {
  MeditationProgram,
  MeditationSession,
  MeditationTheme,
  CodingChallenge,
  AudioCue,
  MeditationPreferences,
  SessionProgress
} from '../types';

export interface MeditationStep {
  id: string;
  instruction: string;
  duration: number; // seconds
  type: 'breathing' | 'mindfulness' | 'visualization' | 'body_scan' | 'focus';
  audioCue?: AudioCue;
  visualCue?: {
    type: 'breath_circle' | 'progress_bar' | 'text' | 'waves';
    content?: string;
  };
}

export interface CodingMeditationProgram extends MeditationProgram {
  codingContext: {
    challenges: CodingChallenge[];
    debuggingFocus: boolean;
    creativityBooster: boolean;
    stressReduction: boolean;
  };
}

/**
 * Comprehensive Meditation Library
 * Specialized meditation programs for developers and coding contexts
 */
export class MeditationLibrary {
  private programs: Map<string, CodingMeditationProgram> = new Map();
  private audioContext: AudioContext | null = null;
  private currentSession: MeditationSession | null = null;

  constructor() {
    this.initializePrograms();
    this.initializeAudioContext();
  }

  /**
   * Initialize meditation programs
   */
  private initializePrograms(): void {
    // Pre-Coding Focus Session
    this.programs.set('focus-pre-coding', {
      id: 'focus-pre-coding',
      name: 'Pre-Coding Focus',
      description: 'Center your mind before starting a coding session',
      duration: 300, // 5 minutes
      difficulty: 'beginner',
      theme: MeditationTheme.FOCUS,
      instructor: 'AI Guide',
      tags: ['focus', 'preparation', 'coding'],
      steps: [
        {
          id: 'settle-1',
          instruction: 'Sit comfortably at your workstation. Close your eyes and take three deep breaths.',
          duration: 30,
          type: 'breathing',
          audioCue: { type: 'bell', volume: 0.5 },
          visualCue: { type: 'breath_circle' }
        },
        {
          id: 'intention-1',
          instruction: 'Set your intention for this coding session. What do you want to accomplish?',
          duration: 60,
          type: 'mindfulness',
          visualCue: { type: 'text', content: 'What is your coding intention?' }
        },
        {
          id: 'breath-focus',
          instruction: 'Focus on your breath. With each exhale, release any tension or distractions.',
          duration: 120,
          type: 'breathing',
          visualCue: { type: 'breath_circle' }
        },
        {
          id: 'mind-clarity',
          instruction: 'Visualize your mind as a clear, organized workspace. See yourself coding with focus and clarity.',
          duration: 60,
          type: 'visualization'
        },
        {
          id: 'transition',
          instruction: 'Slowly open your eyes and begin your coding session with renewed focus.',
          duration: 30,
          type: 'mindfulness',
          audioCue: { type: 'chime', volume: 0.3 }
        }
      ],
      codingContext: {
        challenges: [CodingChallenge.FOCUS_IMPROVEMENT],
        debuggingFocus: false,
        creativityBooster: true,
        stressReduction: true
      }
    });

    // Debugging Stress Relief
    this.programs.set('debug-stress-relief', {
      id: 'debug-stress-relief',
      name: 'Debugging Stress Relief',
      description: 'Calm your mind when stuck on difficult bugs',
      duration: 180, // 3 minutes
      difficulty: 'beginner',
      theme: MeditationTheme.STRESS_RELIEF,
      instructor: 'AI Guide',
      tags: ['debugging', 'stress', 'problem-solving'],
      steps: [
        {
          id: 'acknowledge',
          instruction: 'Acknowledge the frustration without judgment. It\'s normal to feel stuck.',
          duration: 30,
          type: 'mindfulness',
          audioCue: { type: 'ambient', volume: 0.4 }
        },
        {
          id: 'release-tension',
          instruction: 'Take five deep breaths. With each exhale, release the mental tension.',
          duration: 60,
          type: 'breathing',
          visualCue: { type: 'breath_circle' }
        },
        {
          id: 'fresh-perspective',
          instruction: 'Imagine stepping back from the code. See the problem from a bird\'s eye view.',
          duration: 60,
          type: 'visualization'
        },
        {
          id: 'return-refreshed',
          instruction: 'Return to your code with a fresh, calm perspective. The solution will come.',
          duration: 30,
          type: 'mindfulness',
          audioCue: { type: 'bell', volume: 0.3 }
        }
      ],
      codingContext: {
        challenges: [CodingChallenge.DEBUGGING_PATIENCE],
        debuggingFocus: true,
        creativityBooster: false,
        stressReduction: true
      }
    });

    // Creative Problem Solving
    this.programs.set('creative-boost', {
      id: 'creative-boost',
      name: 'Creative Problem Solving',
      description: 'Unlock creative thinking for complex coding challenges',
      duration: 420, // 7 minutes
      difficulty: 'intermediate',
      theme: MeditationTheme.CREATIVITY,
      instructor: 'AI Guide',
      tags: ['creativity', 'innovation', 'problem-solving'],
      steps: [
        {
          id: 'relax-body',
          instruction: 'Relax your entire body, starting from your toes up to your head.',
          duration: 60,
          type: 'body_scan',
          audioCue: { type: 'ambient', volume: 0.3 }
        },
        {
          id: 'quiet-mind',
          instruction: 'Let thoughts flow without attachment. Don\'t try to solve anything yet.',
          duration: 90,
          type: 'mindfulness',
          visualCue: { type: 'waves' }
        },
        {
          id: 'open-awareness',
          instruction: 'Expand your awareness. Imagine your mind as an open, spacious sky.',
          duration: 120,
          type: 'visualization'
        },
        {
          id: 'creative-flow',
          instruction: 'Allow creative solutions to bubble up naturally. Trust your intuition.',
          duration: 90,
          type: 'visualization'
        },
        {
          id: 'integration',
          instruction: 'Gently return to your coding with an open, creative mindset.',
          duration: 60,
          type: 'mindfulness',
          audioCue: { type: 'chime', volume: 0.5 }
        }
      ],
      codingContext: {
        challenges: [CodingChallenge.CREATIVE_THINKING, CodingChallenge.ALGORITHM_DESIGN],
        debuggingFocus: false,
        creativityBooster: true,
        stressReduction: false
      }
    });

    // End-of-Day Decompression
    this.programs.set('end-day-decompress', {
      id: 'end-day-decompress',
      name: 'End-of-Day Decompression',
      description: 'Release coding stress and transition to personal time',
      duration: 600, // 10 minutes
      difficulty: 'beginner',
      theme: MeditationTheme.STRESS_RELIEF,
      instructor: 'AI Guide',
      tags: ['decompression', 'transition', 'work-life-balance'],
      steps: [
        {
          id: 'review-day',
          instruction: 'Reflect on your coding accomplishments today. Acknowledge your efforts.',
          duration: 60,
          type: 'mindfulness'
        },
        {
          id: 'release-work',
          instruction: 'Visualize leaving work thoughts at your desk. See yourself stepping away.',
          duration: 120,
          type: 'visualization',
          audioCue: { type: 'ambient', volume: 0.4 }
        },
        {
          id: 'body-release',
          instruction: 'Scan your body for tension from sitting and coding. Release each area.',
          duration: 180,
          type: 'body_scan'
        },
        {
          id: 'gratitude',
          instruction: 'Feel gratitude for your skills, your growth, and the problems you solved.',
          duration: 120,
          type: 'mindfulness'
        },
        {
          id: 'transition',
          instruction: 'Open your eyes refreshed, ready to enjoy your personal time.',
          duration: 120,
          type: 'mindfulness',
          audioCue: { type: 'bell', volume: 0.6 }
        }
      ],
      codingContext: {
        challenges: [CodingChallenge.WORK_LIFE_BALANCE],
        debuggingFocus: false,
        creativityBooster: false,
        stressReduction: true
      }
    });

    // Quick Reset (Micro-meditation)
    this.programs.set('quick-reset', {
      id: 'quick-reset',
      name: 'Quick Mental Reset',
      description: '2-minute reset between coding tasks',
      duration: 120, // 2 minutes
      difficulty: 'beginner',
      theme: MeditationTheme.FOCUS,
      instructor: 'AI Guide',
      tags: ['quick', 'reset', 'micro-break'],
      steps: [
        {
          id: 'pause',
          instruction: 'Pause everything. Take a moment to just be present.',
          duration: 15,
          type: 'mindfulness',
          audioCue: { type: 'bell', volume: 0.4 }
        },
        {
          id: 'deep-breaths',
          instruction: 'Take five deep, conscious breaths. Count each one.',
          duration: 45,
          type: 'breathing',
          visualCue: { type: 'breath_circle' }
        },
        {
          id: 'clear-mind',
          instruction: 'Clear your mental workspace. Let go of the previous task.',
          duration: 45,
          type: 'mindfulness'
        },
        {
          id: 'fresh-start',
          instruction: 'Open your eyes with a clear, focused mind for your next task.',
          duration: 15,
          type: 'mindfulness',
          audioCue: { type: 'chime', volume: 0.3 }
        }
      ],
      codingContext: {
        challenges: [CodingChallenge.TASK_SWITCHING],
        debuggingFocus: false,
        creativityBooster: false,
        stressReduction: true
      }
    });

    // Deep Focus Session
    this.programs.set('deep-focus', {
      id: 'deep-focus',
      name: 'Deep Focus Cultivation',
      description: 'Develop sustained attention for complex coding work',
      duration: 900, // 15 minutes
      difficulty: 'advanced',
      theme: MeditationTheme.FOCUS,
      instructor: 'AI Guide',
      tags: ['focus', 'concentration', 'deep-work'],
      steps: [
        {
          id: 'preparation',
          instruction: 'Sit in your coding position. Adjust for comfort and alertness.',
          duration: 60,
          type: 'mindfulness'
        },
        {
          id: 'breath-anchor',
          instruction: 'Establish your breath as an anchor. Return here when mind wanders.',
          duration: 180,
          type: 'breathing',
          visualCue: { type: 'breath_circle' }
        },
        {
          id: 'single-point',
          instruction: 'Focus on a single point of concentration. Practice sustained attention.',
          duration: 300,
          type: 'focus'
        },
        {
          id: 'expand-awareness',
          instruction: 'Expand focus to include peripheral awareness while maintaining center.',
          duration: 240,
          type: 'mindfulness'
        },
        {
          id: 'integration',
          instruction: 'Carry this focused attention into your coding work.',
          duration: 120,
          type: 'mindfulness',
          audioCue: { type: 'bell', volume: 0.5 }
        }
      ],
      codingContext: {
        challenges: [CodingChallenge.SUSTAINED_ATTENTION, CodingChallenge.DEEP_WORK],
        debuggingFocus: false,
        creativityBooster: false,
        stressReduction: false
      }
    });
  }

  /**
   * Initialize audio context for meditation sounds
   */
  private initializeAudioContext(): void {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Audio context not supported:', error);
    }
  }

  /**
   * Get all available meditation programs
   */
  getAllPrograms(): CodingMeditationProgram[] {
    return Array.from(this.programs.values());
  }

  /**
   * Get programs by theme
   */
  getProgramsByTheme(theme: MeditationTheme): CodingMeditationProgram[] {
    return this.getAllPrograms().filter(program => program.theme === theme);
  }

  /**
   * Get programs by coding challenge
   */
  getProgramsByChallenge(challenge: CodingChallenge): CodingMeditationProgram[] {
    return this.getAllPrograms().filter(program => 
      program.codingContext.challenges.includes(challenge)
    );
  }

  /**
   * Get programs by duration
   */
  getProgramsByDuration(minDuration: number, maxDuration: number): CodingMeditationProgram[] {
    return this.getAllPrograms().filter(program => 
      program.duration >= minDuration && program.duration <= maxDuration
    );
  }

  /**
   * Get recommended programs based on current state
   */
  getRecommendedPrograms(
    stressLevel: number,
    focusLevel: number,
    timeAvailable: number,
    preferences: MeditationPreferences
  ): CodingMeditationProgram[] {
    let recommendations: CodingMeditationProgram[] = [];

    // Filter by available time
    const timeFiltered = this.getProgramsByDuration(0, timeAvailable);

    // High stress - prioritize stress relief
    if (stressLevel > 70) {
      recommendations = timeFiltered.filter(p => 
        p.theme === MeditationTheme.STRESS_RELIEF || p.codingContext.stressReduction
      );
    }
    // Low focus - prioritize focus programs
    else if (focusLevel < 50) {
      recommendations = timeFiltered.filter(p => 
        p.theme === MeditationTheme.FOCUS
      );
    }
    // Creative work - suggest creativity boosters
    else if (preferences.preferredThemes?.includes(MeditationTheme.CREATIVITY)) {
      recommendations = timeFiltered.filter(p => 
        p.codingContext.creativityBooster
      );
    }
    // Default to beginner-friendly programs
    else {
      recommendations = timeFiltered.filter(p => 
        p.difficulty === 'beginner'
      );
    }

    // Sort by user preferences
    recommendations.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;

      // Preferred themes
      if (preferences.preferredThemes?.includes(a.theme)) scoreA += 10;
      if (preferences.preferredThemes?.includes(b.theme)) scoreB += 10;

      // Preferred instructors
      if (preferences.preferredInstructors?.includes(a.instructor)) scoreA += 5;
      if (preferences.preferredInstructors?.includes(b.instructor)) scoreB += 5;

      // Difficulty preference
      if (preferences.experienceLevel === a.difficulty) scoreA += 3;
      if (preferences.experienceLevel === b.difficulty) scoreB += 3;

      return scoreB - scoreA;
    });

    return recommendations.slice(0, 5); // Top 5 recommendations
  }

  /**
   * Start a meditation session
   */
  async startSession(
    programId: string,
    preferences: MeditationPreferences
  ): Promise<MeditationSession | null> {
    const program = this.programs.get(programId);
    if (!program) return null;

    this.currentSession = {
      id: Date.now().toString(),
      programId: program.id,
      startTime: new Date(),
      endTime: null,
      completed: false,
      progress: {
        currentStep: 0,
        totalSteps: program.steps.length,
        timeElapsed: 0,
        completionPercentage: 0
      },
      userRating: null,
      notes: ''
    };

    return this.currentSession;
  }

  /**
   * Update session progress
   */
  updateSessionProgress(stepIndex: number, timeElapsed: number): void {
    if (!this.currentSession) return;

    const program = this.programs.get(this.currentSession.programId);
    if (!program) return;

    this.currentSession.progress = {
      currentStep: stepIndex,
      totalSteps: program.steps.length,
      timeElapsed,
      completionPercentage: Math.min(100, (stepIndex / program.steps.length) * 100)
    };
  }

  /**
   * Complete current session
   */
  completeSession(rating: number, notes?: string): MeditationSession | null {
    if (!this.currentSession) return null;

    this.currentSession.endTime = new Date();
    this.currentSession.completed = true;
    this.currentSession.userRating = rating;
    this.currentSession.notes = notes || '';
    this.currentSession.progress.completionPercentage = 100;

    const completedSession = { ...this.currentSession };
    this.currentSession = null;

    return completedSession;
  }

  /**
   * Get current session
   */
  getCurrentSession(): MeditationSession | null {
    return this.currentSession;
  }

  /**
   * Generate audio cue
   */
  async playAudioCue(cue: AudioCue): Promise<void> {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Configure based on cue type
      switch (cue.type) {
        case 'bell':
          oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
          break;
        case 'chime':
          oscillator.frequency.setValueAtTime(1200, this.audioContext.currentTime);
          break;
        case 'gong':
          oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
          break;
        case 'ambient':
          oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
          oscillator.type = 'sine';
          break;
      }

      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(cue.volume || 0.5, this.audioContext.currentTime + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 1);
    } catch (error) {
      console.error('Failed to play audio cue:', error);
    }
  }

  /**
   * Get program statistics
   */
  getProgramStats(programId: string): {
    averageRating: number;
    completionRate: number;
    totalSessions: number;
  } {
    // In a real implementation, this would query session history
    return {
      averageRating: 4.2,
      completionRate: 85,
      totalSessions: 0
    };
  }
}

// Singleton instance
export const meditationLibrary = new MeditationLibrary();