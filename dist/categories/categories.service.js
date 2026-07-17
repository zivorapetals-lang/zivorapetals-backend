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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const category_schema_1 = require("./schemas/category.schema");
const slugify_util_1 = require("../common/utils/slugify.util");
const upload_service_1 = require("../upload/upload.service");
let CategoriesService = class CategoriesService {
    categoryModel;
    uploadService;
    constructor(categoryModel, uploadService) {
        this.categoryModel = categoryModel;
        this.uploadService = uploadService;
    }
    async findAllActive() {
        return this.categoryModel
            .find({ isActive: true })
            .sort({ displayOrder: 1 })
            .exec();
    }
    async findBySlug(slug) {
        const category = await this.categoryModel
            .findOne({ slug, isActive: true })
            .exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with slug '${slug}' not found`);
        }
        return category;
    }
    async findAll() {
        return this.categoryModel.find().sort({ displayOrder: 1 }).exec();
    }
    async findById(id) {
        const category = await this.categoryModel.findById(id).exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category not found`);
        }
        return category;
    }
    async create(createCategoryDto) {
        const { name, slug, ...rest } = createCategoryDto;
        const categorySlug = slug ? (0, slugify_util_1.slugify)(slug) : (0, slugify_util_1.slugify)(name);
        const existing = await this.categoryModel.findOne({ slug: categorySlug }).exec();
        if (existing) {
            throw new common_1.ConflictException(`Category with slug '${categorySlug}' already exists. Please choose a different name or custom slug.`);
        }
        const newCategory = new this.categoryModel({
            name,
            slug: categorySlug,
            ...rest,
        });
        return newCategory.save();
    }
    async update(id, updateCategoryDto) {
        const category = await this.findById(id);
        const { name, slug, image, ...rest } = updateCategoryDto;
        if (image !== undefined && category.image && category.image !== image) {
            await this.uploadService.deleteFile(category.image);
        }
        if (slug !== undefined || name !== undefined) {
            const targetSlug = slug ? (0, slugify_util_1.slugify)(slug) : (0, slugify_util_1.slugify)(name || category.name);
            if (targetSlug !== category.slug) {
                const existing = await this.categoryModel.findOne({ slug: targetSlug }).exec();
                if (existing && existing._id.toString() !== id) {
                    throw new common_1.ConflictException(`Category with slug '${targetSlug}' already exists.`);
                }
                category.slug = targetSlug;
            }
        }
        if (name !== undefined)
            category.name = name;
        if (image !== undefined)
            category.image = image;
        category.set(rest);
        return category.save();
    }
    async remove(id) {
        const category = await this.findById(id);
        if (category.image) {
            await this.uploadService.deleteFile(category.image);
        }
        await this.categoryModel.findByIdAndDelete(id).exec();
        return category;
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        upload_service_1.UploadService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map