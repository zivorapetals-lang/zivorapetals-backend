import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { slugify } from '../common/utils/slugify.util';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<Category>,
    private readonly uploadService: UploadService,
  ) {}

  // --- Public APIs ---

  /**
   * Get all active categories sorted by displayOrder
   */
  async findAllActive(): Promise<Category[]> {
    return this.categoryModel
      .find({ isActive: true })
      .sort({ displayOrder: 1 })
      .exec();
  }

  /**
   * Get an active category by its slug
   */
  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoryModel
      .findOne({ slug, isActive: true })
      .exec();
    if (!category) {
      throw new NotFoundException(`Category with slug '${slug}' not found`);
    }
    return category;
  }

  // --- Admin APIs ---

  /**
   * Get all categories (active & inactive)
   */
  async findAll(): Promise<Category[]> {
    return this.categoryModel.find().sort({ displayOrder: 1 }).exec();
  }

  /**
   * Get any category by ID
   */
  async findById(id: string): Promise<Category> {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) {
      throw new NotFoundException(`Category not found`);
    }
    return category;
  }

  /**
   * Create a new category
   */
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name, slug, ...rest } = createCategoryDto;
    
    // Auto-generate slug if not provided
    const categorySlug = slug ? slugify(slug) : slugify(name);

    // Check slug uniqueness
    const existing = await this.categoryModel.findOne({ slug: categorySlug }).exec();
    if (existing) {
      throw new ConflictException(
        `Category with slug '${categorySlug}' already exists. Please choose a different name or custom slug.`,
      );
    }

    const newCategory = new this.categoryModel({
      name,
      slug: categorySlug,
      ...rest,
    });

    return newCategory.save();
  }

  /**
   * Update an existing category
   */
  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findById(id);

    const { name, slug, image, ...rest } = updateCategoryDto;

    // Check image replacement and delete old image
    if (image !== undefined && category.image && category.image !== image) {
      await this.uploadService.deleteFile(category.image);
    }

    // Update slug if it's changing or if name is changing and slug wasn't specified
    if (slug !== undefined || name !== undefined) {
      const targetSlug = slug ? slugify(slug) : slugify(name || category.name);
      
      if (targetSlug !== category.slug) {
        const existing = await this.categoryModel.findOne({ slug: targetSlug }).exec();
        if (existing && existing._id.toString() !== id) {
          throw new ConflictException(
            `Category with slug '${targetSlug}' already exists.`,
          );
        }
        category.slug = targetSlug;
      }
    }

    if (name !== undefined) category.name = name;
    if (image !== undefined) category.image = image;
    
    category.set(rest);
    return category.save();
  }

  /**
   * Delete a category and clean up its image
   */
  async remove(id: string): Promise<Category> {
    const category = await this.findById(id);
    
    // Delete file from disk
    if (category.image) {
      await this.uploadService.deleteFile(category.image);
    }

    await this.categoryModel.findByIdAndDelete(id).exec();
    return category;
  }
}
