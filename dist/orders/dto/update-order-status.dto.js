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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateOrderStatusDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class UpdateOrderStatusDto {
    orderStatus;
    cancellationReason;
}
exports.UpdateOrderStatusDto = UpdateOrderStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: [
            'Pending',
            'Payment Verification',
            'Confirmed',
            'Processing',
            'Packed',
            'Shipped',
            'Delivered',
            'Cancelled',
        ],
        example: 'Processing',
        description: 'New status for the order',
    }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Order status is required' }),
    (0, class_validator_1.IsIn)([
        'Pending',
        'Payment Verification',
        'Confirmed',
        'Processing',
        'Packed',
        'Shipped',
        'Delivered',
        'Cancelled',
    ], { message: 'Invalid order status value' }),
    __metadata("design:type", String)
], UpdateOrderStatusDto.prototype, "orderStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'Customer requested cancellation',
        description: 'Reason for cancellation (optional)',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateOrderStatusDto.prototype, "cancellationReason", void 0);
//# sourceMappingURL=update-order-status.dto.js.map