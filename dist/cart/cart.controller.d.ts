import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartQuantityDto } from './dto/update-cart-quantity.dto';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    getCart(cartId: string): Promise<import("./schemas/cart.schema").Cart>;
    addToCart(cartId: string, addToCartDto: AddToCartDto): Promise<import("./schemas/cart.schema").Cart>;
    updateQuantity(cartId: string, updateCartQuantityDto: UpdateCartQuantityDto): Promise<import("./schemas/cart.schema").Cart>;
    removeItem(cartId: string, productId: string): Promise<import("./schemas/cart.schema").Cart>;
    clearCart(cartId: string): Promise<import("./schemas/cart.schema").Cart>;
}
