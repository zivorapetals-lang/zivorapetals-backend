import { PaginationQueryDto } from '../../common/dto/pagination.dto';
export declare class GetOrdersQueryDto extends PaginationQueryDto {
    orderStatus?: string;
    paymentStatus?: string;
    startDate?: string;
    endDate?: string;
}
