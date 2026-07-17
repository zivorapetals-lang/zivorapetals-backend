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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("./schemas/product.schema");
const category_schema_1 = require("../categories/schemas/category.schema");
const slugify_util_1 = require("../common/utils/slugify.util");
const upload_service_1 = require("../upload/upload.service");
let ProductsService = class ProductsService {
    productModel;
    categoryModel;
    uploadService;
    constructor(productModel, categoryModel, uploadService) {
        this.productModel = productModel;
        this.categoryModel = categoryModel;
        this.uploadService = uploadService;
    }
    async findAllActive(queryDto) {
        const { page = 1, limit = 10, search, categoryId, minPrice, maxPrice, tag, featured, bestSeller, newArrival, sortBy, sortOrder = 'desc', } = queryDto;
        const filterQuery = { isActive: true };
        if (categoryId) {
            try {
                filterQuery.categoryId = {
                    $in: [categoryId, new mongoose_2.Types.ObjectId(categoryId)],
                };
            }
            catch (err) {
                filterQuery.categoryId = categoryId;
            }
        }
        if (minPrice !== undefined || maxPrice !== undefined) {
            filterQuery.price = {};
            if (minPrice !== undefined) {
                filterQuery.price.$gte = minPrice;
            }
            if (maxPrice !== undefined) {
                filterQuery.price.$lte = maxPrice;
            }
        }
        if (tag) {
            filterQuery.tags = tag;
        }
        if (featured !== undefined) {
            filterQuery.featured = featured;
        }
        if (bestSeller !== undefined) {
            filterQuery.bestSeller = bestSeller;
        }
        if (newArrival !== undefined) {
            filterQuery.newArrival = newArrival;
        }
        if (search) {
            filterQuery.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } },
                { shortDescription: { $regex: search, $options: 'i' } },
            ];
        }
        const sortOptions = {};
        if (sortBy) {
            sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;
        }
        else {
            sortOptions.createdAt = -1;
        }
        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            this.productModel
                .find(filterQuery)
                .sort(sortOptions)
                .skip(skip)
                .limit(limit)
                .populate('categoryId', 'name slug')
                .exec(),
            this.productModel.countDocuments(filterQuery).exec(),
        ]);
        return {
            success: true,
            data: products,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findBySlug(slug) {
        const product = await this.productModel
            .findOne({ slug, isActive: true })
            .populate('categoryId', 'name slug')
            .exec();
        if (!product) {
            throw new common_1.NotFoundException(`Product with slug '${slug}' not found`);
        }
        return product;
    }
    async validateStock(productId, quantity) {
        const product = await this.productModel.findById(productId).exec();
        if (!product) {
            throw new common_1.NotFoundException(`Product not found`);
        }
        if (!product.isActive) {
            throw new common_1.BadRequestException(`Product '${product.name}' is currently unavailable`);
        }
        if (product.stock < quantity) {
            throw new common_1.BadRequestException(`Insufficient stock for '${product.name}'. Available: ${product.stock}, Requested: ${quantity}`);
        }
        return product;
    }
    async findAllAdmin(queryDto) {
        const { page = 1, limit = 10, search, categoryId } = queryDto;
        const filterQuery = {};
        if (categoryId) {
            try {
                filterQuery.categoryId = {
                    $in: [categoryId, new mongoose_2.Types.ObjectId(categoryId)],
                };
            }
            catch (err) {
                filterQuery.categoryId = categoryId;
            }
        }
        if (search) {
            filterQuery.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
            ];
        }
        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            this.productModel
                .find(filterQuery)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('categoryId', 'name slug')
                .exec(),
            this.productModel.countDocuments(filterQuery).exec(),
        ]);
        return {
            success: true,
            data: products,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findById(id) {
        const product = await this.productModel
            .findById(id)
            .populate('categoryId', 'name slug')
            .exec();
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return product;
    }
    async create(createProductDto) {
        const { categoryId, name, slug, sku } = createProductDto;
        const categoryExists = await this.categoryModel.findById(categoryId).exec();
        if (!categoryExists) {
            throw new common_1.NotFoundException(`Category with ID ${categoryId} not found`);
        }
        const productSlug = slug ? (0, slugify_util_1.slugify)(slug) : (0, slugify_util_1.slugify)(name);
        const slugExists = await this.productModel.findOne({ slug: productSlug }).exec();
        if (slugExists) {
            throw new common_1.ConflictException(`Product with slug '${productSlug}' already exists.`);
        }
        const skuExists = await this.productModel.findOne({ sku }).exec();
        if (skuExists) {
            throw new common_1.ConflictException(`Product with SKU '${sku}' already exists.`);
        }
        const newProduct = new this.productModel({
            ...createProductDto,
            slug: productSlug,
        });
        return newProduct.save();
    }
    async update(id, updateProductDto) {
        const product = await this.findById(id);
        const { categoryId, name, slug, sku, thumbnail, images } = updateProductDto;
        if (categoryId && categoryId !== product.categoryId.toString()) {
            const categoryExists = await this.categoryModel.findById(categoryId).exec();
            if (!categoryExists) {
                throw new common_1.NotFoundException(`Category with ID ${categoryId} not found`);
            }
        }
        if (thumbnail !== undefined && product.thumbnail && product.thumbnail !== thumbnail) {
            await this.uploadService.deleteFile(product.thumbnail);
        }
        if (images !== undefined) {
            const removedImages = product.images.filter((img) => !images.includes(img));
            for (const img of removedImages) {
                await this.uploadService.deleteFile(img);
            }
        }
        if (sku && sku !== product.sku) {
            const skuExists = await this.productModel.findOne({ sku }).exec();
            if (skuExists && skuExists._id.toString() !== id) {
                throw new common_1.ConflictException(`Product with SKU '${sku}' already exists.`);
            }
        }
        if (slug !== undefined || name !== undefined) {
            const targetSlug = slug ? (0, slugify_util_1.slugify)(slug) : (0, slugify_util_1.slugify)(name || product.name);
            if (targetSlug !== product.slug) {
                const slugExists = await this.productModel.findOne({ slug: targetSlug }).exec();
                if (slugExists && slugExists._id.toString() !== id) {
                    throw new common_1.ConflictException(`Product with slug '${targetSlug}' already exists.`);
                }
                product.slug = targetSlug;
            }
        }
        product.set(updateProductDto);
        return product.save();
    }
    async remove(id) {
        const product = await this.findById(id);
        if (product.thumbnail) {
            await this.uploadService.deleteFile(product.thumbnail);
        }
        if (product.images && product.images.length > 0) {
            for (const img of product.images) {
                await this.uploadService.deleteFile(img);
            }
        }
        await this.productModel.findByIdAndDelete(id).exec();
        return product;
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        upload_service_1.UploadService])
], ProductsService);
//# sourceMappingURL=products.service.js.map