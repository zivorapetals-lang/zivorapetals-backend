import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { GetOrdersQueryDto } from './dto/get-orders-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { Admin } from '../auth/schemas/admin.schema';
import { Customer } from '../auth/schemas/customer.schema';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    checkout(cartId: string, checkoutDto: CheckoutDto, customer?: Customer): Promise<import("./schemas/order.schema").Order>;
    getCustomerOrders(customer: Customer, query: GetOrdersQueryDto): Promise<{
        success: boolean;
        data: (import("mongoose").Document<unknown, {}, import("./schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/order.schema").Order & Required<{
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
    getCustomerOrderById(id: string, customer: Customer): Promise<import("./schemas/order.schema").Order>;
    getAllOrders(query: GetOrdersQueryDto): Promise<{
        success: boolean;
        data: (import("mongoose").Document<unknown, {}, import("./schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/order.schema").Order & Required<{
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
    getOrderById(id: string): Promise<import("./schemas/order.schema").Order>;
    verifyPayment(id: string, admin: Admin, verifyPaymentDto: VerifyPaymentDto): Promise<import("./schemas/order.schema").Order>;
    updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<import("./schemas/order.schema").Order>;
}
