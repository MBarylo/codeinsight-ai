import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AnalyzeCodeDto {
  @IsString()
  @IsNotEmpty({ message: 'Поле з кодом не може бути порожнім.' })
  @MaxLength(30000, { message: 'Код занадто великий (максимум 30 000 символів).' })
  code: string;
}
