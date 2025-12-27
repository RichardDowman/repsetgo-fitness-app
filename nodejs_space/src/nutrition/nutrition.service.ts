import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SetNutritionGoalsDto } from './dto/set-nutrition-goals.dto';
import { CreateMealDto } from './dto/create-meal.dto';
import { SearchFoodDto } from './dto/search-food.dto';
import axios from 'axios';

@Injectable()
export class NutritionService {
  constructor(private prisma: PrismaService) {}

  // Set or update nutrition goals
  async setNutritionGoals(userId: string, dto: SetNutritionGoalsDto) {
    const existing = await this.prisma.nutrition_goals.findUnique({
      where: { user_id: userId },
    });

    if (existing) {
      return this.prisma.nutrition_goals.update({
        where: { user_id: userId },
        data: {
          daily_calories: dto.dailyCalories,
          daily_protein: dto.dailyProtein,
          daily_carbs: dto.dailyCarbs,
          daily_fats: dto.dailyFats,
          goal_type: dto.goalType || 'maintain',
        },
      });
    }

    return this.prisma.nutrition_goals.create({
      data: {
        user_id: userId,
        daily_calories: dto.dailyCalories,
        daily_protein: dto.dailyProtein,
        daily_carbs: dto.dailyCarbs,
        daily_fats: dto.dailyFats,
        goal_type: dto.goalType || 'maintain',
      },
    });
  }

  // Get user's nutrition goals
  async getNutritionGoals(userId: string) {
    const goals = await this.prisma.nutrition_goals.findUnique({
      where: { user_id: userId },
    });

    if (!goals) {
      throw new NotFoundException('Nutrition goals not set. Please set your goals first.');
    }

    return {
      id: goals.id,
      userId: goals.user_id,
      dailyCalories: goals.daily_calories,
      dailyProtein: goals.daily_protein,
      dailyCarbs: goals.daily_carbs,
      dailyFats: goals.daily_fats,
      goalType: goals.goal_type,
      createdAt: goals.created_at,
      updatedAt: goals.updated_at,
    };
  }

  // Create a meal with foods
  async createMeal(userId: string, dto: CreateMealDto) {
    const meal = await this.prisma.meals.create({
      data: {
        user_id: userId,
        meal_type: dto.mealType,
        meal_name: dto.mealName,
        date: new Date(dto.date),
        notes: dto.notes,
        meal_foods: {
          create: dto.foods.map((food) => ({
            food_id: food.foodId || null,
            food_name: food.foodName,
            serving_size: food.servingSize,
            servings: food.servings,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fats: food.fats,
          })),
        },
      },
      include: {
        meal_foods: true,
      },
    });

    // Track recent foods for quick-add
    for (const food of dto.foods) {
      if (food.foodId) {
        await this.trackRecentFood(userId, food.foodId);
      }
    }

    return this.formatMeal(meal);
  }

  // Get meals for a date range
  async getMeals(userId: string, startDate?: string, endDate?: string) {
    const where: any = { user_id: userId };

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    } else if (startDate) {
      where.date = {
        gte: new Date(startDate),
      };
    }

    const meals = await this.prisma.meals.findMany({
      where,
      include: {
        meal_foods: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    return meals.map((meal) => this.formatMeal(meal));
  }

  // Get today's meals
  async getTodayMeals(userId: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await this.prisma.meals.findMany({
      where: {
        user_id: userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        meal_foods: true,
      },
      orderBy: {
        date: 'asc',
      },
    });

    return meals.map((meal) => this.formatMeal(meal));
  }

  // Get daily nutrition summary
  async getDailySummary(userId: string, date?: string) {
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await this.prisma.meals.findMany({
      where: {
        user_id: userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        meal_foods: true,
      },
    });

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;

    meals.forEach((meal) => {
      meal.meal_foods.forEach((food) => {
        totalCalories += food.calories * food.servings;
        totalProtein += food.protein * food.servings;
        totalCarbs += food.carbs * food.servings;
        totalFats += food.fats * food.servings;
      });
    });

    const goals = await this.prisma.nutrition_goals.findUnique({
      where: { user_id: userId },
    });

    return {
      date: targetDate.toISOString(),
      consumed: {
        calories: Math.round(totalCalories),
        protein: Math.round(totalProtein),
        carbs: Math.round(totalCarbs),
        fats: Math.round(totalFats),
      },
      goals: goals
        ? {
            calories: goals.daily_calories,
            protein: goals.daily_protein,
            carbs: goals.daily_carbs,
            fats: goals.daily_fats,
          }
        : null,
      remaining: goals
        ? {
            calories: goals.daily_calories - Math.round(totalCalories),
            protein: goals.daily_protein - Math.round(totalProtein),
            carbs: goals.daily_carbs - Math.round(totalCarbs),
            fats: goals.daily_fats - Math.round(totalFats),
          }
        : null,
      mealsCount: meals.length,
    };
  }

  // Delete a meal
  async deleteMeal(userId: string, mealId: string) {
    const meal = await this.prisma.meals.findFirst({
      where: {
        id: mealId,
        user_id: userId,
      },
    });

    if (!meal) {
      throw new NotFoundException('Meal not found');
    }

    await this.prisma.meals.delete({
      where: { id: mealId },
    });

    return { message: 'Meal deleted successfully' };
  }

  // Search foods in database and OpenFoodFacts
  async searchFoods(dto: SearchFoodDto) {
    // Search local database first
    const localFoods = await this.prisma.food_database.findMany({
      where: {
        name: {
          contains: dto.query,
          mode: 'insensitive',
        },
        ...(dto.category && { category: dto.category }),
      },
      take: dto.limit || 20,
      orderBy: {
        is_verified: 'desc',
      },
    });

    // Format local results
    const localResults = localFoods.map((food) => ({
      id: food.id,
      name: food.name,
      brand: food.brand,
      barcode: food.barcode,
      servingSize: food.serving_size,
      nutritionPer100g: {
        calories: food.calories_per_100g,
        protein: food.protein_per_100g,
        carbs: food.carbs_per_100g,
        fats: food.fats_per_100g,
        fiber: food.fiber_per_100g,
        sugar: food.sugar_per_100g,
      },
      category: food.category,
      source: food.source,
      isVerified: food.is_verified,
    }));

    // If we have enough results, return them
    if (localResults.length >= 10) {
      return localResults;
    }

    // Otherwise, search OpenFoodFacts API
    try {
      const response = await axios.get(
        `https://world.openfoodfacts.org/cgi/search.pl`,
        {
          params: {
            search_terms: dto.query,
            search_simple: 1,
            action: 'process',
            json: 1,
            page_size: 20,
          },
          timeout: 5000,
        },
      );

      const apiResults = response.data.products
        .filter((p: any) => p.product_name && p.nutriments)
        .map((product: any) => ({
          name: product.product_name,
          brand: product.brands,
          barcode: product.code,
          servingSize: product.serving_quantity || 100,
          nutritionPer100g: {
            calories: product.nutriments['energy-kcal_100g'] || 0,
            protein: product.nutriments.proteins_100g || 0,
            carbs: product.nutriments.carbohydrates_100g || 0,
            fats: product.nutriments.fat_100g || 0,
            fiber: product.nutriments.fiber_100g,
            sugar: product.nutriments.sugars_100g,
          },
          source: 'openfoodfacts',
          isVerified: false,
        }))
        .slice(0, dto.limit || 20);

      return [...localResults, ...apiResults];
    } catch (error) {
      console.error('OpenFoodFacts API error:', error.message);
      return localResults;
    }
  }

  // Lookup food by barcode
  async lookupByBarcode(barcode: string) {
    // Check local database first
    const localFood = await this.prisma.food_database.findUnique({
      where: { barcode },
    });

    if (localFood) {
      return {
        id: localFood.id,
        name: localFood.name,
        brand: localFood.brand,
        barcode: localFood.barcode,
        servingSize: localFood.serving_size,
        nutritionPer100g: {
          calories: localFood.calories_per_100g,
          protein: localFood.protein_per_100g,
          carbs: localFood.carbs_per_100g,
          fats: localFood.fats_per_100g,
          fiber: localFood.fiber_per_100g,
          sugar: localFood.sugar_per_100g,
        },
        category: localFood.category,
        source: localFood.source,
        isVerified: localFood.is_verified,
      };
    }

    // If not in local DB, query OpenFoodFacts
    try {
      const response = await axios.get(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
        { timeout: 5000 },
      );

      if (response.data.status === 0 || !response.data.product) {
        throw new NotFoundException('Product not found');
      }

      const product = response.data.product;

      if (!product.product_name || !product.nutriments) {
        throw new BadRequestException('Product has incomplete nutrition data');
      }

      // Save to local database for future lookups
      const savedFood = await this.prisma.food_database.create({
        data: {
          name: product.product_name,
          brand: product.brands || null,
          barcode: barcode,
          serving_size: product.serving_quantity || 100,
          calories_per_100g: product.nutriments['energy-kcal_100g'] || 0,
          protein_per_100g: product.nutriments.proteins_100g || 0,
          carbs_per_100g: product.nutriments.carbohydrates_100g || 0,
          fats_per_100g: product.nutriments.fat_100g || 0,
          fiber_per_100g: product.nutriments.fiber_100g,
          sugar_per_100g: product.nutriments.sugars_100g,
          source: 'openfoodfacts',
          is_verified: false,
        },
      });

      return {
        id: savedFood.id,
        name: savedFood.name,
        brand: savedFood.brand,
        barcode: savedFood.barcode,
        servingSize: savedFood.serving_size,
        nutritionPer100g: {
          calories: savedFood.calories_per_100g,
          protein: savedFood.protein_per_100g,
          carbs: savedFood.carbs_per_100g,
          fats: savedFood.fats_per_100g,
          fiber: savedFood.fiber_per_100g,
          sugar: savedFood.sugar_per_100g,
        },
        source: savedFood.source,
        isVerified: savedFood.is_verified,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to lookup barcode: ' + error.message);
    }
  }

  // Get recent foods for quick-add
  async getRecentFoods(userId: string, limit: number = 10) {
    const recentFoods = await this.prisma.recent_foods.findMany({
      where: { user_id: userId },
      include: {
        food: true,
      },
      orderBy: {
        last_used_at: 'desc',
      },
      take: limit,
    });

    return recentFoods.map((rf) => ({
      id: rf.food.id,
      name: rf.food.name,
      brand: rf.food.brand,
      servingSize: rf.food.serving_size,
      nutritionPer100g: {
        calories: rf.food.calories_per_100g,
        protein: rf.food.protein_per_100g,
        carbs: rf.food.carbs_per_100g,
        fats: rf.food.fats_per_100g,
      },
      useCount: rf.use_count,
      lastUsedAt: rf.last_used_at,
    }));
  }

  // Private helper: Track recent foods
  private async trackRecentFood(userId: string, foodId: string) {
    const existing = await this.prisma.recent_foods.findUnique({
      where: {
        user_id_food_id: {
          user_id: userId,
          food_id: foodId,
        },
      },
    });

    if (existing) {
      await this.prisma.recent_foods.update({
        where: {
          user_id_food_id: {
            user_id: userId,
            food_id: foodId,
          },
        },
        data: {
          last_used_at: new Date(),
          use_count: {
            increment: 1,
          },
        },
      });
    } else {
      await this.prisma.recent_foods.create({
        data: {
          user_id: userId,
          food_id: foodId,
          last_used_at: new Date(),
          use_count: 1,
        },
      });
    }
  }

  // AI-powered meal suggestions
  async getAiMealSuggestions(
    userId: string,
    mealType: string,
    dietaryPreferences?: string[],
  ) {
    // Get user's goals and daily summary
    const goals = await this.getNutritionGoals(userId);
    const summary = await this.getDailySummary(userId);

    if (!summary.remaining) {
      throw new BadRequestException('Please set your nutrition goals first');
    }

    // Build context for AI
    const timeOfDay = this.getTimeOfDayContext(mealType);
    const dietaryContext = dietaryPreferences?.length
      ? `Dietary preferences: ${dietaryPreferences.join(', ')}`
      : 'No specific dietary restrictions';

    const prompt = `You are a professional nutritionist assistant. Generate 3 meal suggestions for ${mealType}.

Context:
- Time: ${timeOfDay}
- ${dietaryContext}
- Remaining calories: ${summary.remaining.calories} kcal
- Remaining protein: ${summary.remaining.protein}g
- Remaining carbs: ${summary.remaining.carbs}g
- Remaining fats: ${summary.remaining.fats}g
- Goal type: ${goals.goalType}

Requirements:
1. Meals should fit within remaining macros
2. Each meal should be realistic and easy to prepare
3. Provide variety (protein source, vegetables, grains)
4. Consider ${mealType} timing appropriateness

Format your response as a JSON array with 3 meal objects, each containing:
- name: string (meal name)
- description: string (brief description)
- calories: number
- protein: number
- carbs: number
- fats: number
- ingredients: string[] (list of main ingredients)
- prepTime: number (minutes)

Example:
[
  {
    "name": "Grilled Chicken Salad",
    "description": "Fresh greens with grilled chicken breast, cherry tomatoes, and balsamic vinaigrette",
    "calories": 350,
    "protein": 35,
    "carbs": 20,
    "fats": 12,
    "ingredients": ["chicken breast", "mixed greens", "cherry tomatoes", "cucumber", "olive oil"],
    "prepTime": 15
  }
]

Return ONLY the JSON array, no additional text.`;

    try {
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 30000,
        },
      );

      const aiResponse = response.data.choices[0].message.content;
      const suggestions = JSON.parse(aiResponse.trim());

      return {
        mealType,
        remaining: summary.remaining,
        suggestions,
      };
    } catch (error) {
      console.error('AI meal suggestions error:', error.message);
      throw new BadRequestException('Failed to generate meal suggestions');
    }
  }

  // AI-powered food swap recommendations
  async getAiFoodSwap(
    userId: string,
    foodName: string,
    currentNutrition: {
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
    },
    swapReason?: string,
  ) {
    const goals = await this.getNutritionGoals(userId);

    const prompt = `You are a professional nutritionist. Suggest 3 healthier alternatives to "${foodName}".

Current food nutrition per serving:
- Calories: ${currentNutrition.calories}
- Protein: ${currentNutrition.protein}g
- Carbs: ${currentNutrition.carbs}g
- Fats: ${currentNutrition.fats}g

Reason for swap: ${swapReason || 'Looking for healthier options'}
User goal: ${goals.goalType}

Requirements:
1. Alternatives should have similar macro profile (within 20% variation)
2. Suggest lower calorie options when possible
3. Prioritize whole foods and minimally processed options
4. Consider practical availability

Format your response as a JSON array with 3 swap objects:
[
  {
    "name": "Food name",
    "reason": "Why this is a better choice (1-2 sentences)",
    "calories": number,
    "protein": number,
    "carbs": number,
    "fats": number,
    "servingSize": "description",
    "benefits": ["benefit 1", "benefit 2"]
  }
]

Return ONLY the JSON array, no additional text.`;

    try {
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 30000,
        },
      );

      const aiResponse = response.data.choices[0].message.content;
      const swaps = JSON.parse(aiResponse.trim());

      return {
        originalFood: foodName,
        originalNutrition: currentNutrition,
        alternatives: swaps,
      };
    } catch (error) {
      console.error('AI food swap error:', error.message);
      throw new BadRequestException('Failed to generate food swaps');
    }
  }

  // AI-powered recipe generation
  async generateAiRecipe(
    userId: string,
    targetNutrition: {
      calories: number;
      protein?: number;
      carbs?: number;
      fats?: number;
    },
    dietaryPreferences?: string[],
    ingredients?: string[],
  ) {
    const goals = await this.getNutritionGoals(userId);

    const dietaryContext = dietaryPreferences?.length
      ? `Dietary preferences: ${dietaryPreferences.join(', ')}`
      : 'No restrictions';

    const ingredientContext = ingredients?.length
      ? `Must include: ${ingredients.join(', ')}`
      : 'Any ingredients';

    const prompt = `You are a professional chef and nutritionist. Create a detailed recipe that meets these requirements:

Target nutrition (approximate):
- Calories: ${targetNutrition.calories} kcal
${targetNutrition.protein ? `- Protein: ${targetNutrition.protein}g` : ''}
${targetNutrition.carbs ? `- Carbs: ${targetNutrition.carbs}g` : ''}
${targetNutrition.fats ? `- Fats: ${targetNutrition.fats}g` : ''}

Constraints:
- ${dietaryContext}
- ${ingredientContext}
- User goal: ${goals.goalType}

Format your response as a JSON object:
{
  "name": "Recipe name",
  "description": "Brief description",
  "servings": number,
  "prepTime": number (minutes),
  "cookTime": number (minutes),
  "difficulty": "easy|medium|hard",
  "ingredients": [
    {"item": "ingredient name", "amount": "quantity with unit"}
  ],
  "instructions": ["step 1", "step 2", "step 3"],
  "nutrition": {
    "calories": number (per serving),
    "protein": number,
    "carbs": number,
    "fats": number,
    "fiber": number
  },
  "tips": ["cooking tip 1", "cooking tip 2"]
}

Return ONLY the JSON object, no additional text.`;

    try {
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 30000,
        },
      );

      const aiResponse = response.data.choices[0].message.content;
      const recipe = JSON.parse(aiResponse.trim());

      return recipe;
    } catch (error) {
      console.error('AI recipe generation error:', error.message);
      throw new BadRequestException('Failed to generate recipe');
    }
  }

  // Private helper: Get time of day context
  private getTimeOfDayContext(mealType: string): string {
    const hour = new Date().getHours();

    const timeContexts: Record<string, string> = {
      breakfast: 'Morning meal (6-10 AM) - should provide sustained energy',
      lunch: 'Midday meal (12-2 PM) - balanced for afternoon productivity',
      dinner: 'Evening meal (6-8 PM) - satisfying but not too heavy',
      snack: `${hour < 12 ? 'Mid-morning' : hour < 17 ? 'Afternoon' : 'Evening'} snack - light and nutritious`,
    };

    return timeContexts[mealType] || 'Meal recommendation';
  }

  // Private helper: Format meal for response
  private formatMeal(meal: any) {
    return {
      id: meal.id,
      userId: meal.user_id,
      mealType: meal.meal_type,
      mealName: meal.meal_name,
      date: meal.date,
      notes: meal.notes,
      foods: meal.meal_foods.map((food: any) => ({
        id: food.id,
        foodId: food.food_id,
        foodName: food.food_name,
        servingSize: food.serving_size,
        servings: food.servings,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats,
      })),
      totalNutrition: {
        calories: meal.meal_foods.reduce(
          (sum: number, f: any) => sum + f.calories * f.servings,
          0,
        ),
        protein: meal.meal_foods.reduce(
          (sum: number, f: any) => sum + f.protein * f.servings,
          0,
        ),
        carbs: meal.meal_foods.reduce(
          (sum: number, f: any) => sum + f.carbs * f.servings,
          0,
        ),
        fats: meal.meal_foods.reduce(
          (sum: number, f: any) => sum + f.fats * f.servings,
          0,
        ),
      },
      createdAt: meal.created_at,
    };
  }
}
