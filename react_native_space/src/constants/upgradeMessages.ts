/**
 * Upgrade modal configurations for different features
 */

interface Feature {
  icon: string;
  title: string;
  description: string;
}

interface UpgradeConfig {
  title: string;
  message: string;
  features: Feature[];
}

export const UPGRADE_MESSAGES: Record<string, UpgradeConfig> = {
  repsetgo_workouts: {
    title: 'Unlock Elite Training Protocols',
    message:
      'Get access to our signature RepSetGo workouts featuring advanced techniques and proven results.',
    features: [
      {
        icon: 'dumbbell',
        title: 'All RepSetGo Workouts',
        description:
          'Elite training protocols with dropsets, supersets, and rest-pause techniques',
      },
      {
        icon: 'trophy-variant',
        title: 'Proven Results',
        description: 'Science-backed programming designed by fitness experts',
      },
      {
        icon: 'update',
        title: 'Regular Updates',
        description: 'New workouts added regularly to keep your training fresh',
      },
    ],
  },

  programs: {
    title: 'Train Like a Pro',
    message:
      'Access multi-week periodized programs with auto-calculated weights and progressive overload.',
    features: [
      {
        icon: 'calendar-star',
        title: 'Professional Programs',
        description: '6-8 week structured plans for strength, hypertrophy, and powerlifting',
      },
      {
        icon: 'calculator',
        title: 'Auto-Calculated Weights',
        description: 'Weights automatically adjusted based on your strength levels',
      },
      {
        icon: 'chart-line',
        title: 'Progressive Overload',
        description: 'Built-in progression for guaranteed results',
      },
    ],
  },

  goal_suggestions: {
    title: 'Get Personalized Recommendations',
    message:
      'Our AI analyzes your workout history and suggests goals tailored to your progress and potential.',
    features: [
      {
        icon: 'lightbulb',
        title: 'Smart Goal Setting',
        description: 'AI-powered recommendations based on your training data',
      },
      {
        icon: 'target',
        title: 'Data-Driven Insights',
        description: 'Understand your strengths and areas for improvement',
      },
      {
        icon: 'rocket-launch',
        title: 'Stay Motivated',
        description: 'Achieve more with personalized, achievable goals',
      },
    ],
  },

  exercise_progression: {
    title: 'Track Your Strength Gains',
    message:
      'See your progression for each exercise over time. Track PRs, volume, and identify your strongest lifts.',
    features: [
      {
        icon: 'chart-line-variant',
        title: 'Exercise-Specific Graphs',
        description: 'Visualise progress for every exercise in your training',
      },
      {
        icon: 'trophy',
        title: 'PR Tracking',
        description: 'Celebrate personal records and see your best performances',
      },
      {
        icon: 'calendar-range',
        title: 'Long-Term Trends',
        description: 'View unlimited history and identify strength patterns',
      },
    ],
  },

  meal_planner: {
    title: 'Meal Prep Made Easy',
    message:
      'Generate a full week of meals with automatic grocery lists and price estimates.',
    features: [
      {
        icon: 'chef-hat',
        title: 'Complete Weekly Plans',
        description: '7 days of meals tailored to your macros and preferences',
      },
      {
        icon: 'cart',
        title: 'Smart Grocery Lists',
        description: 'Organized shopping lists with price estimates by store section',
      },
      {
        icon: 'nutrition',
        title: 'Nutrition Breakdown',
        description: 'Full macro tracking for the entire week',
      },
    ],
  },

  recipe_generation: {
    title: 'Unlimited Prep Chef Meals',
    message:
      'You\'ve reached your monthly limit. Upgrade to generate unlimited AI recipes tailored to your goals.',
    features: [
      {
        icon: 'robot',
        title: 'Unlimited Generations',
        description: 'Create as many custom recipes as you want every month',
      },
      {
        icon: 'food-variant',
        title: 'Macro-Optimized',
        description: 'Every recipe tailored to your calorie and macro goals',
      },
      {
        icon: 'chef-hat',
        title: 'Dietary Preferences',
        description: 'Vegan, vegetarian, gluten-free, and more options',
      },
    ],
  },

  recipe_storage: {
    title: 'Unlimited Recipe Storage',
    message:
      'You\'ve reached your recipe storage limit. Upgrade to save unlimited recipes to your cookbook.',
    features: [
      {
        icon: 'bookmark-multiple',
        title: 'Save Unlimited Recipes',
        description: 'Build your complete digital cookbook without limits',
      },
      {
        icon: 'folder-multiple',
        title: 'Organize Your Favorites',
        description: 'Keep all your go-to meals in one place',
      },
      {
        icon: 'clock-fast',
        title: 'Quick Logging',
        description: 'Log saved recipes instantly to track your nutrition',
      },
    ],
  },

  templates: {
    title: 'Unlimited Workout Templates',
    message:
      'You\'ve reached your template limit (3/3). Upgrade to save unlimited workout templates.',
    features: [
      {
        icon: 'content-save-all',
        title: 'Save Unlimited Templates',
        description: 'Create as many workout templates as you need',
      },
      {
        icon: 'flash',
        title: 'Quick Start Workouts',
        description: 'Start your favorite workouts with one tap',
      },
      {
        icon: 'swap-horizontal',
        title: 'Organize Your Training',
        description: 'Build a library of workouts for different goals',
      },
    ],
  },

  history_limit: {
    title: 'Unlock Full History',
    message:
      'Currently viewing the last 30 days. Upgrade to access your complete training and nutrition history.',
    features: [
      {
        icon: 'calendar-range',
        title: 'Unlimited History',
        description: 'Access all your data from day one, no time limits',
      },
      {
        icon: 'chart-timeline-variant',
        title: 'Long-Term Trends',
        description: 'Identify patterns and see your progress over months and years',
      },
      {
        icon: 'database',
        title: 'Never Lose Data',
        description: 'Keep your entire fitness journey in one place',
      },
    ],
  },
};
