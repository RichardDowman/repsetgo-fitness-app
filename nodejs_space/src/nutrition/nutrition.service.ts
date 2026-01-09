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
            lc: 'en',  // Language: English
            cc: 'uk',  // Country: United Kingdom
            fields: 'code,product_name,brands,nutriments,serving_quantity',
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
        { 
          params: {
            lc: 'en',  // Language: English
            cc: 'uk',  // Country: United Kingdom
          },
          timeout: 5000 
        },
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
    preferredFoods?: string[],
    dislikedFoods?: string[],
  ) {
    // Get user's goals and daily summary
    console.log(`[NutritionService] getAiMealSuggestions called for user ${userId}, mealType: ${mealType}`);
    
    const goals = await this.getNutritionGoals(userId);
    console.log('[NutritionService] Goals:', goals);
    
    const summary = await this.getDailySummary(userId);
    console.log('[NutritionService] Daily summary:', summary);

    if (!summary || !summary.remaining) {
      console.error('[NutritionService] No remaining macros found');
      throw new BadRequestException('Please set your nutrition goals first');
    }

    // Build context for AI
    const timeOfDay = this.getTimeOfDayContext(mealType);
    const dietaryContext = dietaryPreferences?.length
      ? `Dietary preferences: ${dietaryPreferences.join(', ')}`
      : 'No specific dietary restrictions';
    
    // Add food preferences context
    const preferredContext = preferredFoods?.length
      ? `PREFERRED FOODS (prioritize these): ${preferredFoods.join(', ')}`
      : '';
    const dislikedContext = dislikedFoods?.length
      ? `DISLIKED FOODS (AVOID these): ${dislikedFoods.join(', ')}`
      : '';

    const prompt = `Generate 3 ${mealType} meal suggestions for ${goals.goalType} goal. ${dietaryContext}. ${preferredContext} ${dislikedContext} Remaining: ${summary.remaining.calories}kcal P${summary.remaining.protein} C${summary.remaining.carbs} F${summary.remaining.fats}.

Return ONLY valid JSON array:
[{"name":"Meal name","description":"Brief description","calories":300,"protein":25,"carbs":30,"fats":10,"ingredients":["item1","item2"],"prepTime":15}]

Keep each meal within remaining macros, realistic, and appropriate for ${mealType}. Prioritize preferred foods and strictly avoid disliked foods.`;

    try {
      console.log('[NutritionService] Calling LLM API for meal suggestions...');
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          model: 'gpt-4o-mini', // Fast, efficient model for meal suggestions
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 30000, // 30 seconds with faster model
        },
      );

      console.log('[NutritionService] LLM API response received');
      let aiResponse = response.data.choices[0].message.content;
      console.log('[NutritionService] Raw AI response:', aiResponse.substring(0, 200));
      
      // Strip markdown code fences if present
      aiResponse = aiResponse.trim();
      if (aiResponse.startsWith('```json')) {
        aiResponse = aiResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (aiResponse.startsWith('```')) {
        aiResponse = aiResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      console.log('[NutritionService] Parsing AI response...');
      const suggestions = JSON.parse(aiResponse.trim());
      console.log('[NutritionService] Returning suggestions:', suggestions.length);

      return {
        mealType,
        remaining: summary.remaining,
        suggestions,
      };
    } catch (error) {
      console.error('[NutritionService] AI meal suggestions error:', error.message);
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        throw new BadRequestException('Request timed out. Please try again.');
      }
      throw new BadRequestException('Failed to generate meal suggestions. Please try again.');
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
          model: 'gpt-4o-mini', // Fast model for food swaps
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 30000,
        },
      );

      let aiResponse = response.data.choices[0].message.content;
      
      // Strip markdown code fences if present
      aiResponse = aiResponse.trim();
      if (aiResponse.startsWith('```json')) {
        aiResponse = aiResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (aiResponse.startsWith('```')) {
        aiResponse = aiResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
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
          model: 'gpt-4o-mini', // Faster model for recipe generation
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 45000, // 45 seconds for recipe generation
        },
      );

      let aiResponse = response.data.choices[0].message.content;
      
      // Strip markdown code fences if present
      aiResponse = aiResponse.trim();
      if (aiResponse.startsWith('```json')) {
        aiResponse = aiResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (aiResponse.startsWith('```')) {
        aiResponse = aiResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const recipe = JSON.parse(aiResponse.trim());

      return recipe;
    } catch (error) {
      console.error('AI recipe generation error:', error.message);
      throw new BadRequestException('Failed to generate recipe');
    }
  }

  // AI-powered weekly meal plan generator
  async generateWeeklyMealPlan(
    userId: string,
    dietaryPreferences?: string[],
    mealsPerDay: number = 3,
    preferredFoods?: string[],
    dislikedFoods?: string[],
  ) {
    const goals = await this.getNutritionGoals(userId);

    const dietaryContext = dietaryPreferences?.length
      ? `Dietary preferences: ${dietaryPreferences.join(', ')}`
      : 'No restrictions';
    
    const preferredContext = preferredFoods?.length
      ? `PREFERRED FOODS (prioritize these in meals): ${preferredFoods.join(', ')}`
      : '';
    const dislikedContext = dislikedFoods?.length
      ? `DISLIKED FOODS (NEVER use these): ${dislikedFoods.join(', ')}`
      : '';

    const prompt = `You are a professional meal planning nutritionist. Create a 7-day meal plan for a user with the following requirements:

Daily Goals:
- Calories: ${goals.dailyCalories} kcal
- Protein: ${goals.dailyProtein}g
- Carbs: ${goals.dailyCarbs}g
- Fats: ${goals.dailyFats}g
- Goal type: ${goals.goalType}

Constraints:
- ${dietaryContext}
- ${preferredContext}
- ${dislikedContext}
- ${mealsPerDay} meals per day (breakfast, lunch, dinner)
- Meals should be realistic, affordable, and easy to prepare
- Variety across the week (don't repeat meals)
- Each day should hit daily macro targets (within 10%)
- IMPORTANT: Prioritize preferred foods and strictly avoid disliked foods

Format your response as a JSON object with 7 days:
{
  "monday": [
    {
      "mealType": "breakfast",
      "name": "Meal name",
      "description": "Brief description",
      "calories": number,
      "protein": number,
      "carbs": number,
      "fats": number,
      "ingredients": ["ingredient 1", "ingredient 2"],
      "prepTime": number
    },
    // ... lunch, dinner
  ],
  "tuesday": [...],
  // ... rest of week
}

Include daily totals validation - each day should be close to target macros.
Return ONLY the JSON object, no additional text.`;

    try {
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          model: 'gpt-4o', // Fast GPT-4o for complex weekly plans (much faster than default)
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 60000, // 1 minute should be enough with GPT-4o
        },
      );

      let aiResponse = response.data.choices[0].message.content;
      
      // Strip markdown code fences if present (GPT-4o sometimes adds them)
      aiResponse = aiResponse.trim();
      if (aiResponse.startsWith('```json')) {
        aiResponse = aiResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (aiResponse.startsWith('```')) {
        aiResponse = aiResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const mealPlan = JSON.parse(aiResponse.trim());

      return {
        userId,
        goals: {
          dailyCalories: goals.dailyCalories,
          dailyProtein: goals.dailyProtein,
          dailyCarbs: goals.dailyCarbs,
          dailyFats: goals.dailyFats,
        },
        dietaryPreferences: dietaryPreferences || [],
        mealPlan,
      };
    } catch (error) {
      console.error('AI meal plan generation error:', error.message);
      throw new BadRequestException('Failed to generate weekly meal plan');
    }
  }

  // AI-powered nutrition insights and analysis
  async getNutritionInsights(userId: string) {
    // Get last 7 days of meals
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const meals = await this.prisma.meals.findMany({
      where: {
        user_id: userId,
        date: {
          gte: sevenDaysAgo,
        },
      },
      include: {
        meal_foods: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    if (meals.length === 0) {
      throw new BadRequestException('Not enough nutrition data for insights');
    }

    const goals = await this.getNutritionGoals(userId);

    // Calculate daily averages and patterns
    const dailyData: Record<string, any> = {};

    meals.forEach((meal) => {
      const dateKey = meal.date.toISOString().split('T')[0];
      if (!dailyData[dateKey]) {
        dailyData[dateKey] = {
          calories: 0,
          protein: 0,
          carbs: 0,
          fats: 0,
          mealsCount: 0,
        };
      }

      meal.meal_foods.forEach((food) => {
        dailyData[dateKey].calories += food.calories * food.servings;
        dailyData[dateKey].protein += food.protein * food.servings;
        dailyData[dateKey].carbs += food.carbs * food.servings;
        dailyData[dateKey].fats += food.fats * food.servings;
      });
      dailyData[dateKey].mealsCount++;
    });

    const dailyEntries = Object.values(dailyData);
    const avgCalories =
      dailyEntries.reduce((sum: number, day: any) => sum + day.calories, 0) /
      dailyEntries.length;
    const avgProtein =
      dailyEntries.reduce((sum: number, day: any) => sum + day.protein, 0) /
      dailyEntries.length;
    const avgCarbs =
      dailyEntries.reduce((sum: number, day: any) => sum + day.carbs, 0) /
      dailyEntries.length;
    const avgFats =
      dailyEntries.reduce((sum: number, day: any) => sum + day.fats, 0) /
      dailyEntries.length;

    // Build context for AI
    const prompt = `You are a nutrition analysis expert. Analyze this user's nutrition data and provide actionable insights.

User's Goals:
- Daily Calories: ${goals.dailyCalories} kcal
- Daily Protein: ${goals.dailyProtein}g
- Daily Carbs: ${goals.dailyCarbs}g
- Daily Fats: ${goals.dailyFats}g
- Goal Type: ${goals.goalType}

7-Day Averages:
- Avg Calories: ${Math.round(avgCalories)} kcal (${((avgCalories / goals.dailyCalories) * 100).toFixed(1)}% of goal)
- Avg Protein: ${Math.round(avgProtein)}g (${((avgProtein / goals.dailyProtein) * 100).toFixed(1)}% of goal)
- Avg Carbs: ${Math.round(avgCarbs)}g (${((avgCarbs / goals.dailyCarbs) * 100).toFixed(1)}% of goal)
- Avg Fats: ${Math.round(avgFats)}g (${((avgFats / goals.dailyFats) * 100).toFixed(1)}% of goal)

Provide insights and recommendations:

Format your response as a JSON object:
{
  "overallScore": number (1-10, how well they're hitting goals),
  "summary": "2-3 sentence overview",
  "insights": [
    {
      "type": "success|warning|info",
      "title": "Insight title",
      "description": "Detailed explanation",
      "recommendation": "Specific action to take"
    }
  ],
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area 1", "area 2"],
  "nextSteps": ["actionable step 1", "actionable step 2"]
}

Be specific, actionable, and encouraging. Return ONLY the JSON object.`;

    try {
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          model: 'gpt-4o-mini', // Fast model for insights
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 30000,
        },
      );

      let aiResponse = response.data.choices[0].message.content;
      
      // Strip markdown code fences if present
      aiResponse = aiResponse.trim();
      if (aiResponse.startsWith('```json')) {
        aiResponse = aiResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (aiResponse.startsWith('```')) {
        aiResponse = aiResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const insights = JSON.parse(aiResponse.trim());

      return {
        period: '7 days',
        goals: {
          dailyCalories: goals.dailyCalories,
          dailyProtein: goals.dailyProtein,
          dailyCarbs: goals.dailyCarbs,
          dailyFats: goals.dailyFats,
        },
        averages: {
          calories: Math.round(avgCalories),
          protein: Math.round(avgProtein),
          carbs: Math.round(avgCarbs),
          fats: Math.round(avgFats),
        },
        adherence: {
          calories: Math.round((avgCalories / goals.dailyCalories) * 100),
          protein: Math.round((avgProtein / goals.dailyProtein) * 100),
          carbs: Math.round((avgCarbs / goals.dailyCarbs) * 100),
          fats: Math.round((avgFats / goals.dailyFats) * 100),
        },
        ...insights,
      };
    } catch (error) {
      console.error('AI nutrition insights error:', error.message);
      throw new BadRequestException('Failed to generate nutrition insights');
    }
  }

  // AI-powered grocery list generator from meal plan
  async generateGroceryList(mealPlan: any, servings: number = 1) {
    // Validate input
    if (!mealPlan || typeof mealPlan !== 'object') {
      console.error('❌ Invalid mealPlan:', mealPlan);
      throw new BadRequestException('Invalid meal plan provided');
    }

    const dayKeys = Object.keys(mealPlan);
    if (dayKeys.length === 0) {
      console.error('❌ Empty meal plan');
      throw new BadRequestException('Meal plan is empty');
    }

    console.log(`📋 Generating grocery list for ${dayKeys.length} days`);

    // Extract all ingredients from meal plan
    const allIngredients: string[] = [];

    Object.entries(mealPlan).forEach(([day, dayMeals]: [string, any]) => {
      if (!Array.isArray(dayMeals)) {
        console.warn(`⚠️ Day ${day} meals is not an array:`, dayMeals);
        return;
      }

      dayMeals.forEach((meal: any, index: number) => {
        if (!meal) {
          console.warn(`⚠️ Null meal in ${day} at index ${index}`);
          return;
        }

        if (meal.ingredients && Array.isArray(meal.ingredients)) {
          console.log(`✅ ${day} - ${meal.name || 'Unnamed meal'}: ${meal.ingredients.length} ingredients`);
          allIngredients.push(...meal.ingredients);
        } else {
          console.warn(`⚠️ ${day} - ${meal.name || 'Unnamed meal'}: No ingredients array found`, meal);
        }
      });
    });

    if (allIngredients.length === 0) {
      console.error('❌ No ingredients found in meal plan');
      throw new BadRequestException('No ingredients found in meal plan. Please regenerate your meal plan.');
    }

    console.log(`✅ Total ingredients collected: ${allIngredients.length}`);

    const prompt = `You are a UK-based grocery shopping assistant. Create a smart grocery list from these meal plan ingredients using UK produce names and measurements.

Ingredients needed across the week:
${allIngredients.join(', ')}

Number of servings: ${servings}

IMPORTANT UK LOCALISATION REQUIREMENTS:
- Use UK produce names (e.g., "courgette" not "zucchini", "aubergine" not "eggplant", "coriander" not "cilantro")
- Use metric units primarily (g, kg) with imperial as alternative (e.g., "500g (1.1 lbs)")
- Estimate prices in British pounds (£) based on typical UK supermarket prices (Tesco, Sainsbury's, Asda)
- Consider UK shopping patterns (typical pack sizes, common brands)

Create a consolidated grocery list that:
1. Combines duplicate ingredients with proper quantities in metric units
2. Groups items by category (Produce, Proteins, Grains & Bread, Dairy, Pantry Staples, etc.)
3. Provides estimated quantities in g/kg/ml/L (with imperial equivalents in parentheses)
4. Suggests bulk buying where appropriate for UK shoppers
5. Marks items that are typically pantry staples
6. Estimates realistic UK supermarket prices in pounds

Format your response as a JSON object:
{
  "categories": [
    {
      "name": "Produce",
      "items": [
        {
          "name": "Item name (UK spelling)",
          "quantity": "500g (1.1 lbs)" or "6 pieces",
          "estimatedPrice": "£2.50",
          "isPantryStaple": false,
          "notes": "Optional buying tips for UK shoppers"
        }
      ]
    }
  ],
  "estimatedTotal": "£45.00",
  "shoppingTips": ["UK-specific tip 1", "UK-specific tip 2"]
}

Return ONLY the JSON object, no additional text.`;

    try {
      const response = await axios.post(
        'https://apps.abacus.ai/v1/chat/completions',
        {
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          model: 'gpt-4o', // Use faster GPT-4o instead of mini
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          timeout: 60000, // Increased to 60 seconds
        },
      );

      let aiResponse = response.data.choices[0].message.content;
      
      // Strip markdown code fences if present
      aiResponse = aiResponse.trim();
      if (aiResponse.startsWith('```json')) {
        aiResponse = aiResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (aiResponse.startsWith('```')) {
        aiResponse = aiResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const groceryList = JSON.parse(aiResponse.trim());

      return {
        servings,
        ...groceryList,
      };
    } catch (error) {
      console.error('AI grocery list generation error:', error.message);
      throw new BadRequestException('Failed to generate grocery list');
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

  // Recipe Favorites Methods
  async saveFavoriteRecipe(userId: string, recipe: any) {
    console.log(`[NutritionService] Saving favorite recipe for user ${userId}: ${recipe.name}`);
    
    const user = await this.prisma.users.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    
    // Store in dedicated favorite_recipes field
    const favoriteRecipe = {
      id: `recipe_${Date.now()}`,
      ...recipe,
      savedAt: new Date().toISOString(),
    };
    
    const existingRecipes = Array.isArray(user.favorite_recipes) 
      ? user.favorite_recipes as any[] 
      : [];
    
    const updatedRecipes = [...existingRecipes, favoriteRecipe];
    
    await this.prisma.users.update({
      where: { id: userId },
      data: { favorite_recipes: updatedRecipes as any },
    });
    
    return favoriteRecipe;
  }

  async getFavoriteRecipes(userId: string) {
    console.log(`Getting favorite recipes for user ${userId}`);
    
    const user = await this.prisma.users.findUnique({ where: { id: userId } });
    if (!user) return [];
    
    // Get recipes from dedicated favorite_recipes field
    const recipes = Array.isArray(user.favorite_recipes) 
      ? user.favorite_recipes as any[] 
      : [];
    
    return recipes;
  }

  async deleteFavoriteRecipe(userId: string, recipeId: string) {
    console.log(`Deleting favorite recipe ${recipeId} for user ${userId}`);
    
    const user = await this.prisma.users.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    
    // Remove recipe from favorite_recipes field
    const existingRecipes = Array.isArray(user.favorite_recipes) 
      ? user.favorite_recipes as any[] 
      : [];
    
    const updatedRecipes = existingRecipes.filter((recipe: any) => recipe.id !== recipeId);
    
    await this.prisma.users.update({
      where: { id: userId },
      data: { favorite_recipes: updatedRecipes as any },
    });
    
    return { success: true };
  }

  async exportRecipeToPDF(recipe: any) {
    console.log(`Exporting recipe to PDF: ${recipe.name}`);
    
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margins: { top: 50, bottom: 50, left: 50, right: 50 } });
    const chunks: Buffer[] = [];
    
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    
    const pdfPromise = new Promise<string>((resolve, reject) => {
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(chunks);
        const pdfBase64 = pdfBuffer.toString('base64');
        resolve(`data:application/pdf;base64,${pdfBase64}`);
      });
      doc.on('error', reject);
    });
    
    // Header with branding
    doc.fontSize(24).fillColor('#2c3e75').text('RepSetGo', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(12).fillColor('#666').text('Your Personal Fitness & Nutrition Companion', { align: 'center' });
    doc.moveDown(1);
    
    // Recipe Title
    doc.fontSize(20).fillColor('#2c3e75').text(recipe.name, { align: 'left' });
    doc.moveDown(0.5);
    
    // Description
    if (recipe.description) {
      doc.fontSize(11).fillColor('#333').text(recipe.description, { align: 'left' });
      doc.moveDown(1);
    }
    
    // Recipe Info Row
    doc.fontSize(10).fillColor('#666');
    const servings = recipe.servings || 1;
    const prepTime = recipe.prepTime || 0;
    const cookTime = recipe.cookTime || 0;
    doc.text(`🍽️  ${servings} serving${servings > 1 ? 's' : ''}     ⏱️  ${prepTime + cookTime} min     ${recipe.difficulty || 'medium'}`, { align: 'left' });
    doc.moveDown(1);
    
    // Nutrition Box
    doc.rect(doc.x, doc.y, 495, 80).fillAndStroke('#e8f5e9', '#4caf50');
    doc.fillColor('#1b5e20').fontSize(12).text('Nutrition (per serving)', doc.x + 10, doc.y - 75);
    doc.moveDown(0.5);
    const nutritionY = doc.y;
    doc.fontSize(10).fillColor('#333');
    doc.text(`Calories: ${recipe.calories || 'N/A'}`, doc.x + 10, nutritionY);
    doc.text(`Protein: ${recipe.protein || 'N/A'}g`, doc.x + 140, nutritionY);
    doc.text(`Carbs: ${recipe.carbs || 'N/A'}g`, doc.x + 270, nutritionY);
    doc.text(`Fats: ${recipe.fats || 'N/A'}g`, doc.x + 400, nutritionY);
    doc.y = nutritionY + 50;
    doc.moveDown(1);
    
    // Ingredients
    doc.fontSize(14).fillColor('#2c3e75').text('Ingredients', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#333');
    (recipe.ingredients || []).forEach((ing: any, idx: number) => {
      const text = typeof ing === 'string' ? ing : `${ing.amount} ${ing.item}`;
      doc.text(`• ${text}`, { indent: 10 });
    });
    doc.moveDown(1);
    
    // Instructions
    doc.fontSize(14).fillColor('#2c3e75').text('Instructions', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#333');
    (recipe.instructions || []).forEach((step: string, idx: number) => {
      doc.text(`${idx + 1}. ${step}`, { indent: 10 });
      doc.moveDown(0.3);
    });
    
    // Tips (if any)
    if (recipe.tips && recipe.tips.length > 0) {
      doc.moveDown(1);
      doc.fontSize(14).fillColor('#2c3e75').text('Tips', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#333');
      recipe.tips.forEach((tip: string) => {
        doc.text(`💡 ${tip}`, { indent: 10 });
        doc.moveDown(0.3);
      });
    }
    
    // Footer
    doc.fontSize(8).fillColor('#999').text(
      `Generated by RepSetGo on ${new Date().toLocaleDateString()}`,
      50,
      doc.page.height - 30,
      { align: 'center' }
    );
    
    doc.end();
    
    return { pdfUrl: await pdfPromise };
  }

  async exportAllRecipesToPDF(userId: string) {
    console.log(`Exporting all recipes to PDF for user ${userId}`);
    
    const recipes = await this.getFavoriteRecipes(userId);
    
    if (recipes.length === 0) {
      throw new Error('No recipes to export');
    }
    
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margins: { top: 50, bottom: 50, left: 50, right: 50 } });
    const chunks: Buffer[] = [];
    
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    
    const pdfPromise = new Promise<string>((resolve, reject) => {
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(chunks);
        const pdfBase64 = pdfBuffer.toString('base64');
        resolve(`data:application/pdf;base64,${pdfBase64}`);
      });
      doc.on('error', reject);
    });
    
    // Cover page
    doc.fontSize(28).fillColor('#2c3e75').text('RepSetGo', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(14).fillColor('#666').text('Your Personal Fitness & Nutrition Companion', { align: 'center' });
    doc.moveDown(2);
    doc.fontSize(22).fillColor('#2c3e75').text('My Favourite Recipe Collection', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).fillColor('#999').text(`${recipes.length} recipe${recipes.length > 1 ? 's' : ''}`, { align: 'center' });
    doc.moveDown(3);
    doc.fontSize(10).fillColor('#999').text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });
    
    // Add each recipe
    recipes.forEach((recipe: any, idx: number) => {
      doc.addPage();
      
      // Recipe number header
      doc.fontSize(12).fillColor('#999').text(`Recipe ${idx + 1} of ${recipes.length}`, { align: 'right' });
      doc.moveDown(0.5);
      
      // Recipe Title
      doc.fontSize(20).fillColor('#2c3e75').text(recipe.name, { align: 'left' });
      doc.moveDown(0.5);
      
      // Description
      if (recipe.description) {
        doc.fontSize(11).fillColor('#333').text(recipe.description, { align: 'left' });
        doc.moveDown(1);
      }
      
      // Recipe Info
      doc.fontSize(10).fillColor('#666');
      const servings = recipe.servings || 1;
      const prepTime = recipe.prepTime || 0;
      const cookTime = recipe.cookTime || 0;
      doc.text(`${servings} serving${servings > 1 ? 's' : ''}  |  ${prepTime + cookTime} min`, { align: 'left' });
      doc.moveDown(1);
      
      // Nutrition Box
      const boxX = 50;
      const boxY = doc.y;
      const boxWidth = 495;
      const boxHeight = 70;
      doc.rect(boxX, boxY, boxWidth, boxHeight).fillAndStroke('#e8f5e9', '#4caf50');
      doc.fillColor('#1b5e20').fontSize(11).text('Nutrition', boxX + 10, boxY + 10);
      const nutritionY = boxY + 30;
      doc.fontSize(9).fillColor('#333');
      doc.text(`${recipe.calories || 0} cal`, boxX + 10, nutritionY);
      doc.text(`${recipe.protein || 0}g protein`, boxX + 140, nutritionY);
      doc.text(`${recipe.carbs || 0}g carbs`, boxX + 270, nutritionY);
      doc.text(`${recipe.fats || 0}g fats`, boxX + 400, nutritionY);
      doc.y = boxY + boxHeight + 20;
      
      // Ingredients
      doc.fontSize(13).fillColor('#2c3e75').text('Ingredients', { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(9).fillColor('#333');
      (recipe.ingredients || []).forEach((ing: any) => {
        const text = typeof ing === 'string' ? ing : `${ing.amount} ${ing.item}`;
        doc.text(`• ${text}`, { indent: 10 });
      });
      doc.moveDown(0.8);
      
      // Instructions
      doc.fontSize(13).fillColor('#2c3e75').text('Instructions', { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(9).fillColor('#333');
      (recipe.instructions || []).forEach((step: string, i: number) => {
        doc.text(`${i + 1}. ${step}`, { indent: 10 });
        doc.moveDown(0.2);
      });
    });
    
    // Footer on last page
    doc.fontSize(8).fillColor('#999').text(
      `Generated by RepSetGo • Your Fitness Journey Starts Here`,
      50,
      doc.page.height - 30,
      { align: 'center' }
    );
    
    doc.end();
    
    return { pdfUrl: await pdfPromise };
  }

  /**
   * Set user food preferences (preferred/disliked foods)
   */
  async setFoodPreferences(userId: string, preferences: Array<{ foodItem: string; category: string; preference: number }>) {
    // Delete existing preferences for this user
    await this.prisma.food_preferences.deleteMany({
      where: { user_id: userId },
    });

    // Insert new preferences (skip neutral ones to reduce DB size)
    const preferencesToSave = preferences.filter(p => p.preference !== 0);
    
    if (preferencesToSave.length > 0) {
      await this.prisma.food_preferences.createMany({
        data: preferencesToSave.map(p => ({
          user_id: userId,
          food_item: p.foodItem,
          category: p.category,
          preference: p.preference,
        })),
      });
    }

    return { message: 'Food preferences saved successfully' };
  }

  /**
   * Get user food preferences
   */
  async getFoodPreferences(userId: string) {
    const preferences = await this.prisma.food_preferences.findMany({
      where: { user_id: userId },
      orderBy: [
        { category: 'asc' },
        { food_item: 'asc' },
      ],
    });

    return {
      preferences: preferences.map(p => ({
        foodItem: p.food_item,
        category: p.category,
        preference: p.preference,
      })),
      preferred: preferences.filter(p => p.preference === 1).map(p => p.food_item),
      disliked: preferences.filter(p => p.preference === -1).map(p => p.food_item),
    };
  }

}
