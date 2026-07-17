import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartQuantityDto } from './dto/update-cart-quantity.dto';
import { GetCartId } from './decorators/get-cart-id.decorator';

@ApiTags('Cart')
@ApiHeader({
  name: 'x-guest-cart-id',
  required: true,
  description: 'Unique identifier for the guest customer cart (e.g., UUID)',
})
@Controller('api/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @ApiOperation({ summary: 'Get current guest cart items' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully' })
  @Get()
  async getCart(@GetCartId() cartId: string) {
    return this.cartService.getCart(cartId);
  }

  @ApiOperation({ summary: 'Add an item to the guest cart' })
  @ApiResponse({ status: 201, description: 'Product added/incremented in cart' })
  @ApiResponse({ status: 400, description: 'Insufficient stock or invalid input' })
  @Post('add')
  async addToCart(
    @GetCartId() cartId: string,
    @Body() addToCartDto: AddToCartDto,
  ) {
    return this.cartService.addToCart(cartId, addToCartDto);
  }

  @ApiOperation({ summary: 'Update item quantity in cart' })
  @ApiResponse({ status: 200, description: 'Cart item quantity updated' })
  @ApiResponse({ status: 400, description: 'Insufficient stock or invalid input' })
  @ApiResponse({ status: 404, description: 'Product not in cart' })
  @Put('quantity')
  async updateQuantity(
    @GetCartId() cartId: string,
    @Body() updateCartQuantityDto: UpdateCartQuantityDto,
  ) {
    return this.cartService.updateQuantity(cartId, updateCartQuantityDto);
  }

  @ApiOperation({ summary: 'Remove an item from the cart' })
  @ApiResponse({ status: 200, description: 'Product removed from cart' })
  @ApiResponse({ status: 404, description: 'Product not in cart' })
  @Delete('item/:productId')
  async removeItem(
    @GetCartId() cartId: string,
    @Param('productId') productId: string,
  ) {
    return this.cartService.removeItem(cartId, productId);
  }

  @ApiOperation({ summary: 'Clear all items from the cart' })
  @ApiResponse({ status: 200, description: 'Cart cleared successfully' })
  @HttpCode(HttpStatus.OK)
  @Post('clear')
  async clearCart(@GetCartId() cartId: string) {
    return this.cartService.clearCart(cartId);
  }
}
