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
exports.TestimonialsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const testimonial_schema_1 = require("./schemas/testimonial.schema");
const upload_service_1 = require("../upload/upload.service");
let TestimonialsService = class TestimonialsService {
    testimonialModel;
    uploadService;
    constructor(testimonialModel, uploadService) {
        this.testimonialModel = testimonialModel;
        this.uploadService = uploadService;
    }
    async findAll() {
        return this.testimonialModel.find().sort({ createdAt: -1 }).exec();
    }
    async findById(id) {
        const testimonial = await this.testimonialModel.findById(id).exec();
        if (!testimonial) {
            throw new common_1.NotFoundException(`Testimonial not found`);
        }
        return testimonial;
    }
    async create(createTestimonialDto) {
        const newTestimonial = new this.testimonialModel(createTestimonialDto);
        return newTestimonial.save();
    }
    async update(id, updateTestimonialDto) {
        const testimonial = await this.findById(id);
        const { image } = updateTestimonialDto;
        if (image !== undefined && testimonial.image && testimonial.image !== image) {
            await this.uploadService.deleteFile(testimonial.image);
        }
        testimonial.set(updateTestimonialDto);
        return testimonial.save();
    }
    async remove(id) {
        const testimonial = await this.findById(id);
        if (testimonial.image) {
            await this.uploadService.deleteFile(testimonial.image);
        }
        await this.testimonialModel.findByIdAndDelete(id).exec();
        return testimonial;
    }
};
exports.TestimonialsService = TestimonialsService;
exports.TestimonialsService = TestimonialsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(testimonial_schema_1.Testimonial.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        upload_service_1.UploadService])
], TestimonialsService);
//# sourceMappingURL=testimonials.service.js.map