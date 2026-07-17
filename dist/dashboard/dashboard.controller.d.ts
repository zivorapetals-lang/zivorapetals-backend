import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getDashboardMetrics(): Promise<{
        totalOrders: number;
        paidOrders: number;
        pendingVerifications: number;
        totalProducts: number;
        totalCategories: number;
        totalRevenue: any;
        pendingVerificationOrders: (import("mongoose").Document<unknown, {}, import("../orders/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../orders/schemas/order.schema").Order & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
}
