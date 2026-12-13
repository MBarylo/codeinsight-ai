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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyzeController = void 0;
const common_1 = require("@nestjs/common");
const analyze_service_1 = require("./analyze.service");
const analyze_code_dto_1 = require("./dto/analyze-code.dto");
const apply_recommendations_dto_1 = require("./dto/apply-recommendations.dto");
let AnalyzeController = class AnalyzeController {
    constructor(analyzeService) {
        this.analyzeService = analyzeService;
    }
    health() {
        return {
            status: 'ok',
            service: 'CodeInsight AI API',
            timestamp: new Date().toISOString(),
        };
    }
    async analyzeCode(dto) {
        return this.analyzeService.analyzeCode(dto.code);
    }
    async applyRecommendations(dto) {
        return this.analyzeService.applyRecommendations(dto.code, dto.recommendations);
    }
};
exports.AnalyzeController = AnalyzeController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnalyzeController.prototype, "health", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [analyze_code_dto_1.AnalyzeCodeDto]),
    __metadata("design:returntype", Promise)
], AnalyzeController.prototype, "analyzeCode", null);
__decorate([
    (0, common_1.Post)('apply'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [apply_recommendations_dto_1.ApplyRecommendationsDto]),
    __metadata("design:returntype", Promise)
], AnalyzeController.prototype, "applyRecommendations", null);
exports.AnalyzeController = AnalyzeController = __decorate([
    (0, common_1.Controller)('analyze'),
    __metadata("design:paramtypes", [analyze_service_1.AnalyzeService])
], AnalyzeController);
//# sourceMappingURL=analyze.controller.js.map