import { Body, Controller, Get, Post } from '@nestjs/common';
import { AnalyzeService } from './analyze.service';
import { AnalyzeCodeDto } from './dto/analyze-code.dto';
import { ApplyRecommendationsDto } from './dto/apply-recommendations.dto';

@Controller('analyze')
export class AnalyzeController {
  constructor(private readonly analyzeService: AnalyzeService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'CodeInsight AI API',
      timestamp: new Date().toISOString(),
    };
  }

  @Post()
  async analyzeCode(@Body() dto: AnalyzeCodeDto) {
    return this.analyzeService.analyzeCode(dto.code);
  }

  @Post('apply')
  async applyRecommendations(@Body() dto: ApplyRecommendationsDto) {
    return this.analyzeService.applyRecommendations(
      dto.code,
      dto.recommendations,
    );
  }
}
