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
exports.TestimonialsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const testimonials_service_1 = require("./testimonials.service");
const create_testimonial_dto_1 = require("./dto/create-testimonial.dto");
const update_testimonial_dto_1 = require("./dto/update-testimonial.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let TestimonialsController = class TestimonialsController {
    testimonialsService;
    constructor(testimonialsService) {
        this.testimonialsService = testimonialsService;
    }
    async getTestimonials() {
        return this.testimonialsService.findAll();
    }
    async getTestimonialById(id) {
        return this.testimonialsService.findById(id);
    }
    async createTestimonial(createTestimonialDto) {
        return this.testimonialsService.create(createTestimonialDto);
    }
    async updateTestimonial(id, updateTestimonialDto) {
        return this.testimonialsService.update(id, updateTestimonialDto);
    }
    async deleteTestimonial(id) {
        return this.testimonialsService.remove(id);
    }
};
exports.TestimonialsController = TestimonialsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all customer testimonials/reviews (Public)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Testimonials retrieved successfully' }),
    (0, common_1.Get)('testimonials'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TestimonialsController.prototype, "getTestimonials", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get testimonial by ID (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Testimonial details retrieved' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Testimonial not found' }),
    (0, common_1.Get)('admin/testimonials/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TestimonialsController.prototype, "getTestimonialById", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new customer review (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Testimonial created successfully' }),
    (0, common_1.Post)('admin/testimonials'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_testimonial_dto_1.CreateTestimonialDto]),
    __metadata("design:returntype", Promise)
], TestimonialsController.prototype, "createTestimonial", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Update an existing testimonial (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Testimonial updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Testimonial not found' }),
    (0, common_1.Put)('admin/testimonials/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_testimonial_dto_1.UpdateTestimonialDto]),
    __metadata("design:returntype", Promise)
], TestimonialsController.prototype, "updateTestimonial", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a testimonial review (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Testimonial deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Testimonial not found' }),
    (0, common_1.Delete)('admin/testimonials/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TestimonialsController.prototype, "deleteTestimonial", null);
exports.TestimonialsController = TestimonialsController = __decorate([
    (0, swagger_1.ApiTags)('Testimonials'),
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [testimonials_service_1.TestimonialsService])
], TestimonialsController);
//# sourceMappingURL=testimonials.controller.js.map