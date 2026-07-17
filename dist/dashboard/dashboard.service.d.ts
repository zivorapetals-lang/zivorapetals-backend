import { Model } from 'mongoose';
import { Order } from '../orders/schemas/order.schema';
import { Product } from '../products/schemas/product.schema';
import { Category } from '../categories/schemas/category.schema';
export declare class DashboardService {
    private readonly orderModel;
    private readonly productModel;
    private readonly categoryModel;
    constructor(orderModel: Model<Order>, productModel: Model<Product>, categoryModel: Model<Category>);
    getMetrics(): Promise<{
        totalOrders: number;
        paidOrders: number;
        pendingVerifications: number;
        totalProducts: number;
        totalCategories: number;
        totalRevenue: any;
        pendingVerificationOrders: (import("mongoose").Document<unknown, {}, Order, {}, import("mongoose").DefaultSchemaOptions> & Order & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
}
