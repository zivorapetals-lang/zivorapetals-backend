import { PaginationQueryDto } from '../../common/dto/pagination.dto';
export declare class GetProductsQueryDto extends PaginationQueryDto {
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    tag?: string;
    featured?: boolean;
    bestSeller?: boolean;
    newArrival?: boolean;
}
