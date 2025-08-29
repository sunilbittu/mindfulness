import { Exercise, BreakType } from '../types';

export interface ExerciseCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  exercises: Exercise[];
}

export interface ExerciseInstruction {
  step: number;
  instruction: string;
  duration?: number; // seconds
  repetitions?: number;
  imageUrl?: string;
  videoUrl?: string;
}

export interface DetailedExercise extends Exercise {
  id: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  benefits: string[];
  instructions: ExerciseInstruction[];
  precautions: string[];
  variations: string[];
  equipment?: string[];
  caloriesBurned?: number;
  targetAudience: string[];
  videoUrl?: string;
  thumbnailUrl?: string;
}

export interface ExerciseFilter {
  category?: string;
  bodyPart?: string[];
  difficulty?: string;
  duration?: { min: number; max: number };
  breakType?: BreakType;
}

/**
 * Comprehensive Exercise Library System
 * Manages exercises, categories, and provides intelligent exercise selection
 */
export class ExerciseLibrary {
  private exercises: DetailedExercise[] = [];
  private categories: ExerciseCategory[] = [];

  constructor() {
    this.initializeExercises();
    this.initializeCategories();
  }

  /**
   * Initialize comprehensive exercise database
   */
  private initializeExercises(): void {
    this.exercises = [
      // Micro Break Exercises (30 seconds - 2 minutes)
      {
        id: 'deep-breathing',
        name: 'Deep Breathing Reset',
        description: 'Quick breathing exercise to reset focus and reduce stress',
        duration: 60,
        bodyPart: ['respiratory', 'mental'],
        category: 'breathing',
        difficulty: 'beginner',
        benefits: [
          'Reduces stress and anxiety',
          'Improves focus and concentration',
          'Lowers heart rate',
          'Increases oxygen flow to brain'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Sit comfortably with your back straight',
            duration: 5
          },
          {
            step: 2,
            instruction: 'Place one hand on your chest, one on your belly',
            duration: 5
          },
          {
            step: 3,
            instruction: 'Breathe in slowly through your nose for 4 counts',
            duration: 4,
            repetitions: 5
          },
          {
            step: 4,
            instruction: 'Hold your breath for 4 counts',
            duration: 4,
            repetitions: 5
          },
          {
            step: 5,
            instruction: 'Exhale slowly through your mouth for 6 counts',
            duration: 6,
            repetitions: 5
          }
        ],
        precautions: [
          'Stop if you feel dizzy or lightheaded',
          'Don\'t force your breathing'
        ],
        variations: [
          '4-7-8 breathing technique',
          'Box breathing (4-4-4-4)',
          'Alternate nostril breathing'
        ],
        targetAudience: ['all developers', 'high stress', 'anxiety'],
        caloriesBurned: 2
      },
      
      {
        id: 'eye-exercise',
        name: '20-20-20 Eye Exercise',
        description: 'Reduce eye strain with focused distance gazing',
        duration: 20,
        bodyPart: ['eyes'],
        category: 'eye-care',
        difficulty: 'beginner',
        benefits: [
          'Reduces eye strain and dryness',
          'Improves focus flexibility',
          'Prevents computer vision syndrome',
          'Relaxes eye muscles'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Look away from your screen',
            duration: 2
          },
          {
            step: 2,
            instruction: 'Find an object 20 feet (6 meters) away',
            duration: 3
          },
          {
            step: 3,
            instruction: 'Focus on the distant object for 20 seconds',
            duration: 20
          },
          {
            step: 4,
            instruction: 'Blink rapidly 10 times',
            repetitions: 10
          }
        ],
        precautions: ['Don\'t strain to focus on distant objects'],
        variations: [
          'Focus on multiple objects at different distances',
          'Combine with gentle head movements',
          'Practice with closed eyes occasionally'
        ],
        targetAudience: ['screen workers', 'eye strain', 'long coding sessions']
      },

      {
        id: 'neck-stretch',
        name: 'Gentle Neck Stretches',
        description: 'Release tension in neck and shoulders from forward head posture',
        duration: 120,
        bodyPart: ['neck', 'shoulders'],
        category: 'stretching',
        difficulty: 'beginner',
        benefits: [
          'Relieves neck tension and stiffness',
          'Improves posture',
          'Reduces headaches',
          'Increases range of motion'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Sit up straight with shoulders relaxed',
            duration: 5
          },
          {
            step: 2,
            instruction: 'Slowly tilt your head to the right, ear toward shoulder',
            duration: 15
          },
          {
            step: 3,
            instruction: 'Hold the stretch, feeling the left side lengthen',
            duration: 15
          },
          {
            step: 4,
            instruction: 'Return to center and repeat on the left side',
            duration: 15
          },
          {
            step: 5,
            instruction: 'Slowly look up toward the ceiling',
            duration: 10
          },
          {
            step: 6,
            instruction: 'Gently lower chin toward chest',
            duration: 10
          },
          {
            step: 7,
            instruction: 'Perform slow, controlled neck circles',
            repetitions: 5
          }
        ],
        precautions: [
          'Move slowly and gently',
          'Stop if you feel pain or dizziness',
          'Don\'t force any movement'
        ],
        variations: [
          'Add gentle resistance with your hand',
          'Perform standing vs sitting',
          'Include upper trap stretches'
        ],
        targetAudience: ['forward head posture', 'neck pain', 'tension headaches']
      },

      // Short Break Exercises (2-10 minutes)
      {
        id: 'desk-yoga-sequence',
        name: 'Desk Yoga Flow',
        description: 'Complete yoga sequence for desk workers',
        duration: 300,
        bodyPart: ['full body', 'spine', 'hips'],
        category: 'yoga',
        difficulty: 'beginner',
        benefits: [
          'Improves flexibility and posture',
          'Reduces muscle tension',
          'Increases energy levels',
          'Promotes mental clarity'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Seated Mountain Pose - sit tall with crown reaching up',
            duration: 30
          },
          {
            step: 2,
            instruction: 'Neck rolls - 5 slow circles each direction',
            repetitions: 5
          },
          {
            step: 3,
            instruction: 'Shoulder blade squeezes - pull shoulder blades together',
            repetitions: 10
          },
          {
            step: 4,
            instruction: 'Seated twist - place hand on opposite knee, twist gently',
            duration: 30
          },
          {
            step: 5,
            instruction: 'Hip circles - lift one knee, circle the hip',
            repetitions: 8
          },
          {
            step: 6,
            instruction: 'Ankle circles - lift feet, circle ankles',
            repetitions: 8
          },
          {
            step: 7,
            instruction: 'Standing forward fold - hang arms down, sway gently',
            duration: 45
          }
        ],
        precautions: [
          'Listen to your body',
          'Don\'t push into pain',
          'Modify as needed for your space'
        ],
        variations: [
          'Add arm reaches and side bends',
          'Include standing poses if space allows',
          'Extend holds for deeper stretches'
        ],
        targetAudience: ['all developers', 'stiffness', 'low energy'],
        caloriesBurned: 25
      },

      {
        id: 'cardio-boost',
        name: 'Quick Cardio Boost',
        description: 'Energizing cardio exercises to get blood flowing',
        duration: 240,
        bodyPart: ['cardiovascular', 'full body'],
        category: 'cardio',
        difficulty: 'intermediate',
        benefits: [
          'Increases heart rate and circulation',
          'Boosts energy and alertness',
          'Improves mood',
          'Burns calories'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Marching in place - lift knees high',
            duration: 30
          },
          {
            step: 2,
            instruction: 'Arm circles - large circles forward and backward',
            duration: 30
          },
          {
            step: 3,
            instruction: 'Jumping jacks or step-touches',
            duration: 45,
            repetitions: 20
          },
          {
            step: 4,
            instruction: 'High knees - bring knees up toward chest',
            duration: 30
          },
          {
            step: 5,
            instruction: 'Butt kicks - heel to glute',
            duration: 30
          },
          {
            step: 6,
            instruction: 'Shadow boxing - punch combinations',
            duration: 45
          }
        ],
        precautions: [
          'Start slowly if you\'re not warmed up',
          'Modify intensity based on fitness level',
          'Stay hydrated'
        ],
        variations: [
          'Add resistance with water bottles',
          'Include mountain climbers or burpees',
          'Modify for low-impact versions'
        ],
        targetAudience: ['low energy', 'need alertness boost', 'fitness-minded'],
        caloriesBurned: 45
      },

      // Medium Break Exercises (10-20 minutes)
      {
        id: 'walking-meditation',
        name: 'Mindful Walking',
        description: 'Combine gentle movement with mindfulness practice',
        duration: 600,
        bodyPart: ['legs', 'mental', 'cardiovascular'],
        category: 'mindfulness',
        difficulty: 'beginner',
        benefits: [
          'Reduces stress and anxiety',
          'Improves mood and creativity',
          'Gentle cardiovascular exercise',
          'Enhances mindfulness and presence'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Begin walking at a comfortable, slow pace',
            duration: 60
          },
          {
            step: 2,
            instruction: 'Focus on the sensation of your feet touching the ground',
            duration: 120
          },
          {
            step: 3,
            instruction: 'Notice your surroundings without judgment',
            duration: 120
          },
          {
            step: 4,
            instruction: 'If your mind wanders, gently return focus to walking',
            duration: 180
          },
          {
            step: 5,
            instruction: 'End with 3 deep breaths standing still',
            duration: 120
          }
        ],
        precautions: [
          'Choose a safe walking route',
          'Be aware of your surroundings',
          'Wear appropriate footwear'
        ],
        variations: [
          'Indoor walking meditation',
          'Walking with specific breathing patterns',
          'Gratitude walking - focus on things you\'re grateful for'
        ],
        targetAudience: ['high stress', 'creativity block', 'mental fatigue'],
        caloriesBurned: 75
      },

      {
        id: 'strength-routine',
        name: 'Office Strength Circuit',
        description: 'Bodyweight exercises to build strength and counteract sitting',
        duration: 900,
        bodyPart: ['full body', 'core', 'glutes'],
        category: 'strength',
        difficulty: 'intermediate',
        benefits: [
          'Builds functional strength',
          'Improves posture muscles',
          'Increases metabolism',
          'Counteracts effects of prolonged sitting'
        ],
        instructions: [
          {
            step: 1,
            instruction: 'Wall push-ups - hands against wall, push body away',
            repetitions: 15,
            duration: 60
          },
          {
            step: 2,
            instruction: 'Chair squats - sit and stand from chair without hands',
            repetitions: 12,
            duration: 90
          },
          {
            step: 3,
            instruction: 'Calf raises - rise up on toes',
            repetitions: 20,
            duration: 60
          },
          {
            step: 4,
            instruction: 'Standing hip bridges - squeeze glutes',
            repetitions: 15,
            duration: 75
          },
          {
            step: 5,
            instruction: 'Tricep dips using chair edge',
            repetitions: 10,
            duration: 90
          },
          {
            step: 6,
            instruction: 'Standing core twists with arms crossed',
            repetitions: 20,
            duration: 60
          }
        ],
        precautions: [
          'Use stable furniture only',
          'Start with fewer repetitions if needed',
          'Stop if you feel joint pain'
        ],
        variations: [
          'Add more repetitions as you get stronger',
          'Hold positions for isometric challenge',
          'Add resistance bands if available'
        ],
        targetAudience: ['sedentary workers', 'want to build strength', 'posture improvement'],
        equipment: ['sturdy chair', 'wall space'],
        caloriesBurned: 120
      }
    ];
  }

  /**
   * Initialize exercise categories
   */
  private initializeCategories(): void {
    this.categories = [
      {
        id: 'breathing',
        name: 'Breathing & Relaxation',
        description: 'Exercises focused on breath work and stress reduction',
        icon: '🫁',
        exercises: this.exercises.filter(ex => ex.category === 'breathing')
      },
      {
        id: 'eye-care',
        name: 'Eye Care',
        description: 'Exercises to reduce eye strain and improve vision health',
        icon: '👁️',
        exercises: this.exercises.filter(ex => ex.category === 'eye-care')
      },
      {
        id: 'stretching',
        name: 'Stretching',
        description: 'Stretches to improve flexibility and reduce tension',
        icon: '🤸',
        exercises: this.exercises.filter(ex => ex.category === 'stretching')
      },
      {
        id: 'yoga',
        name: 'Desk Yoga',
        description: 'Yoga sequences adapted for the office environment',
        icon: '🧘',
        exercises: this.exercises.filter(ex => ex.category === 'yoga')
      },
      {
        id: 'cardio',
        name: 'Cardio & Energy',
        description: 'Quick cardio exercises to boost energy and circulation',
        icon: '❤️',
        exercises: this.exercises.filter(ex => ex.category === 'cardio')
      },
      {
        id: 'strength',
        name: 'Strength & Posture',
        description: 'Strength exercises to improve posture and counteract sitting',
        icon: '💪',
        exercises: this.exercises.filter(ex => ex.category === 'strength')
      },
      {
        id: 'mindfulness',
        name: 'Mindfulness & Walking',
        description: 'Mindful movement and walking exercises',
        icon: '🚶',
        exercises: this.exercises.filter(ex => ex.category === 'mindfulness')
      }
    ];
  }

  /**
   * Get all exercise categories
   */
  getCategories(): ExerciseCategory[] {
    return this.categories;
  }

  /**
   * Get exercises by category
   */
  getExercisesByCategory(categoryId: string): DetailedExercise[] {
    return this.exercises.filter(exercise => exercise.category === categoryId);
  }

  /**
   * Get exercise by ID
   */
  getExerciseById(id: string): DetailedExercise | undefined {
    return this.exercises.find(exercise => exercise.id === id);
  }

  /**
   * Filter exercises based on criteria
   */
  filterExercises(filter: ExerciseFilter): DetailedExercise[] {
    return this.exercises.filter(exercise => {
      // Category filter
      if (filter.category && exercise.category !== filter.category) {
        return false;
      }

      // Body part filter
      if (filter.bodyPart && filter.bodyPart.length > 0) {
        const hasMatchingBodyPart = filter.bodyPart.some(part =>
          exercise.bodyPart.some(exerciseBodyPart =>
            exerciseBodyPart.toLowerCase().includes(part.toLowerCase())
          )
        );
        if (!hasMatchingBodyPart) return false;
      }

      // Difficulty filter
      if (filter.difficulty && exercise.difficulty !== filter.difficulty) {
        return false;
      }

      // Duration filter
      if (filter.duration) {
        if (exercise.duration < filter.duration.min || exercise.duration > filter.duration.max) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Get exercises suitable for specific break type
   */
  getExercisesForBreakType(breakType: BreakType): DetailedExercise[] {
    const durationRanges = {
      [BreakType.MICRO]: { min: 0, max: 120 },
      [BreakType.SHORT]: { min: 120, max: 600 },
      [BreakType.MEDIUM]: { min: 600, max: 1200 },
      [BreakType.LONG]: { min: 1200, max: 3600 }
    };

    return this.filterExercises({ duration: durationRanges[breakType] });
  }

  /**
   * Get recommended exercises based on user profile and current state
   */
  getRecommendedExercises(
    breakType: BreakType,
    bodyPartsToTarget: string[],
    userPreferences: string[] = [],
    excludeExercises: string[] = []
  ): DetailedExercise[] {
    let suitable = this.getExercisesForBreakType(breakType);

    // Filter by body parts if specified
    if (bodyPartsToTarget.length > 0) {
      suitable = suitable.filter(exercise =>
        bodyPartsToTarget.some(part =>
          exercise.bodyPart.some(exerciseBodyPart =>
            exerciseBodyPart.toLowerCase().includes(part.toLowerCase())
          )
        )
      );
    }

    // Exclude specific exercises
    if (excludeExercises.length > 0) {
      suitable = suitable.filter(exercise => !excludeExercises.includes(exercise.id));
    }

    // Sort by user preferences and difficulty
    suitable.sort((a, b) => {
      // Prefer exercises matching user preferences
      const aMatches = userPreferences.some(pref =>
        a.targetAudience.some(audience => audience.toLowerCase().includes(pref.toLowerCase()))
      );
      const bMatches = userPreferences.some(pref =>
        b.targetAudience.some(audience => audience.toLowerCase().includes(pref.toLowerCase()))
      );

      if (aMatches && !bMatches) return -1;
      if (!aMatches && bMatches) return 1;

      // Then by difficulty (beginner first)
      const difficultyOrder = { beginner: 0, intermediate: 1, advanced: 2 };
      return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
    });

    return suitable.slice(0, 5); // Return top 5 recommendations
  }

  /**
   * Search exercises by name or description
   */
  searchExercises(query: string): DetailedExercise[] {
    const lowercaseQuery = query.toLowerCase();
    return this.exercises.filter(exercise =>
      exercise.name.toLowerCase().includes(lowercaseQuery) ||
      exercise.description.toLowerCase().includes(lowercaseQuery) ||
      exercise.bodyPart.some(part => part.toLowerCase().includes(lowercaseQuery)) ||
      exercise.benefits.some(benefit => benefit.toLowerCase().includes(lowercaseQuery))
    );
  }

  /**
   * Get exercise statistics
   */
  getLibraryStats(): {
    totalExercises: number;
    categoriesCount: number;
    avgDuration: number;
    difficultyDistribution: Record<string, number>;
  } {
    const difficultyCount = this.exercises.reduce((acc, exercise) => {
      acc[exercise.difficulty] = (acc[exercise.difficulty] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const avgDuration = this.exercises.reduce((sum, ex) => sum + ex.duration, 0) / this.exercises.length;

    return {
      totalExercises: this.exercises.length,
      categoriesCount: this.categories.length,
      avgDuration: Math.round(avgDuration),
      difficultyDistribution: difficultyCount
    };
  }

  /**
   * Add custom exercise
   */
  addCustomExercise(exercise: DetailedExercise): void {
    // Ensure unique ID
    if (this.exercises.find(ex => ex.id === exercise.id)) {
      throw new Error('Exercise with this ID already exists');
    }
    
    this.exercises.push(exercise);
    
    // Update category if it exists
    const category = this.categories.find(cat => cat.id === exercise.category);
    if (category) {
      category.exercises.push(exercise);
    }
  }

  /**
   * Update exercise rating/effectiveness
   */
  updateExerciseRating(exerciseId: string, rating: number, userId?: string): void {
    // In a real implementation, this would save to database
    // For now, we can store in local storage or memory
    console.log(`Exercise ${exerciseId} rated ${rating} by user ${userId || 'anonymous'}`);
  }
}

// Singleton instance
export const exerciseLibrary = new ExerciseLibrary();