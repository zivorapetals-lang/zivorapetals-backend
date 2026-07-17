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
exports.UpdateCartQuantityDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class UpdateCartQuantityDto {
    productId;
    quantity;
}
exports.UpdateCartQuantityDto = UpdateCartQuantityDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '60d5ec49f83d2c3f58e4b858', description: 'Product ID' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Product ID is required' }),
    (0, class_validator_1.IsMongoId)({ message: 'Invalid Product ID format' }),
    __metadata("design:type", String)
], UpdateCartQuantityDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 3, description: 'New quantity set for this product' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Quantity is required' }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1, { message: 'Quantity must be at least 1' }),
    __metadata("design:type", Number)
], UpdateCartQuantityDto.prototype, "quantity", void 0);
//# sourceMappingURL=update-cart-quantity.dto.js.map