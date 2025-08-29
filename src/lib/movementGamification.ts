import {
  MovementChallenge,
  MovementProgress,
  MovementTracking,
  Achievement,
  DeveloperLevel,
  SkillPoint
} from '../types';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
  category: 'movement' | 'consistency' | 'milestone' | 'social' | 'special';
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  totalXP: number;
  level: number;
  weeklyPoints: number;
  monthlyPoints: number;
  currentStreak: number;
  badges: string[];
  rank: number;
}

export interface TeamChallenge {
  id: string;
  name: string;
  description: string;
  teamSize: number;
  duration: number; // days
  startDate: Date;
  endDate: Date;
  targetMetric: 'total_breaks' | 'total_exercises' | 'average_consistency';
  targetValue: number;
  participants: string[];
  progress: number;
  rewards: {
    xp: number;
    badges: string[];
    teamBadge?: string;
  };
}

export interface SocialFeatures {
  friends: string[];
  accountabilityPartners: string[];
  teamChallenges: TeamChallenge[];
  sharedAchievements: Achievement[];
}

/**
 * Movement Gamification Engine
 * Handles achievements, progress tracking, social features, and motivation systems
 */
export class MovementGamification {
  private userProgress: MovementProgress;
  private achievements: Achievement[] = [];
  private badges: Badge[] = [];
  private challenges: MovementChallenge[] = [];
  private socialFeatures: SocialFeatures;
  private level: DeveloperLevel;

  constructor(userId: string) {
    this.userProgress = this.initializeProgress();
    this.level = this.initializeLevel();
    this.socialFeatures = this.initializeSocialFeatures();
    this.initializeAchievements();
    this.initializeBadges();
    this.initializeChallenges();
  }

  /**
   * Initialize user progress
   */
  private initializeProgress(): MovementProgress {
    return {
      completedChallenges: [],
      currentStreak: 0,
      totalXP: 0,
      level: 1,
      badges: [],
      weakAreas: []
    };
  }

  /**
   * Initialize user level system
   */
  private initializeLevel(): DeveloperLevel {
    return {
      currentLevel: 1,
      currentXP: 0,
      nextLevelXP: 100,
      skillPoints: [
        { category: 'wellness', points: 0, maxPoints: 100 },
        { category: 'productivity', points: 0, maxPoints: 100 },
        { category: 'creativity', points: 0, maxPoints: 100 },
        { category: 'technical', points: 0, maxPoints: 100 }
      ]
    };
  }

  /**
   * Initialize social features
   */
  private initializeSocialFeatures(): SocialFeatures {
    return {
      friends: [],
      accountabilityPartners: [],
      teamChallenges: [],
      sharedAchievements: []
    };
  }

  /**
   * Initialize achievement system
   */
  private initializeAchievements(): void {
    this.achievements = [
      {
        id: 'first-break',
        name: 'First Step',
        description: 'Take your first wellness break',
        icon: '🎯',
        progress: 0,
        maxProgress: 1,
        unlockedAt: undefined
      },
      {
        id: 'streak-3',
        name: 'Getting Started',
        description: 'Maintain a 3-day wellness streak',
        icon: '🔥',
        progress: 0,
        maxProgress: 3
      },
      {
        id: 'streak-7',
        name: 'Week Warrior',
        description: 'Maintain a 7-day wellness streak',
        icon: '⚡',
        progress: 0,
        maxProgress: 7
      },
      {
        id: 'streak-30',
        name: 'Wellness Master',
        description: 'Maintain a 30-day wellness streak',
        icon: '👑',
        progress: 0,
        maxProgress: 30
      },
      {
        id: 'exercises-10',
        name: 'Exercise Explorer',
        description: 'Complete 10 different exercises',
        icon: '🏃',
        progress: 0,
        maxProgress: 10
      },
      {
        id: 'exercises-50',
        name: 'Movement Maestro',
        description: 'Complete 50 different exercises',
        icon: '🎭',
        progress: 0,
        maxProgress: 50
      },
      {
        id: 'posture-perfect',
        name: 'Posture Perfect',
        description: 'Maintain good posture for 2 hours straight',
        icon: '🏺',
        progress: 0,
        maxProgress: 120 // minutes
      },
      {
        id: 'eye-guardian',
        name: 'Eye Guardian',
        description: 'Complete 20 eye care exercises',
        icon: '👁️',
        progress: 0,
        maxProgress: 20
      },
      {
        id: 'social-butterfly',
        name: 'Social Butterfly',
        description: 'Add 5 accountability partners',
        icon: '🦋',
        progress: 0,
        maxProgress: 5
      },
      {
        id: 'team-player',
        name: 'Team Player',
        description: 'Complete a team challenge',
        icon: '🤝',
        progress: 0,
        maxProgress: 1
      }
    ];
  }

  /**
   * Initialize badge system
   */
  private initializeBadges(): void {
    this.badges = [
      {
        id: 'wellness-novice',
        name: 'Wellness Novice',
        description: 'Started your wellness journey',
        icon: '🌱',
        rarity: 'common',
        category: 'milestone'
      },
      {
        id: 'consistency-champion',
        name: 'Consistency Champion',
        description: 'Maintained wellness habits for 2 weeks',
        icon: '⭐',
        rarity: 'rare',
        category: 'consistency'
      },
      {
        id: 'movement-master',
        name: 'Movement Master',
        description: 'Completed 100 movement exercises',
        icon: '🏆',
        rarity: 'epic',
        category: 'movement'
      },
      {
        id: 'posture-perfectionist',
        name: 'Posture Perfectionist',
        description: 'Maintained perfect posture score for a full day',
        icon: '👑',
        rarity: 'legendary',
        category: 'milestone'
      },
      {
        id: 'early-bird',
        name: 'Early Bird',
        description: 'Completed morning wellness routine 10 times',
        icon: '🌅',
        rarity: 'rare',
        category: 'special'
      },
      {
        id: 'night-owl',
        name: 'Night Owl',
        description: 'Completed evening wellness routine 10 times',
        icon: '🌙',
        rarity: 'rare',
        category: 'special'
      },
      {
        id: 'social-connector',
        name: 'Social Connector',
        description: 'Helped 10 friends improve their wellness',
        icon: '🌐',
        rarity: 'epic',
        category: 'social'
      }
    ];
  }

  /**
   * Initialize daily and weekly challenges
   */
  private initializeChallenges(): void {
    this.challenges = [
      {
        id: 'daily-breaks',
        name: 'Daily Break Master',
        description: 'Take 8 wellness breaks today',
        type: 'daily',
        target: {
          metric: 'breaks',
          value: 8,
          timeframe: '1 day'
        },
        rewards: {
          xp: 50,
          badges: ['consistency-champion'],
          unlocks: []
        },
        difficulty: 'beginner',
        estimatedTime: 30,
        progress: 0
      },
      {
        id: 'weekly-movement',
        name: 'Weekly Movement Champion',
        description: 'Complete 5 different exercise types this week',
        type: 'weekly',
        target: {
          metric: 'exercises',
          value: 5,
          timeframe: '1 week'
        },
        rewards: {
          xp: 200,
          badges: ['movement-master'],
          unlocks: ['advanced-exercises']
        },
        difficulty: 'intermediate',
        estimatedTime: 150,
        progress: 0
      },
      {
        id: 'posture-guardian',
        name: 'Posture Guardian',
        description: 'Maintain good posture for 4 hours today',
        type: 'daily',
        target: {
          metric: 'steps',
          value: 240, // minutes
          timeframe: '1 day'
        },
        rewards: {
          xp: 75,
          badges: ['posture-perfectionist'],
          unlocks: []
        },
        difficulty: 'intermediate',
        estimatedTime: 240,
        progress: 0
      },
      {
        id: 'eye-care-expert',
        name: 'Eye Care Expert',
        description: 'Complete 15 eye exercises this week',
        type: 'weekly',
        target: {
          metric: 'exercises',
          value: 15,
          timeframe: '1 week'
        },
        rewards: {
          xp: 150,
          badges: ['eye-guardian'],
          unlocks: ['advanced-eye-exercises']
        },
        difficulty: 'beginner',
        estimatedTime: 75,
        progress: 0
      }
    ];
  }

  /**
   * Calculate movement score with gamification bonuses
   */
  calculateMovementScore(movementData: MovementTracking): number {
    const baseScore = movementData.microMovements * 2 + 
                     movementData.stretchingSessions * 15 +
                     movementData.breakCompliance * 10;

    // Streak multiplier
    const streakMultiplier = Math.min(2.0, 1 + (movementData.streak * 0.05));
    
    // Consistency bonus
    const consistencyBonus = this.calculateConsistencyBonus(movementData);
    
    // Achievement bonus
    const achievementBonus = this.userProgress.badges.length * 5;
    
    // Level bonus
    const levelBonus = this.level.currentLevel * 2;

    const totalScore = Math.round(
      (baseScore * streakMultiplier + consistencyBonus + achievementBonus + levelBonus)
    );

    return Math.max(0, totalScore);
  }

  /**
   * Calculate consistency bonus
   */
  private calculateConsistencyBonus(movementData: MovementTracking): number {
    if (movementData.streak < 3) return 0;
    if (movementData.streak < 7) return 10;
    if (movementData.streak < 14) return 25;
    if (movementData.streak < 30) return 50;
    return 100;
  }

  /**
   * Update progress and check for achievements
   */
  updateProgress(
    activityType: 'break' | 'exercise' | 'posture' | 'eye_care',
    value: number = 1
  ): {
    xpGained: number;
    achievementsUnlocked: Achievement[];
    badgesEarned: Badge[];
    levelUp: boolean;
  } {
    const xpGained = this.calculateXPGain(activityType, value);
    this.level.currentXP += xpGained;
    this.userProgress.totalXP += xpGained;

    // Check for level up
    const levelUp = this.checkLevelUp();

    // Update skill points
    this.updateSkillPoints(activityType, value);

    // Check achievements and badges
    const achievementsUnlocked = this.checkAchievements(activityType, value);
    const badgesEarned = this.checkBadges(activityType, value);

    // Update challenge progress
    this.updateChallengeProgress(activityType, value);

    return {
      xpGained,
      achievementsUnlocked,
      badgesEarned,
      levelUp
    };
  }

  /**
   * Calculate XP gain based on activity
   */
  private calculateXPGain(activityType: string, value: number): number {
    const baseXP = {
      'break': 10,
      'exercise': 15,
      'posture': 5,
      'eye_care': 8
    };

    let xp = (baseXP[activityType] || 5) * value;

    // Streak bonus
    if (this.userProgress.currentStreak > 3) {
      xp *= 1.2;
    }
    if (this.userProgress.currentStreak > 7) {
      xp *= 1.3;
    }

    return Math.round(xp);
  }

  /**
   * Check for level up
   */
  private checkLevelUp(): boolean {
    if (this.level.currentXP >= this.level.nextLevelXP) {
      this.level.currentLevel++;
      this.level.currentXP -= this.level.nextLevelXP;
      this.level.nextLevelXP = Math.round(this.level.nextLevelXP * 1.5);
      this.userProgress.level = this.level.currentLevel;
      return true;
    }
    return false;
  }

  /**
   * Update skill points
   */
  private updateSkillPoints(activityType: string, value: number): void {
    const skillMapping = {
      'break': 'wellness',
      'exercise': 'wellness',
      'posture': 'productivity',
      'eye_care': 'wellness'
    };

    const skillCategory = skillMapping[activityType] as keyof typeof skillMapping;
    const skillPoint = this.level.skillPoints.find(sp => sp.category === skillCategory);
    
    if (skillPoint) {
      skillPoint.points = Math.min(skillPoint.maxPoints, skillPoint.points + value);
    }
  }

  /**
   * Check and unlock achievements
   */
  private checkAchievements(activityType: string, value: number): Achievement[] {
    const unlocked: Achievement[] = [];

    this.achievements.forEach(achievement => {
      if (achievement.unlockedAt) return; // Already unlocked

      // Update progress based on activity type
      if (achievement.id === 'first-break' && activityType === 'break') {
        achievement.progress = Math.min(achievement.maxProgress, achievement.progress + 1);
      } else if (achievement.id.startsWith('exercises-') && activityType === 'exercise') {
        achievement.progress = Math.min(achievement.maxProgress, achievement.progress + value);
      } else if (achievement.id === 'posture-perfect' && activityType === 'posture') {
        achievement.progress = Math.min(achievement.maxProgress, achievement.progress + value);
      } else if (achievement.id === 'eye-guardian' && activityType === 'eye_care') {
        achievement.progress = Math.min(achievement.maxProgress, achievement.progress + value);
      }

      // Check if achievement is complete
      if (achievement.progress >= achievement.maxProgress && !achievement.unlockedAt) {
        achievement.unlockedAt = new Date();
        unlocked.push(achievement);
      }
    });

    return unlocked;
  }

  /**
   * Check and unlock badges
   */
  private checkBadges(activityType: string, value: number): Badge[] {
    const earned: Badge[] = [];

    this.badges.forEach(badge => {
      if (badge.unlockedAt) return; // Already unlocked

      let shouldUnlock = false;

      // Badge unlock conditions
      switch (badge.id) {
        case 'wellness-novice':
          shouldUnlock = this.userProgress.totalXP > 0;
          break;
        case 'consistency-champion':
          shouldUnlock = this.userProgress.currentStreak >= 14;
          break;
        case 'movement-master':
          shouldUnlock = this.countCompletedExercises() >= 100;
          break;
        case 'posture-perfectionist':
          shouldUnlock = this.checkPosturePerfectDay();
          break;
        case 'early-bird':
          shouldUnlock = this.countMorningRoutines() >= 10;
          break;
        case 'night-owl':
          shouldUnlock = this.countEveningRoutines() >= 10;
          break;
      }

      if (shouldUnlock) {
        badge.unlockedAt = new Date();
        this.userProgress.badges.push(badge.id);
        earned.push(badge);
      }
    });

    return earned;
  }

  /**
   * Update challenge progress
   */
  private updateChallengeProgress(activityType: string, value: number): void {
    this.challenges.forEach(challenge => {
      if (challenge.progress >= challenge.target.value) return; // Already complete

      // Update based on challenge target
      if (challenge.target.metric === 'breaks' && activityType === 'break') {
        challenge.progress = Math.min(challenge.target.value, challenge.progress + value);
      } else if (challenge.target.metric === 'exercises' && activityType === 'exercise') {
        challenge.progress = Math.min(challenge.target.value, challenge.progress + value);
      } else if (challenge.target.metric === 'steps' && activityType === 'posture') {
        challenge.progress = Math.min(challenge.target.value, challenge.progress + value);
      }
    });
  }

  /**
   * Generate personalized challenges
   */
  generatePersonalizedChallenges(
    userProfile: any,
    currentProgress: MovementProgress
  ): MovementChallenge[] {
    const challenges: MovementChallenge[] = [];
    
    // Analyze weak areas
    const weakAreas = this.identifyWeakAreas(currentProgress);
    
    // Generate challenges for weak areas
    weakAreas.forEach(area => {
      const challenge = this.createTargetedChallenge(area);
      if (challenge) {
        challenges.push(challenge);
      }
    });

    // Add progression challenges
    const progressionChallenge = this.createProgressionChallenge(currentProgress);
    if (progressionChallenge) {
      challenges.push(progressionChallenge);
    }

    return challenges;
  }

  /**
   * Identify weak areas for targeted challenges
   */
  private identifyWeakAreas(progress: MovementProgress): string[] {
    const weakAreas: string[] = [];

    if (progress.currentStreak < 3) weakAreas.push('consistency');
    if (this.countCompletedExercises() < 10) weakAreas.push('exercise_variety');
    if (this.userProgress.totalXP < 500) weakAreas.push('engagement');

    return weakAreas;
  }

  /**
   * Create targeted challenge for specific weak area
   */
  private createTargetedChallenge(area: string): MovementChallenge | null {
    const challengeTemplates = {
      consistency: {
        name: 'Consistency Builder',
        description: 'Build a stronger wellness habit',
        target: { metric: 'breaks', value: 5, timeframe: '3 days' },
        difficulty: 'beginner'
      },
      exercise_variety: {
        name: 'Exercise Explorer',
        description: 'Try different types of wellness exercises',
        target: { metric: 'exercises', value: 3, timeframe: '1 week' },
        difficulty: 'intermediate'
      },
      engagement: {
        name: 'Engagement Booster',
        description: 'Increase your wellness activity',
        target: { metric: 'breaks', value: 10, timeframe: '1 week' },
        difficulty: 'beginner'
      }
    };

    const template = challengeTemplates[area];
    if (!template) return null;

    return {
      id: `targeted-${area}-${Date.now()}`,
      name: template.name,
      description: template.description,
      type: 'weekly',
      target: template.target,
      rewards: {
        xp: template.difficulty === 'beginner' ? 100 : 150,
        badges: [],
        unlocks: []
      },
      difficulty: template.difficulty as 'beginner' | 'intermediate' | 'advanced',
      estimatedTime: 60,
      progress: 0
    };
  }

  /**
   * Create progression challenge based on current level
   */
  private createProgressionChallenge(progress: MovementProgress): MovementChallenge | null {
    const level = progress.level;
    
    if (level < 5) {
      return {
        id: `progression-novice-${Date.now()}`,
        name: 'Wellness Novice',
        description: 'Take your first steps in wellness',
        type: 'weekly',
        target: { metric: 'breaks', value: 15, timeframe: '1 week' },
        rewards: { xp: 200, badges: ['wellness-novice'], unlocks: [] },
        difficulty: 'beginner',
        estimatedTime: 90,
        progress: 0
      };
    }

    return null;
  }

  /**
   * Get leaderboard data
   */
  getLeaderboard(timeframe: 'weekly' | 'monthly' | 'all-time' = 'weekly'): LeaderboardEntry[] {
    // In a real implementation, this would fetch from a database
    // For now, return mock data
    return [
      {
        userId: 'user1',
        username: 'WellnessMaster',
        totalXP: 2500,
        level: 12,
        weeklyPoints: 450,
        monthlyPoints: 1800,
        currentStreak: 28,
        badges: ['consistency-champion', 'movement-master'],
        rank: 1
      },
      {
        userId: 'user2',
        username: 'CodeYogi',
        totalXP: 2200,
        level: 10,
        weeklyPoints: 380,
        monthlyPoints: 1600,
        currentStreak: 15,
        badges: ['wellness-novice', 'early-bird'],
        rank: 2
      }
    ];
  }

  /**
   * Helper methods for badge conditions
   */
  private countCompletedExercises(): number {
    // This would track completed exercises from user history
    return 25; // Mock value
  }

  private checkPosturePerfectDay(): boolean {
    // This would check if user maintained perfect posture for a full day
    return false; // Mock value
  }

  private countMorningRoutines(): number {
    // This would count morning wellness routines
    return 5; // Mock value
  }

  private countEveningRoutines(): number {
    // This would count evening wellness routines
    return 3; // Mock value
  }

  /**
   * Get current user progress
   */
  getProgress(): MovementProgress {
    return this.userProgress;
  }

  /**
   * Get current user level
   */
  getLevel(): DeveloperLevel {
    return this.level;
  }

  /**
   * Get active challenges
   */
  getActiveChallenges(): MovementChallenge[] {
    return this.challenges.filter(challenge => challenge.progress < challenge.target.value);
  }

  /**
   * Get earned badges
   */
  getEarnedBadges(): Badge[] {
    return this.badges.filter(badge => badge.unlockedAt);
  }

  /**
   * Get unlocked achievements
   */
  getUnlockedAchievements(): Achievement[] {
    return this.achievements.filter(achievement => achievement.unlockedAt);
  }
}

// Singleton instance
export const movementGamification = new MovementGamification('default-user');