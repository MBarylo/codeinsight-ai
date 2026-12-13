"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyzeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const generative_ai_1 = require("@google/generative-ai");
let AnalyzeService = class AnalyzeService {
    constructor(configService) {
        this.configService = configService;
        this.genAI = null;
        const apiKey = this.configService.get('GEMINI_API_KEY');
        this.modelName =
            this.configService.get('GEMINI_MODEL') || 'gemini-3.8-flash';
        if (apiKey && apiKey !== 'your_gemini_api_key_here') {
            this.genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        }
    }
    async analyzeCode(code) {
        if (!code || !code.trim()) {
            throw new common_1.BadRequestException('Будь ласка, вставте програмний код.');
        }
        if (!this.genAI) {
            throw new common_1.InternalServerErrorException('GEMINI_API_KEY не налаштований на сервері. Додайте ключ у файл backend/.env.');
        }
        const model = this.genAI.getGenerativeModel({
            model: this.modelName,
            generationConfig: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: generative_ai_1.SchemaType.OBJECT,
                    properties: {
                        explanation: {
                            type: generative_ai_1.SchemaType.OBJECT,
                            properties: {
                                summary: { type: generative_ai_1.SchemaType.STRING },
                                steps: {
                                    type: generative_ai_1.SchemaType.ARRAY,
                                    items: { type: generative_ai_1.SchemaType.STRING },
                                },
                            },
                            required: ['summary', 'steps'],
                        },
                        issues: {
                            type: generative_ai_1.SchemaType.ARRAY,
                            items: {
                                type: generative_ai_1.SchemaType.OBJECT,
                                properties: {
                                    id: { type: generative_ai_1.SchemaType.STRING },
                                    severity: {
                                        type: generative_ai_1.SchemaType.STRING,
                                        enum: ['critical', 'warning', 'info'],
                                    },
                                    lineHint: { type: generative_ai_1.SchemaType.STRING },
                                    title: { type: generative_ai_1.SchemaType.STRING },
                                    description: { type: generative_ai_1.SchemaType.STRING },
                                },
                                required: ['id', 'severity', 'title', 'description'],
                            },
                        },
                        recommendations: {
                            type: generative_ai_1.SchemaType.ARRAY,
                            items: {
                                type: generative_ai_1.SchemaType.OBJECT,
                                properties: {
                                    id: { type: generative_ai_1.SchemaType.STRING },
                                    category: { type: generative_ai_1.SchemaType.STRING },
                                    title: { type: generative_ai_1.SchemaType.STRING },
                                    description: { type: generative_ai_1.SchemaType.STRING },
                                    suggestedSnippet: { type: generative_ai_1.SchemaType.STRING },
                                },
                                required: ['id', 'category', 'title', 'description'],
                            },
                        },
                        optimizations: {
                            type: generative_ai_1.SchemaType.ARRAY,
                            items: {
                                type: generative_ai_1.SchemaType.OBJECT,
                                properties: {
                                    id: { type: generative_ai_1.SchemaType.STRING },
                                    title: { type: generative_ai_1.SchemaType.STRING },
                                    impact: { type: generative_ai_1.SchemaType.STRING },
                                    description: { type: generative_ai_1.SchemaType.STRING },
                                },
                                required: ['id', 'title', 'impact', 'description'],
                            },
                        },
                        tests: {
                            type: generative_ai_1.SchemaType.OBJECT,
                            properties: {
                                framework: { type: generative_ai_1.SchemaType.STRING },
                                description: { type: generative_ai_1.SchemaType.STRING },
                                testCode: { type: generative_ai_1.SchemaType.STRING },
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
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(`Помилка під час аналізу коду через ШІ: ${error?.message || 'Невідома помилка'}`);
        }
    }
    async applyRecommendations(code, recommendations) {
        if (!recommendations || recommendations.length === 0) {
            throw new common_1.BadRequestException('Оберіть хоча б одну рекомендацію для застосування.');
        }
        if (!this.genAI) {
            throw new common_1.InternalServerErrorException('GEMINI_API_KEY не налаштований на сервері.');
        }
        const model = this.genAI.getGenerativeModel({
            model: this.modelName,
            generationConfig: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: generative_ai_1.SchemaType.OBJECT,
                    properties: {
                        updatedCode: { type: generative_ai_1.SchemaType.STRING },
                        appliedSummary: { type: generative_ai_1.SchemaType.STRING },
                    },
                    required: ['updatedCode', 'appliedSummary'],
                },
            },
        });
        const formattedRecs = recommendations
            .map((r, i) => `${i + 1}. ${r.title}: ${r.description}${r.suggestedSnippet ? `\nПриклад: ${r.suggestedSnippet}` : ''}`)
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
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(`Помилка застосування рекомендацій: ${error?.message || 'Невідома помилка'}`);
        }
    }
};
exports.AnalyzeService = AnalyzeService;
exports.AnalyzeService = AnalyzeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AnalyzeService);
//# sourceMappingURL=analyze.service.js.map