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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const payment_schema_1 = require("./schemas/payment.schema");
const manual_upi_processor_1 = require("./processors/manual-upi.processor");
let PaymentsService = class PaymentsService {
    paymentModel;
    manualUpiProcessor;
    constructor(paymentModel, manualUpiProcessor) {
        this.paymentModel = paymentModel;
        this.manualUpiProcessor = manualUpiProcessor;
    }
    async processOrderPayment(orderId, totalAmount, details, method = 'Manual UPI') {
        let result;
        if (method === 'Manual UPI') {
            result = await this.manualUpiProcessor.processPayment(orderId, totalAmount, details);
        }
        else {
            throw new Error(`Payment method ${method} is not yet integrated`);
        }
        const newPayment = new this.paymentModel({
            orderId: new mongoose_2.Types.ObjectId(orderId),
            paymentMethod: method,
            paymentScreenshot: result.paymentScreenshot || '',
            status: result.status,
            uploadedAt: new Date(),
        });
        return newPayment.save();
    }
    async getPaymentByOrderId(orderId) {
        const payment = await this.paymentModel
            .findOne({ orderId: new mongoose_2.Types.ObjectId(orderId) })
            .exec();
        if (!payment) {
            throw new common_1.NotFoundException(`Payment not found for Order ID ${orderId}`);
        }
        return payment;
    }
    async verifyPayment(orderId, adminId, status) {
        const payment = await this.paymentModel
            .findOne({ orderId: new mongoose_2.Types.ObjectId(orderId) })
            .exec();
        if (!payment) {
            throw new common_1.NotFoundException(`Payment not found for Order ID ${orderId}`);
        }
        payment.status = status;
        payment.verifiedAt = new Date();
        payment.verifiedBy = new mongoose_2.Types.ObjectId(adminId);
        return payment.save();
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(payment_schema_1.Payment.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        manual_upi_processor_1.ManualUpiProcessor])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map