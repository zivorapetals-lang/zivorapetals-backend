export declare class CreateProductDto {
    categoryId: string;
    name: string;
    slug?: string;
    shortDescription?: string;
    description?: string;
    price: number;
    discountPrice?: number;
    stock: number;
    sku: string;
    thumbnail?: string;
    images?: string[];
    tags?: string[];
    featured?: boolean;
    bestSeller?: boolean;
    newArrival?: boolean;
    isActive?: boolean;
}
