import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SelectedRecommendationDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  suggestedSnippet?: string;
}

export class ApplyRecommendationsDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30000)
  code: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedRecommendationDto)
  recommendations: SelectedRecommendationDto[];
}
