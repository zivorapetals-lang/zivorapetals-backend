import { createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';

export const GetCartId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const cartId = request.headers['x-guest-cart-id'];
    if (!cartId) {
      throw new BadRequestException('Header "x-guest-cart-id" is required for guest cart operations');
    }
    return cartId;
  },
);
