export declare class SelectedRecommendationDto {
    id: string;
    category?: string;
    title: string;
    description: string;
    suggestedSnippet?: string;
}
export declare class ApplyRecommendationsDto {
    code: string;
    recommendations: SelectedRecommendationDto[];
}
