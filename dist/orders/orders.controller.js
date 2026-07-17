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
exports.OrdersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const orders_service_1 = require("./orders.service");
const checkout_dto_1 = require("./dto/checkout.dto");
const get_orders_query_dto_1 = require("./dto/get-orders-query.dto");
const update_order_status_dto_1 = require("./dto/update-order-status.dto");
const verify_payment_dto_1 = require("./dto/verify-payment.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const get_cart_id_decorator_1 = require("../cart/decorators/get-cart-id.decorator");
const get_admin_decorator_1 = require("../auth/decorators/get-admin.decorator");
const admin_schema_1 = require("../auth/schemas/admin.schema");
const customer_jwt_auth_guard_1 = require("../auth/guards/customer-jwt-auth.guard");
const get_customer_decorator_1 = require("../auth/decorators/get-customer.decorator");
const customer_schema_1 = require("../auth/schemas/customer.schema");
let OrdersController = class OrdersController {
    ordersService;
    constructor(ordersService) {
        this.ordersService = ordersService;
    }
    async checkout(cartId, checkoutDto, customer) {
        return this.ordersService.checkout(cartId, checkoutDto, customer?._id?.toString());
    }
    async getCustomerOrders(customer, query) {
        return this.ordersService.findCustomerOrders(customer._id.toString(), query);
    }
    async getCustomerOrderById(id, customer) {
        return this.ordersService.findCustomerOrderById(id, customer._id.toString());
    }
    async getAllOrders(query) {
        return this.ordersService.findAll(query);
    }
    async getOrderById(id) {
        return this.ordersService.findById(id);
    }
    async verifyPayment(id, admin, verifyPaymentDto) {
        return this.ordersService.verifyOrderPayment(id, admin._id.toString(), verifyPaymentDto);
    }
    async updateStatus(id, updateOrderStatusDto) {
        return this.ordersService.updateOrderStatus(id, updateOrderStatusDto);
    }
};
exports.OrdersController = OrdersController;
__decorate([
    (0, swagger_1.ApiHeader)({
        name: 'x-guest-cart-id',
        required: true,
        description: 'Unique identifier for the guest customer cart',
    }),
    (0, swagger_1.ApiOperation)({ summary: 'Submit shipping details and place an order (Checkout)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Order placed, returns order info & details' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cart is empty, or product is out of stock' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(customer_jwt_auth_guard_1.OptionalCustomerJwtAuthGuard),
    (0, common_1.Post)('orders/checkout'),
    __param(0, (0, get_cart_id_decorator_1.GetCartId)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_customer_decorator_1.GetCustomer)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, checkout_dto_1.CheckoutDto,
        customer_schema_1.Customer]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "checkout", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(customer_jwt_auth_guard_1.CustomerJwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get logged-in customer orders' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Orders retrieved' }),
    (0, common_1.Get)('customer/orders'),
    __param(0, (0, get_customer_decorator_1.GetCustomer)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [customer_schema_1.Customer,
        get_orders_query_dto_1.GetOrdersQueryDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getCustomerOrders", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(customer_jwt_auth_guard_1.CustomerJwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get details of a single customer order' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Order details' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Order not found' }),
    (0, common_1.Get)('customer/orders/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_customer_decorator_1.GetCustomer)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customer_schema_1.Customer]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getCustomerOrderById", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get all customer orders with search/filter (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Orders retrieved successfully' }),
    (0, common_1.Get)('admin/orders'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_orders_query_dto_1.GetOrdersQueryDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getAllOrders", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get details of a single order (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Order details retrieved' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Order not found' }),
    (0, common_1.Get)('admin/orders/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getOrderById", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Verify manual UPI payment screenshot (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment verification processed' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Order already paid' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Order or payment not found' }),
    (0, common_1.Post)('admin/orders/:id/verify-payment'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_admin_decorator_1.GetAdmin)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_schema_1.Admin,
        verify_payment_dto_1.VerifyPaymentDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "verifyPayment", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Update order status (Processing, Shipped, Packed, etc.) (Admin Only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Order status updated' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Order not found' }),
    (0, common_1.Patch)('admin/orders/:id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_order_status_dto_1.UpdateOrderStatusDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "updateStatus", null);
exports.OrdersController = OrdersController = __decorate([
    (0, swagger_1.ApiTags)('Orders'),
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map