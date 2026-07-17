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
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("./schemas/order.schema");
const product_schema_1 = require("../products/schemas/product.schema");
const cart_service_1 = require("../cart/cart.service");
const payments_service_1 = require("../payments/payments.service");
const mail_service_1 = require("../mail/mail.service");
let OrdersService = OrdersService_1 = class OrdersService {
    orderModel;
    productModel;
    cartService;
    paymentsService;
    mailService;
    logger = new common_1.Logger(OrdersService_1.name);
    constructor(orderModel, productModel, cartService, paymentsService, mailService) {
        this.orderModel = orderModel;
        this.productModel = productModel;
        this.cartService = cartService;
        this.paymentsService = paymentsService;
        this.mailService = mailService;
    }
    async checkout(guestCartId, checkoutDto, customerId) {
        const { customerDetails, shippingAddress, notes, paymentScreenshot } = checkoutDto;
        const cart = await this.cartService.getCart(guestCartId);
        if (!cart || cart.items.length === 0) {
            throw new common_1.BadRequestException('Cannot checkout with an empty cart');
        }
        const orderItems = [];
        let totalAmount = 0;
        for (const item of cart.items) {
            const product = item.productId;
            if (!product || !product.isActive) {
                throw new common_1.BadRequestException(`Product ${product ? `'${product.name}'` : 'in cart'} is no longer active or available`);
            }
            if (product.stock < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for '${product.name}'. Available: ${product.stock}, Requested: ${item.quantity}`);
            }
            const activePrice = product.discountPrice !== undefined && product.discountPrice < product.price
                ? product.discountPrice
                : product.price;
            orderItems.push({
                productId: product._id,
                name: product.name,
                sku: product.sku,
                price: activePrice,
                quantity: item.quantity,
                thumbnail: product.thumbnail,
            });
            totalAmount += activePrice * item.quantity;
        }
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        const orderNumber = `ZIV-${dateStr}-${randomDigits}`;
        const newOrder = new this.orderModel({
            orderNumber,
            guestCartId,
            customerId: customerId ? new mongoose_2.Types.ObjectId(customerId) : undefined,
            customerDetails,
            shippingAddress,
            notes,
            items: orderItems,
            totalAmount,
            paymentScreenshot,
            paymentStatus: 'Pending Verification',
            orderStatus: 'Pending',
        });
        const savedOrder = await newOrder.save();
        for (const item of cart.items) {
            await this.productModel.findByIdAndUpdate(item.productId, {
                $inc: { stock: -item.quantity },
            });
        }
        try {
            await this.paymentsService.processOrderPayment(savedOrder._id.toString(), totalAmount, { paymentScreenshot }, 'Manual UPI');
        }
        catch (paymentError) {
            for (const item of cart.items) {
                await this.productModel.findByIdAndUpdate(item.productId, {
                    $inc: { stock: item.quantity },
                });
            }
            await this.orderModel.findByIdAndDelete(savedOrder._id).exec();
            throw new common_1.BadRequestException(`Failed to register payment details: ${paymentError.message}`);
        }
        await this.cartService.clearCart(guestCartId);
        await this.handleOrderEmail(savedOrder, 'OrderConfirmation');
        await savedOrder.save();
        return savedOrder;
    }
    async findAll(queryDto) {
        const { page = 1, limit = 10, search, orderStatus, paymentStatus, startDate, endDate } = queryDto;
        const filterQuery = {};
        if (orderStatus) {
            filterQuery.orderStatus = orderStatus;
        }
        if (paymentStatus) {
            filterQuery.paymentStatus = paymentStatus;
        }
        if (startDate || endDate) {
            const dateRange = {};
            if (startDate) {
                const start = new Date(startDate);
                start.setUTCHours(0, 0, 0, 0);
                dateRange.$gte = start;
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setUTCHours(23, 59, 59, 999);
                dateRange.$lte = end;
            }
            filterQuery.createdAt = dateRange;
        }
        if (search) {
            filterQuery.$or = [
                { 'customerDetails.name': { $regex: search, $options: 'i' } },
                { 'customerDetails.mobile': { $regex: search, $options: 'i' } },
                { orderNumber: { $regex: search, $options: 'i' } },
            ];
        }
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.orderModel
                .find(filterQuery)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.orderModel.countDocuments(filterQuery).exec(),
        ]);
        return {
            success: true,
            data: orders,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findById(id) {
        const order = await this.orderModel.findById(id).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order not found`);
        }
        return order;
    }
    async verifyOrderPayment(orderId, adminId, verifyPaymentDto) {
        const order = await this.orderModel.findById(orderId).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order not found`);
        }
        const previousPaymentStatus = order.paymentStatus;
        const targetStatus = verifyPaymentDto.status;
        if (previousPaymentStatus === targetStatus) {
            return order;
        }
        await this.paymentsService.verifyPayment(orderId, adminId, targetStatus);
        if (!order.sentEmails) {
            order.sentEmails = [];
        }
        if (targetStatus === 'Paid') {
            if (previousPaymentStatus === 'Rejected' || order.orderStatus === 'Cancelled') {
                order.orderStatus = 'Confirmed';
                order.cancellationReason = undefined;
                for (const item of order.items) {
                    await this.productModel.findByIdAndUpdate(item.productId, {
                        $inc: { stock: -item.quantity },
                    });
                }
            }
            else {
                order.orderStatus = 'Confirmed';
            }
            order.paymentStatus = 'Paid';
            order.sentEmails = order.sentEmails.filter((e) => !['PaymentFailed', 'PaymentFailedCorrection', 'Cancelled'].includes(e));
            if (previousPaymentStatus === 'Rejected') {
                await this.handleOrderEmail(order, 'PaymentSuccessCorrection');
            }
            else {
                await this.handleOrderEmail(order, 'PaymentSuccess');
            }
            if (!order.sentEmails.includes('Confirmed')) {
                order.sentEmails.push('Confirmed');
            }
        }
        else {
            if (order.orderStatus !== 'Cancelled') {
                order.orderStatus = 'Cancelled';
                order.cancellationReason = 'Payment verification failed/rejected by admin.';
                for (const item of order.items) {
                    await this.productModel.findByIdAndUpdate(item.productId, {
                        $inc: { stock: item.quantity },
                    });
                }
            }
            order.paymentStatus = 'Rejected';
            order.sentEmails = order.sentEmails.filter((e) => !['PaymentSuccess', 'PaymentSuccessCorrection', 'Confirmed'].includes(e));
            if (previousPaymentStatus === 'Paid') {
                await this.handleOrderEmail(order, 'PaymentFailedCorrection');
            }
            else {
                await this.handleOrderEmail(order, 'PaymentFailed');
            }
            if (!order.sentEmails.includes('Cancelled')) {
                order.sentEmails.push('Cancelled');
            }
        }
        return order.save();
    }
    async updateOrderStatus(orderId, updateOrderStatusDto) {
        const order = await this.orderModel.findById(orderId).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order not found`);
        }
        const newStatus = updateOrderStatusDto.orderStatus;
        const oldStatus = order.orderStatus;
        if (newStatus === oldStatus) {
            return order;
        }
        if (newStatus === 'Cancelled' && oldStatus !== 'Cancelled') {
            if (order.paymentStatus !== 'Rejected') {
                for (const item of order.items) {
                    await this.productModel.findByIdAndUpdate(item.productId, {
                        $inc: { stock: item.quantity },
                    });
                }
            }
        }
        if (oldStatus === 'Cancelled' && newStatus !== 'Cancelled') {
            for (const item of order.items) {
                const product = await this.productModel.findById(item.productId).exec();
                if (product && product.stock < item.quantity) {
                    throw new common_1.BadRequestException(`Cannot reactivate order. Product '${item.name}' has insufficient stock.`);
                }
            }
            for (const item of order.items) {
                await this.productModel.findByIdAndUpdate(item.productId, {
                    $inc: { stock: -item.quantity },
                });
            }
        }
        order.orderStatus = newStatus;
        if (newStatus === 'Cancelled') {
            order.cancellationReason = updateOrderStatusDto.cancellationReason || 'Cancelled by admin';
        }
        if (newStatus === 'Delivered' && order.paymentStatus !== 'Paid') {
            order.paymentStatus = 'Paid';
            try {
                await this.paymentsService.verifyPayment(orderId, '6a573a833a1d255ef585e8ad', 'Paid');
            }
            catch (err) {
                this.logger.warn(`Could not update payment status to Paid on delivery: ${err.message}`);
            }
        }
        const savedOrder = await order.save();
        return savedOrder;
    }
    async handleOrderEmail(order, emailType) {
        if (!order.sentEmails) {
            order.sentEmails = [];
        }
        if (order.sentEmails.includes(emailType)) {
            this.logger.log(`Email for type '${emailType}' already sent for order ${order.orderNumber}. Skipping to avoid duplicates.`);
            return;
        }
        try {
            let sent = false;
            if (emailType === 'OrderConfirmation') {
                sent = await this.mailService.sendOrderConfirmationEmail(order);
            }
            else if (emailType === 'PaymentSuccess') {
                sent = await this.mailService.sendPaymentStatusEmail(order, 'Success');
            }
            else if (emailType === 'PaymentFailed') {
                sent = await this.mailService.sendPaymentStatusEmail(order, 'Failed');
            }
            else if (emailType === 'PaymentSuccessCorrection') {
                sent = await this.mailService.sendPaymentStatusEmail(order, 'SuccessCorrection');
            }
            else if (emailType === 'PaymentFailedCorrection') {
                sent = await this.mailService.sendPaymentStatusEmail(order, 'FailedCorrection');
            }
            else if (['Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(emailType)) {
                sent = await this.mailService.sendOrderStatusEmail(order, emailType);
            }
            if (sent) {
                order.sentEmails.push(emailType);
            }
        }
        catch (error) {
            this.logger.error(`Failed to send ${emailType} email for order ${order.orderNumber}: ${error.message}`);
        }
    }
    async findCustomerOrders(customerId, queryDto) {
        const { page = 1, limit = 10, search, orderStatus, paymentStatus } = queryDto;
        const filterQuery = { customerId: new mongoose_2.Types.ObjectId(customerId) };
        if (orderStatus) {
            filterQuery.orderStatus = orderStatus;
        }
        if (paymentStatus) {
            filterQuery.paymentStatus = paymentStatus;
        }
        if (search) {
            filterQuery.orderNumber = { $regex: search, $options: 'i' };
        }
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.orderModel
                .find(filterQuery)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.orderModel.countDocuments(filterQuery).exec(),
        ]);
        return {
            success: true,
            data: orders,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findCustomerOrderById(orderId, customerId) {
        const order = await this.orderModel.findOne({
            _id: new mongoose_2.Types.ObjectId(orderId),
            customerId: new mongoose_2.Types.ObjectId(customerId),
        }).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order not found`);
        }
        return order;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        cart_service_1.CartService,
        payments_service_1.PaymentsService,
        mail_service_1.MailService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map