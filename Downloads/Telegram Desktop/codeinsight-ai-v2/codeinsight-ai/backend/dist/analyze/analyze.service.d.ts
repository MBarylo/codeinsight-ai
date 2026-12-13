import { ConfigService } from '@nestjs/config';
import { SelectedRecommendationDto } from './dto/apply-recommendations.dto';
export declare class AnalyzeService {
    private readonly configService;
    private genAI;
    private modelName;
    constructor(configService: ConfigService);
    analyzeCode(code: string): Promise<any>;
    applyRecommendations(code: string, recommendations: SelectedRecommendationDto[]): Promise<any>;
}
