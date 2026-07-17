import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    getActiveProducts(query: GetProductsQueryDto): Promise<{
        success: boolean;
        data: (import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getProductBySlug(slug: string): Promise<import("./schemas/product.schema").Product>;
    getAllProductsAdmin(query: GetProductsQueryDto): Promise<{
        success: boolean;
        data: (import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getProductByIdAdmin(id: string): Promise<import("./schemas/product.schema").Product>;
    createProduct(createProductDto: CreateProductDto): Promise<import("./schemas/product.schema").Product>;
    updateProduct(id: string, updateProductDto: UpdateProductDto): Promise<import("./schemas/product.schema").Product>;
    deleteProduct(id: string): Promise<import("./schemas/product.schema").Product>;
}
