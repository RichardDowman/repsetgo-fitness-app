import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NutritionService } from './nutrition.service';
import { SetNutritionGoalsDto } from './dto/set-nutrition-goals.dto';
import { CreateMealDto } from './dto/create-meal.dto';
import { SearchFoodDto } from './dto/search-food.dto';
import { AiMealSuggestionsDto } from './dto/ai-meal-suggestions.dto';
import { AiFoodSwapDto } from './dto/ai-food-swap.dto';
import { AiRecipeDto } from './dto/ai-recipe.dto';
import { GenerateMealPlanDto, GenerateGroceryListDto } from './dto/meal-plan.dto';
import { AddMealFromSuggestionDto } from './dto/add-meal-from-suggestion.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@ApiTags('nutrition')
@Controller('nutrition')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NutritionController {
  constructor(
    private readonly nutritionService: NutritionService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @Post('goals')
  @ApiOperation({ summary: 'Set or update nutrition goals' })
  @ApiResponse({ status: 200, description: 'Nutrition goals updated successfully' })
  async setNutritionGoals(@Request() req: any, @Body() dto: SetNutritionGoalsDto) {
    return this.nutritionService.setNutritionGoals(req.user.userId, dto);
  }

  @Get('goals')
  @ApiOperation({ summary: 'Get user nutrition goals' })
  @ApiResponse({ status: 200, description: 'Returns user nutrition goals' })
  async getNutritionGoals(@Request() req: any) {
    return this.nutritionService.getNutritionGoals(req.user.userId);
  }

  @Post('meals')
  @ApiOperation({ summary: 'Log a meal with foods' })
  @ApiResponse({ status: 201, description: 'Meal logged successfully' })
  async createMeal(@Request() req: any, @Body() dto: CreateMealDto) {
    return this.nutritionService.createMeal(req.user.userId, dto);
  }

  @Get('meals')
  @ApiOperation({ summary: 'Get meals for a date range' })
  @ApiResponse({ status: 200, description: 'Returns list of meals' })
  async getMeals(
    @Request() req: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.nutritionService.getMeals(req.user.userId, startDate, endDate);
  }

  @Get('meals/today')
  @ApiOperation({ summary: 'Get todays meals' })
  @ApiResponse({ status: 200, description: 'Returns todays meals' })
  async getTodayMeals(@Request() req: any) {
    return this.nutritionService.getTodayMeals(req.user.userId);
  }

  @Delete('meals/:id')
  @ApiOperation({ summary: 'Delete a meal' })
  @ApiResponse({ status: 200, description: 'Meal deleted successfully' })
  async deleteMeal(@Request() req: any, @Param('id') mealId: string) {
    return this.nutritionService.deleteMeal(req.user.userId, mealId);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get daily nutrition summary' })
  @ApiResponse({ status: 200, description: 'Returns daily nutrition summary with goals' })
  async getDailySummary(@Request() req: any, @Query('date') date?: string) {
    return this.nutritionService.getDailySummary(req.user.userId, date);
  }

  @Get('summary/daily')
  @ApiOperation({ summary: 'Get daily nutrition summary (alias)' })
  @ApiResponse({ status: 200, description: 'Returns daily nutrition summary with goals' })
  async getDailySummaryAlias(@Request() req: any, @Query('date') date?: string) {
    return this.nutritionService.getDailySummary(req.user.userId, date);
  }

  @Get('foods/search')
  @ApiOperation({ summary: 'Search foods in database and OpenFoodFacts' })
  @ApiResponse({ status: 200, description: 'Returns list of foods matching search' })
  async searchFoods(@Query() dto: SearchFoodDto) {
    return this.nutritionService.searchFoods(dto);
  }

  @Get('foods/barcode/:barcode')
  @ApiOperation({ summary: 'Lookup food by barcode' })
  @ApiResponse({ status: 200, description: 'Returns food information' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async lookupByBarcode(@Param('barcode') barcode: string) {
    return this.nutritionService.lookupByBarcode(barcode);
  }

  @Get('foods/recent')
  @ApiOperation({ summary: 'Get recently used foods for quick-add' })
  @ApiResponse({ status: 200, description: 'Returns list of recent foods' })
  async getRecentFoods(@Request() req: any, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.nutritionService.getRecentFoods(req.user.userId, limitNum);
  }

  @Post('ai/meal-suggestions')
  @ApiOperation({ summary: 'Get AI-powered meal suggestions based on remaining macros' })
  @ApiResponse({ status: 200, description: 'Returns 3 personalized meal suggestions' })
  async getAiMealSuggestions(@Request() req: any, @Body() dto: AiMealSuggestionsDto) {
    console.log('[NutritionController] AI meal suggestions request:', {
      userId: req.user?.userId,
      dto: dto,
    });
    try {
      const result = await this.nutritionService.getAiMealSuggestions(
        req.user.userId,
        dto.mealType,
        dto.dietaryPreferences || [],
        dto.preferredFoods || [],
        dto.dislikedFoods || [],
      );
      console.log('[NutritionController] AI meal suggestions success');
      return result;
    } catch (error) {
      console.error('[NutritionController] AI meal suggestions error:', error);
      throw error;
    }
  }

  @Post('ai/food-swap')
  @ApiOperation({ summary: 'Get AI-powered healthier food alternatives' })
  @ApiResponse({ status: 200, description: 'Returns 3 healthier food alternatives' })
  async getAiFoodSwap(@Request() req: any, @Body() dto: AiFoodSwapDto) {
    return this.nutritionService.getAiFoodSwap(
      req.user.userId,
      dto.foodName,
      dto.currentNutrition,
      dto.swapReason,
    );
  }

  @Post('ai/recipe')
  @ApiOperation({ summary: 'Generate AI-powered custom recipe' })
  @ApiResponse({ status: 200, description: 'Returns a detailed recipe with nutrition info' })
  async generateAiRecipe(@Request() req: any, @Body() dto: AiRecipeDto) {
    const userId = req.user.userId;
    
    // Check if this is from a meal suggestion (unlimited) or standalone (counts toward limit)
    const fromSuggestion = dto.ingredients && dto.ingredients.length > 0;
    
    // Generate the recipe
    const recipe = await this.nutritionService.generateAiRecipe(
      userId,
      dto.targetNutrition,
      dto.dietaryPreferences,
      dto.ingredients,
    );
    
    // Only increment generation count if NOT from a meal suggestion
    // Recipe generation from meal suggestions is unlimited for all users
    if (!fromSuggestion) {
      await this.subscriptionsService.incrementGenerationCount(userId, recipe);
    }
    
    return recipe;
  }

  @Post('ai/meal-plan')
  @ApiOperation({ summary: 'Generate AI-powered weekly meal plan' })
  @ApiResponse({ status: 200, description: 'Returns a 7-day meal plan with recipes' })
  async generateWeeklyMealPlan(@Request() req: any, @Body() dto: GenerateMealPlanDto) {
    return this.nutritionService.generateWeeklyMealPlan(
      req.user.userId,
      dto.dietaryPreferences,
      dto.mealsPerDay || 3,
      dto.preferredFoods || [],
      dto.dislikedFoods || [],
    );
  }

  @Get('ai/insights')
  @ApiOperation({ summary: 'Get AI-powered nutrition insights and recommendations' })
  @ApiResponse({ status: 200, description: 'Returns personalized nutrition insights based on last 7 days' })
  async getNutritionInsights(@Request() req: any) {
    return this.nutritionService.getNutritionInsights(req.user.userId);
  }

  @Post('ai/grocery-list')
  @ApiOperation({ summary: 'Generate smart grocery list from meal plan' })
  @ApiResponse({ status: 200, description: 'Returns consolidated grocery list with categories' })
  async generateGroceryList(@Body() dto: GenerateGroceryListDto) {
    return this.nutritionService.generateGroceryList(
      dto.mealPlan,
      dto.servings || 1,
    );
  }

  @Post('meals/from-suggestion')
  @ApiOperation({ summary: 'Add meal from AI suggestion' })
  @ApiResponse({ status: 201, description: 'Meal added successfully from AI suggestion' })
  async addMealFromSuggestion(@Request() req: any, @Body() dto: AddMealFromSuggestionDto) {
    const createMealDto = {
      mealType: dto.mealType,
      mealName: dto.mealName,
      date: new Date().toISOString(),
      notes: dto.notes,
      foods: dto.foods,
    };
    return this.nutritionService.createMeal(req.user.userId, createMealDto);
  }

  // Recipe Favorites
  @Post('recipes/favorites')
  @ApiOperation({ summary: 'Save recipe to favorites' })
  @ApiResponse({ status: 201, description: 'Recipe saved to favorites' })
  async saveFavoriteRecipe(@Request() req: any, @Body() recipe: any) {
    const userId = req.user.userId;
    
    // Check if user can save recipe (handles free tier limits)
    await this.subscriptionsService.incrementRecipeSavedCount(userId);
    
    return this.nutritionService.saveFavoriteRecipe(userId, recipe);
  }

  @Get('recipes/favorites')
  @ApiOperation({ summary: 'Get all favorite recipes' })
  @ApiResponse({ status: 200, description: 'Returns all saved favorite recipes' })
  async getFavoriteRecipes(@Request() req: any) {
    return this.nutritionService.getFavoriteRecipes(req.user.userId);
  }

  @Delete('recipes/favorites/:id')
  @ApiOperation({ summary: 'Delete favorite recipe' })
  @ApiResponse({ status: 200, description: 'Recipe deleted from favorites' })
  async deleteFavoriteRecipe(@Request() req: any, @Param('id') recipeId: string) {
    const userId = req.user.userId;
    
    // Delete the recipe
    const result = await this.nutritionService.deleteFavoriteRecipe(userId, recipeId);
    
    // Decrement saved count to free up slot (only for free users)
    await this.subscriptionsService.decrementRecipeSavedCount(userId);
    
    return result;
  }

  @Post('recipes/export-pdf')
  @ApiOperation({ summary: 'Export recipe to PDF' })
  @ApiResponse({ status: 200, description: 'Returns PDF URL' })
  async exportRecipeToPDF(@Body() body: { recipe: any }) {
    return this.nutritionService.exportRecipeToPDF(body.recipe);
  }

  @Post('recipes/export-all-pdf')
  @ApiOperation({ summary: 'Export all favorite recipes to PDF' })
  @ApiResponse({ status: 200, description: 'Returns PDF URL for all recipes' })
  async exportAllRecipesToPDF(@Request() req: any) {
    return this.nutritionService.exportAllRecipesToPDF(req.user.userId);
  }

  @Post('food-preferences')
  @ApiOperation({ summary: 'Set user food preferences (preferred/disliked foods)' })
  @ApiResponse({ status: 200, description: 'Food preferences saved successfully' })
  async setFoodPreferences(@Request() req: any, @Body() dto: any) {
    return this.nutritionService.setFoodPreferences(req.user.userId, dto.preferences);
  }

  @Get('food-preferences')
  @ApiOperation({ summary: 'Get user food preferences' })
  @ApiResponse({ status: 200, description: 'Returns user food preferences' })
  async getFoodPreferences(@Request() req: any) {
    return this.nutritionService.getFoodPreferences(req.user.userId);
  }

}
