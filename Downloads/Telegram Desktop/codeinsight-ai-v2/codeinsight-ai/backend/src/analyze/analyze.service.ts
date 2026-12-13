import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { SelectedRecommendationDto } from './dto/apply-recommendations.dto';

@Injectable()
export class AnalyzeService {
  private genAI: GoogleGenerativeAI | null = null;
  private modelName: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.modelName =
      this.configService.get<string>('GEMINI_MODEL') || 'gemini-3.8-flash';

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
  }

  async analyzeCode(code: string) {
    if (!code || !code.trim()) {
      throw new BadRequestException('Будь ласка, вставте програмний код.');
    }

    if (!this.genAI) {
      throw new InternalServerErrorException(
        'GEMINI_API_KEY не налаштований на сервері. Додайте ключ у файл backend/.env.',
      );
    }

    const model = this.genAI.getGenerativeModel({
      model: this.modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            explanation: {
              type: SchemaType.OBJECT,
              properties: {
                summary: { type: SchemaType.STRING },
                steps: {
                  type: SchemaType.ARRAY,
                  items: { type: SchemaType.STRING },
                },
              },
              required: ['summary', 'steps'],
            },
            issues: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  id: { type: SchemaType.STRING },
                  severity: {
                    type: SchemaType.STRING,
                    enum: ['critical', 'warning', 'info'],
                  },
                  lineHint: { type: SchemaType.STRING },
                  title: { type: SchemaType.STRING },
                  description: { type: SchemaType.STRING },
                },
                required: ['id', 'severity', 'title', 'description'],
              },
            },
            recommendations: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  id: { type: SchemaType.STRING },
                  category: { type: SchemaType.STRING },
                  title: { type: SchemaType.STRING },
                  description: { type: SchemaType.STRING },
                  suggestedSnippet: { type: SchemaType.STRING },
                },
                required: ['id', 'category', 'title', 'description'],
              },
            },
            optimizations: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  id: { type: SchemaType.STRING },
                  title: { type: SchemaType.STRING },
                  impact: { type: SchemaType.STRING },
                  description: { type: SchemaType.STRING },
                },
                required: ['id', 'title', 'impact', 'description'],
              },
            },
            tests: {
              type: SchemaType.OBJECT,
              properties: {
                framework: { type: SchemaType.STRING },
                description: { type: SchemaType.STRING },
                testCode: { type: SchemaType.STRING },
              },
              required: ['framework', 'description', 'testCode'],
            },
          },
          required: [
            'explanation',
            'issues',
            'recommendations',
            'optimizations',
            'tests',
          ],
        },
      },
    });

    const prompt = `Ти — старший інженер-програміст та архітектор ПЗ у системі CodeInsight AI.
Проаналізуй наданий користувачем фрагмент коду (автоматично визнач мову та контекст, не згадуючи обмежень).
Усі пояснення, заголовки та описи надай професійною українською мовою. Код та приклади коду залишай валідними.

Обов'язково поверни структурований JSON зі следуючими розділами:
1. explanation: стисле резюме (summary) того, що робить код, і покроковий розбір (steps).
2. issues: список знайдених помилок, багів, вразливостей або потенційних проблем (severity: 'critical' | 'warning' | 'info', lineHint, title, description). Якщо помилок немає, поверни порожній масив.
3. recommendations: конкретні рекомендації щодо покращення читабельності, чистоти коду, архітектури та надійності (id, category, title, description, suggestedSnippet). Користувач зможе вибрати, які саме з них застосувати.
4. optimizations: пропозиції щодо оптимізації швидкодії, алгоритмічної складності або використання пам'яті (id, title, impact, description).
5. tests: приклади юніт-тестів для цього коду (framework, description, testCode), що покривають основні та крайні випадки.

Код для аналізу:
\`\`\`
${code}
\`\`\``;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      return JSON.parse(text);
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Помилка під час аналізу коду через ШІ: ${error?.message || 'Невідома помилка'}`,
      );
    }
  }

  async applyRecommendations(
    code: string,
    recommendations: SelectedRecommendationDto[],
  ) {
    if (!recommendations || recommendations.length === 0) {
      throw new BadRequestException(
        'Оберіть хоча б одну рекомендацію для застосування.',
      );
    }

    if (!this.genAI) {
      throw new InternalServerErrorException(
        'GEMINI_API_KEY не налаштований на сервері.',
      );
    }

    const model = this.genAI.getGenerativeModel({
      model: this.modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            updatedCode: { type: SchemaType.STRING },
            appliedSummary: { type: SchemaType.STRING },
          },
          required: ['updatedCode', 'appliedSummary'],
        },
      },
    });

    const formattedRecs = recommendations
      .map(
        (r, i) =>
          `${i + 1}. ${r.title}: ${r.description}${
            r.suggestedSnippet ? `\nПриклад: ${r.suggestedSnippet}` : ''
          }`,
      )
      .join('\n\n');

    const prompt = `Ти — старший розробник у системі CodeInsight AI.
Онови початковий код, застосувавши ВИКЛЮЧНО обрані користувачем рекомендації нижче. Збережи початкову бізнес-логіку та мову програмування.
Поверни чистий оновлений код у полі updatedCode та короткий опис внесених змін українською у полі appliedSummary.

Початковий код:
\`\`\`
${code}
\`\`\`

Обрані рекомендації для застосування:
${formattedRecs}`;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      return JSON.parse(text);
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Помилка застосування рекомендацій: ${error?.message || 'Невідома помилка'}`,
      );
    }
  }
}
