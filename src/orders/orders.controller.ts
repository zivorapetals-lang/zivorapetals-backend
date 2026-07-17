import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { GetOrdersQueryDto } from './dto/get-orders-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetCartId } from '../cart/decorators/get-cart-id.decorator';
import { GetAdmin } from '../auth/decorators/get-admin.decorator';
import { Admin } from '../auth/schemas/admin.schema';
import { CustomerJwtAuthGuard, OptionalCustomerJwtAuthGuard } from '../auth/guards/customer-jwt-auth.guard';
import { GetCustomer } from '../auth/decorators/get-customer.decorator';
import { Customer } from '../auth/schemas/customer.schema';

@ApiTags('Orders')
@Controller('api')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // --- Customer / Public APIs ---

  @ApiHeader({
    name: 'x-guest-cart-id',
    required: true,
    description: 'Unique identifier for the guest customer cart',
  })
  @ApiOperation({ summary: 'Submit shipping details and place an order (Checkout)' })
  @ApiResponse({ status: 201, description: 'Order placed, returns order info & details' })
  @ApiResponse({ status: 400, description: 'Cart is empty, or product is out of stock' })
  @ApiBearerAuth()
  @UseGuards(OptionalCustomerJwtAuthGuard)
  @Post('orders/checkout')
  async checkout(
    @GetCartId() cartId: string,
    @Body() checkoutDto: CheckoutDto,
    @GetCustomer() customer?: Customer,
  ) {
    return this.ordersService.checkout(cartId, checkoutDto, customer?._id?.toString());
  }

  @ApiBearerAuth()
  @UseGuards(CustomerJwtAuthGuard)
  @ApiOperation({ summary: 'Get logged-in customer orders' })
  @ApiResponse({ status: 200, description: 'Orders retrieved' })
  @Get('customer/orders')
  async getCustomerOrders(
    @GetCustomer() customer: Customer,
    @Query() query: GetOrdersQueryDto,
  ) {
    return this.ordersService.findCustomerOrders(customer._id.toString(), query);
  }

  @ApiBearerAuth()
  @UseGuards(CustomerJwtAuthGuard)
  @ApiOperation({ summary: 'Get details of a single customer order' })
  @ApiResponse({ status: 200, description: 'Order details' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @Get('customer/orders/:id')
  async getCustomerOrderById(
    @Param('id') id: string,
    @GetCustomer() customer: Customer,
  ) {
    return this.ordersService.findCustomerOrderById(id, customer._id.toString());
  }

  // --- Admin / Protected APIs ---

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all customer orders with search/filter (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  @Get('admin/orders')
  async getAllOrders(@Query() query: GetOrdersQueryDto) {
    return this.ordersService.findAll(query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get details of a single order (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Order details retrieved' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @Get('admin/orders/:id')
  async getOrderById(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Verify manual UPI payment screenshot (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Payment verification processed' })
  @ApiResponse({ status: 400, description: 'Order already paid' })
  @ApiResponse({ status: 404, description: 'Order or payment not found' })
  @Post('admin/orders/:id/verify-payment')
  async verifyPayment(
    @Param('id') id: string,
    @GetAdmin() admin: Admin,
    @Body() verifyPaymentDto: VerifyPaymentDto,
  ) {
    return this.ordersService.verifyOrderPayment(id, admin._id.toString(), verifyPaymentDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update order status (Processing, Shipped, Packed, etc.) (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Order status updated' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @Patch('admin/orders/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(id, updateOrderStatusDto);
  }
}
