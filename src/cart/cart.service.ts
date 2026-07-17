import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart } from './schemas/cart.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartQuantityDto } from './dto/update-cart-quantity.dto';
import { ProductsService } from '../products/products.service';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private readonly cartModel: Model<Cart>,
    private readonly productsService: ProductsService,
  ) {}

  /**
   * Retrieves a guest cart by ID and populates product details.
   * Cleans up any products that might have been deleted from the database in the meantime.
   */
  async getCart(guestCartId: string): Promise<Cart> {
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

    // Filter out items where the product was deleted from DB
    const initialLength = cart.items.length;
    cart.items = cart.items.filter((item) => item.productId !== null);

    if (cart.items.length !== initialLength) {
      // Save cleaned up cart
      await cart.save();
      // Re-populate to get clean document structure
      cart = await this.cartModel
        .findOne({ guestCartId })
        .populate({
          path: 'items.productId',
          select: 'name slug price discountPrice stock thumbnail sku isActive',
        })
        .exec();
    }

    return cart as Cart;
  }

  /**
   * Add a product to the guest cart.
   * Validates stock before adding. Increments quantity if already exists.
   */
  async addToCart(guestCartId: string, addToCartDto: AddToCartDto): Promise<Cart> {
    const { productId, quantity } = addToCartDto;
    
    // Retrieve cart
    const cart = await this.getCart(guestCartId);

    // Find if product already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId && (item.productId as any)._id.toString() === productId,
    );

    let newQuantity = quantity;
    if (existingItemIndex > -1) {
      newQuantity += cart.items[existingItemIndex].quantity;
    }

    // Validate stock for total target quantity
    await this.productsService.validateStock(productId, newQuantity);

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item
      cart.items.push({
        productId: productId as any,
        quantity,
      });
    }

    cart.updatedAt = new Date();
    await cart.save();
    return this.getCart(guestCartId);
  }

  /**
   * Update the quantity of a product in the cart.
   * Validates stock for the target quantity.
   */
  async updateQuantity(
    guestCartId: string,
    updateCartQuantityDto: UpdateCartQuantityDto,
  ): Promise<Cart> {
    const { productId, quantity } = updateCartQuantityDto;

    // Validate stock
    await this.productsService.validateStock(productId, quantity);

    const cart = await this.getCart(guestCartId);

    const itemIndex = cart.items.findIndex(
      (item) => item.productId && (item.productId as any)._id.toString() === productId,
    );

    if (itemIndex === -1) {
      throw new NotFoundException(`Product not found in cart`);
    }

    cart.items[itemIndex].quantity = quantity;
    cart.updatedAt = new Date();
    await cart.save();

    return this.getCart(guestCartId);
  }

  /**
   * Removes a product from the guest cart.
   */
  async removeItem(guestCartId: string, productId: string): Promise<Cart> {
    const cart = await this.getCart(guestCartId);

    const itemIndex = cart.items.findIndex(
      (item) => item.productId && (item.productId as any)._id.toString() === productId,
    );

    if (itemIndex === -1) {
      throw new NotFoundException(`Product not found in cart`);
    }

    cart.items.splice(itemIndex, 1);
    cart.updatedAt = new Date();
    await cart.save();

    return this.getCart(guestCartId);
  }

  /**
   * Clears all items in the guest cart.
   */
  async clearCart(guestCartId: string): Promise<Cart> {
    const cart = await this.getCart(guestCartId);
    cart.items = [];
    cart.updatedAt = new Date();
    await cart.save();
    return cart;
  }
}
