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
exports.CartController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const cart_service_1 = require("./cart.service");
const add_to_cart_dto_1 = require("./dto/add-to-cart.dto");
const update_cart_quantity_dto_1 = require("./dto/update-cart-quantity.dto");
const get_cart_id_decorator_1 = require("./decorators/get-cart-id.decorator");
let CartController = class CartController {
    cartService;
    constructor(cartService) {
        this.cartService = cartService;
    }
    async getCart(cartId) {
        return this.cartService.getCart(cartId);
    }
    async addToCart(cartId, addToCartDto) {
        return this.cartService.addToCart(cartId, addToCartDto);
    }
    async updateQuantity(cartId, updateCartQuantityDto) {
        return this.cartService.updateQuantity(cartId, updateCartQuantityDto);
    }
    async removeItem(cartId, productId) {
        return this.cartService.removeItem(cartId, productId);
    }
    async clearCart(cartId) {
        return this.cartService.clearCart(cartId);
    }
};
exports.CartController = CartController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get current guest cart items' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cart retrieved successfully' }),
    (0, common_1.Get)(),
    __param(0, (0, get_cart_id_decorator_1.GetCartId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "getCart", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Add an item to the guest cart' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Product added/incremented in cart' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Insufficient stock or invalid input' }),
    (0, common_1.Post)('add'),
    __param(0, (0, get_cart_id_decorator_1.GetCartId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, add_to_cart_dto_1.AddToCartDto]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "addToCart", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update item quantity in cart' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cart item quantity updated' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Insufficient stock or invalid input' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Product not in cart' }),
    (0, common_1.Put)('quantity'),
    __param(0, (0, get_cart_id_decorator_1.GetCartId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_cart_quantity_dto_1.UpdateCartQuantityDto]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "updateQuantity", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Remove an item from the cart' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Product removed from cart' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Product not in cart' }),
    (0, common_1.Delete)('item/:productId'),
    __param(0, (0, get_cart_id_decorator_1.GetCartId)()),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "removeItem", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Clear all items from the cart' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cart cleared successfully' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('clear'),
    __param(0, (0, get_cart_id_decorator_1.GetCartId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "clearCart", null);
exports.CartController = CartController = __decorate([
    (0, swagger_1.ApiTags)('Cart'),
    (0, swagger_1.ApiHeader)({
        name: 'x-guest-cart-id',
        required: true,
        description: 'Unique identifier for the guest customer cart (e.g., UUID)',
    }),
    (0, common_1.Controller)('api/cart'),
    __metadata("design:paramtypes", [cart_service_1.CartService])
], CartController);
//# sourceMappingURL=cart.controller.js.map