import { Model, Types } from 'mongoose';
import { Order } from './schemas/order.schema';
import { Product } from '../products/schemas/product.schema';
import { CheckoutDto } from './dto/checkout.dto';
import { GetOrdersQueryDto } from './dto/get-orders-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { CartService } from '../cart/cart.service';
import { PaymentsService } from '../payments/payments.service';
import { MailService } from '../mail/mail.service';
export declare class OrdersService {
    private readonly orderModel;
    private readonly productModel;
    private readonly cartService;
    private readonly paymentsService;
    private readonly mailService;
    private readonly logger;
    constructor(orderModel: Model<Order>, productModel: Model<Product>, cartService: CartService, paymentsService: PaymentsService, mailService: MailService);
    checkout(guestCartId: string, checkoutDto: CheckoutDto, customerId?: string): Promise<Order>;
    findAll(queryDto: GetOrdersQueryDto): Promise<{
        success: boolean;
        data: (import("mongoose").Document<unknown, {}, Order, {}, import("mongoose").DefaultSchemaOptions> & Order & Required<{
            _id: Types.ObjectId;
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
    findById(id: string): Promise<Order>;
    verifyOrderPayment(orderId: string, adminId: string, verifyPaymentDto: VerifyPaymentDto): Promise<Order>;
    updateOrderStatus(orderId: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<Order>;
    private handleOrderEmail;
    findCustomerOrders(customerId: string, queryDto: GetOrdersQueryDto): Promise<{
        success: boolean;
        data: (import("mongoose").Document<unknown, {}, Order, {}, import("mongoose").DefaultSchemaOptions> & Order & Required<{
            _id: Types.ObjectId;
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
    findCustomerOrderById(orderId: string, customerId: string): Promise<Order>;
}
