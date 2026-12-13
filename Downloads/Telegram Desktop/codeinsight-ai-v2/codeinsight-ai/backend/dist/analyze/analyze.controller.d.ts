import { AnalyzeService } from './analyze.service';
import { AnalyzeCodeDto } from './dto/analyze-code.dto';
import { ApplyRecommendationsDto } from './dto/apply-recommendations.dto';
export declare class AnalyzeController {
    private readonly analyzeService;
    constructor(analyzeService: AnalyzeService);
    health(): {
        status: string;
        service: string;
        timestamp: string;
    };
    analyzeCode(dto: AnalyzeCodeDto): Promise<any>;
    applyRecommendations(dto: ApplyRecommendationsDto): Promise<any>;
}
