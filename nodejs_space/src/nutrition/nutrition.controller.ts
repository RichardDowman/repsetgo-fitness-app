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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('nutrition')
@Controller('nutrition')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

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
}
