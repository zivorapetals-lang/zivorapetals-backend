import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    getActiveCategories(): Promise<import("./schemas/category.schema").Category[]>;
    getCategoryBySlug(slug: string): Promise<import("./schemas/category.schema").Category>;
    getAllCategories(): Promise<import("./schemas/category.schema").Category[]>;
    getCategoryById(id: string): Promise<import("./schemas/category.schema").Category>;
    createCategory(createCategoryDto: CreateCategoryDto): Promise<import("./schemas/category.schema").Category>;
    updateCategory(id: string, updateCategoryDto: UpdateCategoryDto): Promise<import("./schemas/category.schema").Category>;
    deleteCategory(id: string): Promise<import("./schemas/category.schema").Category>;
}
