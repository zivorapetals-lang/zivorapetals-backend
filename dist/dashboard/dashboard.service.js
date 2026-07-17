"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("../orders/schemas/order.schema");
const product_schema_1 = require("../products/schemas/product.schema");
const category_schema_1 = require("../categories/schemas/category.schema");
let DashboardService = class DashboardService {
    orderModel;
    productModel;
    categoryModel;
    constructor(orderModel, productModel, categoryModel) {
        this.orderModel = orderModel;
        this.productModel = productModel;
        this.categoryModel = categoryModel;
    }
    async getMetrics() {
        const [totalOrders, paidOrders, pendingVerifications, totalProducts, totalCategories,] = await Promise.all([
            this.orderModel.countDocuments().exec(),
            this.orderModel.countDocuments({ paymentStatus: 'Paid' }).exec(),
            this.orderModel.countDocuments({ paymentStatus: 'Pending Verification' }).exec(),
            this.productModel.countDocuments().exec(),
            this.categoryModel.countDocuments().exec(),
        ]);
        const revenueAggregate = await this.orderModel
            .aggregate([
            { $match: { paymentStatus: 'Paid' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalAmount' },
                },
            },
        ])
            .exec();
        const totalRevenue = revenueAggregate.length > 0 ? revenueAggregate[0].totalRevenue : 0;
        const pendingVerificationOrders = await this.orderModel
            .find({ paymentStatus: 'Pending Verification' })
            .sort({ createdAt: -1 })
            .limit(5)
            .exec();
        return {
            totalOrders,
            paidOrders,
            pendingVerifications,
            totalProducts,
            totalCategories,
            totalRevenue,
            pendingVerificationOrders,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map