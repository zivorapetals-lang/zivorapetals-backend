import { Model } from 'mongoose';
import { Cart } from './schemas/cart.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartQuantityDto } from './dto/update-cart-quantity.dto';
import { ProductsService } from '../products/products.service';
export declare class CartService {
    private readonly cartModel;
    private readonly productsService;
    constructor(cartModel: Model<Cart>, productsService: ProductsService);
    getCart(guestCartId: string): Promise<Cart>;
    addToCart(guestCartId: string, addToCartDto: AddToCartDto): Promise<Cart>;
    updateQuantity(guestCartId: string, updateCartQuantityDto: UpdateCartQuantityDto): Promise<Cart>;
    removeItem(guestCartId: string, productId: string): Promise<Cart>;
    clearCart(guestCartId: string): Promise<Cart>;
}
