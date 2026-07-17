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
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const cart_schema_1 = require("./schemas/cart.schema");
const products_service_1 = require("../products/products.service");
let CartService = class CartService {
    cartModel;
    productsService;
    constructor(cartModel, productsService) {
        this.cartModel = cartModel;
        this.productsService = productsService;
    }
    async getCart(guestCartId) {
        let cart = await this.cartModel
            .findOne({ guestCartId })
            .populate({
            path: 'items.productId',
            select: 'name slug price discountPrice stock thumbnail sku isActive',
        })
            .exec();
        if (!cart) {
            cart = new this.cartModel({ guestCartId, items: [] });
            await cart.save();
            return cart;
        }
        const initialLength = cart.items.length;
        cart.items = cart.items.filter((item) => item.productId !== null);
        if (cart.items.length !== initialLength) {
            await cart.save();
            cart = await this.cartModel
                .findOne({ guestCartId })
                .populate({
                path: 'items.productId',
                select: 'name slug price discountPrice stock thumbnail sku isActive',
            })
                .exec();
        }
        return cart;
    }
    async addToCart(guestCartId, addToCartDto) {
        const { productId, quantity } = addToCartDto;
        const cart = await this.getCart(guestCartId);
        const existingItemIndex = cart.items.findIndex((item) => item.productId && item.productId._id.toString() === productId);
        let newQuantity = quantity;
        if (existingItemIndex > -1) {
            newQuantity += cart.items[existingItemIndex].quantity;
        }
        await this.productsService.validateStock(productId, newQuantity);
        if (existingItemIndex > -1) {
            cart.items[existingItemIndex].quantity = newQuantity;
        }
        else {
            cart.items.push({
                productId: productId,
                quantity,
            });
        }
        cart.updatedAt = new Date();
        await cart.save();
        return this.getCart(guestCartId);
    }
    async updateQuantity(guestCartId, updateCartQuantityDto) {
        const { productId, quantity } = updateCartQuantityDto;
        await this.productsService.validateStock(productId, quantity);
        const cart = await this.getCart(guestCartId);
        const itemIndex = cart.items.findIndex((item) => item.productId && item.productId._id.toString() === productId);
        if (itemIndex === -1) {
            throw new common_1.NotFoundException(`Product not found in cart`);
        }
        cart.items[itemIndex].quantity = quantity;
        cart.updatedAt = new Date();
        await cart.save();
        return this.getCart(guestCartId);
    }
    async removeItem(guestCartId, productId) {
        const cart = await this.getCart(guestCartId);
        const itemIndex = cart.items.findIndex((item) => item.productId && item.productId._id.toString() === productId);
        if (itemIndex === -1) {
            throw new common_1.NotFoundException(`Product not found in cart`);
        }
        cart.items.splice(itemIndex, 1);
        cart.updatedAt = new Date();
        await cart.save();
        return this.getCart(guestCartId);
    }
    async clearCart(guestCartId) {
        const cart = await this.getCart(guestCartId);
        cart.items = [];
        cart.updatedAt = new Date();
        await cart.save();
        return cart;
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(cart_schema_1.Cart.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        products_service_1.ProductsService])
], CartService);
//# sourceMappingURL=cart.service.js.map