"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCartId = void 0;
const common_1 = require("@nestjs/common");
exports.GetCartId = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const cartId = request.headers['x-guest-cart-id'];
    if (!cartId) {
        throw new common_1.BadRequestException('Header "x-guest-cart-id" is required for guest cart operations');
    }
    return cartId;
});
//# sourceMappingURL=get-cart-id.decorator.js.map