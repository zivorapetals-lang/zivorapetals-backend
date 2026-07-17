import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product } from './schemas/product.schema';
import { Category } from '../categories/schemas/category.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
import { slugify } from '../common/utils/slugify.util';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(Category.name) private readonly categoryModel: Model<Category>,
    private readonly uploadService: UploadService,
  ) {}

  // --- Customer / Public APIs ---

  /**
   * Paginated list of active products with extensive filters and sorting.
   */
  async findAllActive(queryDto: GetProductsQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
      minPrice,
      maxPrice,
      tag,
      featured,
      bestSeller,
      newArrival,
      sortBy,
      sortOrder = 'desc',
    } = queryDto;

    const filterQuery: any = { isActive: true };

    // Filter by Category
    if (categoryId) {
      try {
        filterQuery.categoryId = {
          $in: [categoryId, new Types.ObjectId(categoryId)],
        };
      } catch (err) {
        filterQuery.categoryId = categoryId;
      }
    }

    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filterQuery.price = {};
      if (minPrice !== undefined) {
        filterQuery.price.$gte = minPrice;
      }
      if (maxPrice !== undefined) {
        filterQuery.price.$lte = maxPrice;
      }
    }

    // Filter by tag
    if (tag) {
      filterQuery.tags = tag;
    }

    // Filter by collection flags
    if (featured !== undefined) {
      filterQuery.featured = featured;
    }
    if (bestSeller !== undefined) {
      filterQuery.bestSeller = bestSeller;
    }
    if (newArrival !== undefined) {
      filterQuery.newArrival = newArrival;
    }

    // Filter by search (regex on name/sku/tags)
    if (search) {
      filterQuery.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sorting options
    const sortOptions: any = {};
    if (sortBy) {
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = -1; // Default newest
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

  /**
   * Get active product details by slug.
   */
  async findBySlug(slug: string): Promise<Product> {
    const product = await this.productModel
      .findOne({ slug, isActive: true })
      .populate('categoryId', 'name slug')
      .exec();

    if (!product) {
      throw new NotFoundException(`Product with slug '${slug}' not found`);
    }

    return product;
  }

  /**
   * Validates if a product exists and has enough stock.
   */
  async validateStock(productId: string, quantity: number): Promise<Product> {
    const product = await this.productModel.findById(productId).exec();
    if (!product) {
      throw new NotFoundException(`Product not found`);
    }
    if (!product.isActive) {
      throw new BadRequestException(`Product '${product.name}' is currently unavailable`);
    }
    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for '${product.name}'. Available: ${product.stock}, Requested: ${quantity}`,
      );
    }
    return product;
  }

  // --- Admin APIs ---

  /**
   * Find all products for Admin (includes inactive, no public page, full list with populate)
   */
  async findAllAdmin(queryDto: GetProductsQueryDto) {
    const { page = 1, limit = 10, search, categoryId } = queryDto;
    const filterQuery: any = {};

    if (categoryId) {
      try {
        filterQuery.categoryId = {
          $in: [categoryId, new Types.ObjectId(categoryId)],
        };
      } catch (err) {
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

  /**
   * Find any product by ID (Admin)
   */
  async findById(id: string): Promise<Product> {
    const product = await this.productModel
      .findById(id)
      .populate('categoryId', 'name slug')
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  /**
   * Create a new product.
   */
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const { categoryId, name, slug, sku } = createProductDto;

    // Validate category exists
    const categoryExists = await this.categoryModel.findById(categoryId).exec();
    if (!categoryExists) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    // Auto-generate slug
    const productSlug = slug ? slugify(slug) : slugify(name);

    // Validate slug uniqueness
    const slugExists = await this.productModel.findOne({ slug: productSlug }).exec();
    if (slugExists) {
      throw new ConflictException(`Product with slug '${productSlug}' already exists.`);
    }

    // Validate SKU uniqueness
    const skuExists = await this.productModel.findOne({ sku }).exec();
    if (skuExists) {
      throw new ConflictException(`Product with SKU '${sku}' already exists.`);
    }

    const newProduct = new this.productModel({
      ...createProductDto,
      slug: productSlug,
    });

    return newProduct.save();
  }

  /**
   * Update an existing product.
   */
  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findById(id);
    const { categoryId, name, slug, sku, thumbnail, images } = updateProductDto;

    // Validate category if updated
    if (categoryId && categoryId !== product.categoryId.toString()) {
      const categoryExists = await this.categoryModel.findById(categoryId).exec();
      if (!categoryExists) {
        throw new NotFoundException(`Category with ID ${categoryId} not found`);
      }
    }

    // Clean up replaced images
    if (thumbnail !== undefined && product.thumbnail && product.thumbnail !== thumbnail) {
      await this.uploadService.deleteFile(product.thumbnail);
    }
    if (images !== undefined) {
      // Find deleted images to remove from disk
      const removedImages = product.images.filter((img) => !images.includes(img));
      for (const img of removedImages) {
        await this.uploadService.deleteFile(img);
      }
    }

    // Validate SKU uniqueness
    if (sku && sku !== product.sku) {
      const skuExists = await this.productModel.findOne({ sku }).exec();
      if (skuExists && skuExists._id.toString() !== id) {
        throw new ConflictException(`Product with SKU '${sku}' already exists.`);
      }
    }

    // Validate Slug uniqueness
    if (slug !== undefined || name !== undefined) {
      const targetSlug = slug ? slugify(slug) : slugify(name || product.name);
      if (targetSlug !== product.slug) {
        const slugExists = await this.productModel.findOne({ slug: targetSlug }).exec();
        if (slugExists && slugExists._id.toString() !== id) {
          throw new ConflictException(`Product with slug '${targetSlug}' already exists.`);
        }
        product.slug = targetSlug;
      }
    }

    product.set(updateProductDto);
    return product.save();
  }

  /**
   * Delete a product and remove all images from disk.
   */
  async remove(id: string): Promise<Product> {
    const product = await this.findById(id);

    // Delete thumbnail
    if (product.thumbnail) {
      await this.uploadService.deleteFile(product.thumbnail);
    }

    // Delete gallery images
    if (product.images && product.images.length > 0) {
      for (const img of product.images) {
        await this.uploadService.deleteFile(img);
      }
    }

    await this.productModel.findByIdAndDelete(id).exec();
    return product;
  }
}
