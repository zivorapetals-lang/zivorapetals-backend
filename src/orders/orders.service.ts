import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderStatus, PaymentStatus } from './schemas/order.schema';
import { Product } from '../products/schemas/product.schema';
import { CheckoutDto } from './dto/checkout.dto';
import { GetOrdersQueryDto } from './dto/get-orders-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { CartService } from '../cart/cart.service';
import { PaymentsService } from '../payments/payments.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    private readonly cartService: CartService,
    private readonly paymentsService: PaymentsService,
    private readonly mailService: MailService,
  ) {}

  /**
   * Places an order from a guest cart.
   * Copies items, reduces stock, clears cart, and initializes manual payment.
   */
  async checkout(guestCartId: string, checkoutDto: CheckoutDto, customerId?: string): Promise<Order> {
    const { customerDetails, shippingAddress, notes, paymentScreenshot } = checkoutDto;

    // 1. Fetch guest cart
    const cart = await this.cartService.getCart(guestCartId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cannot checkout with an empty cart');
    }

    // 2. Validate stock for all items first
    const orderItems: any[] = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = item.productId as any; // Populated
      
      if (!product || !product.isActive) {
        throw new BadRequestException(
          `Product ${product ? `'${product.name}'` : 'in cart'} is no longer active or available`,
        );
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for '${product.name}'. Available: ${product.stock}, Requested: ${item.quantity}`,
        );
      }

      const activePrice = product.discountPrice !== undefined && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

      orderItems.push({
        productId: product._id,
        name: product.name,
        sku: product.sku,
        price: activePrice,
        quantity: item.quantity,
        thumbnail: product.thumbnail,
      });

      totalAmount += activePrice * item.quantity;
    }

    // 3. Generate Order Number: ZIV-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ZIV-${dateStr}-${randomDigits}`;

    // 4. Create Order
    const newOrder = new this.orderModel({
      orderNumber,
      guestCartId,
      customerId: customerId ? new Types.ObjectId(customerId) : undefined,
      customerDetails,
      shippingAddress,
      notes,
      items: orderItems,
      totalAmount,
      paymentScreenshot,
      paymentStatus: 'Pending Verification',
      orderStatus: 'Pending',
    });

    const savedOrder = await newOrder.save();

    // 5. Deduct product stock
    for (const item of cart.items) {
      await this.productModel.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // 6. Initialize manual UPI payment record
    try {
      await this.paymentsService.processOrderPayment(
        savedOrder._id.toString(),
        totalAmount,
        { paymentScreenshot },
        'Manual UPI',
      );
    } catch (paymentError) {
      // Rollback stock deduction in case payment init fails
      for (const item of cart.items) {
        await this.productModel.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
      await this.orderModel.findByIdAndDelete(savedOrder._id).exec();
      throw new BadRequestException(`Failed to register payment details: ${paymentError.message}`);
    }

    // 7. Clear the guest cart
    await this.cartService.clearCart(guestCartId);

    // 8. Send "Order Confirmation" email
    await this.handleOrderEmail(savedOrder, 'OrderConfirmation');
    await savedOrder.save();

    return savedOrder;
  }

  // --- Admin APIs ---

  /**
   * View all orders with search (name, mobile) and filters (orderStatus, paymentStatus)
   */
  async findAll(queryDto: GetOrdersQueryDto) {
    const { page = 1, limit = 10, search, orderStatus, paymentStatus, startDate, endDate } = queryDto;
    const filterQuery: any = {};

    if (orderStatus) {
      filterQuery.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      filterQuery.paymentStatus = paymentStatus;
    }

    if (startDate || endDate) {
      const dateRange: any = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setUTCHours(0, 0, 0, 0);
        dateRange.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setUTCHours(23, 59, 59, 999);
        dateRange.$lte = end;
      }
      filterQuery.createdAt = dateRange;
    }

    if (search) {
      filterQuery.$or = [
        { 'customerDetails.name': { $regex: search, $options: 'i' } },
        { 'customerDetails.mobile': { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.orderModel
        .find(filterQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.orderModel.countDocuments(filterQuery).exec(),
    ]);

    return {
      success: true,
      data: orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Retrieve order details by ID
   */
  async findById(id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`Order not found`);
    }
    return order;
  }

  /**
   * Admin approves or rejects the manual UPI payment.
   * If approved: paymentStatus = Paid, orderStatus = Confirmed.
   * If rejected: paymentStatus = Rejected, orderStatus = Cancelled, restores product stock.
   */
  async verifyOrderPayment(
    orderId: string,
    adminId: string,
    verifyPaymentDto: VerifyPaymentDto,
  ): Promise<Order> {
    const order = await this.orderModel.findById(orderId).exec();
    if (!order) {
      throw new NotFoundException(`Order not found`);
    }

    const previousPaymentStatus = order.paymentStatus;
    const targetStatus = verifyPaymentDto.status;

    if (previousPaymentStatus === targetStatus) {
      return order; // No status transition needed
    }

    // 1. Update Payment record
    await this.paymentsService.verifyPayment(orderId, adminId, targetStatus);

    // Ensure sentEmails is initialized
    if (!order.sentEmails) {
      order.sentEmails = [];
    }

    // 2. Update Order status and adjust inventory stock
    if (targetStatus === 'Paid') {
      // If moving from Rejected back to Paid, reactivate order and deduct stock
      if (previousPaymentStatus === 'Rejected' || order.orderStatus === 'Cancelled') {
        order.orderStatus = 'Confirmed';
        order.cancellationReason = undefined;
        // Deduct stock again
        for (const item of order.items) {
          await this.productModel.findByIdAndUpdate(item.productId, {
            $inc: { stock: -item.quantity },
          });
        }
      } else {
        order.orderStatus = 'Confirmed';
      }
      order.paymentStatus = 'Paid';

      // Reset opposite email tracking flags so they can be sent again in future if status is changed back
      order.sentEmails = order.sentEmails.filter(
        (e) => !['PaymentFailed', 'PaymentFailedCorrection', 'Cancelled'].includes(e),
      );

      // Determine correct email to send
      if (previousPaymentStatus === 'Rejected') {
        await this.handleOrderEmail(order, 'PaymentSuccessCorrection');
      } else {
        await this.handleOrderEmail(order, 'PaymentSuccess');
      }

      if (!order.sentEmails.includes('Confirmed')) {
        order.sentEmails.push('Confirmed');
      }
    } else {
      // If moving from Paid or Pending to Rejected, cancel order and restore stock
      if (order.orderStatus !== 'Cancelled') {
        order.orderStatus = 'Cancelled';
        order.cancellationReason = 'Payment verification failed/rejected by admin.';
        // Restore stock
        for (const item of order.items) {
          await this.productModel.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity },
          });
        }
      }
      order.paymentStatus = 'Rejected';

      // Reset opposite email tracking flags so they can be sent again in future if status is changed back
      order.sentEmails = order.sentEmails.filter(
        (e) => !['PaymentSuccess', 'PaymentSuccessCorrection', 'Confirmed'].includes(e),
      );

      // Determine correct email to send
      if (previousPaymentStatus === 'Paid') {
        await this.handleOrderEmail(order, 'PaymentFailedCorrection');
      } else {
        await this.handleOrderEmail(order, 'PaymentFailed');
      }

      if (!order.sentEmails.includes('Cancelled')) {
        order.sentEmails.push('Cancelled');
      }
    }

    return order.save();
  }

  /**
   * Admin updates general order shipping status.
   * Restores stock if changed to 'Cancelled' (unless stock was already restored).
   */
  async updateOrderStatus(
    orderId: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const order = await this.orderModel.findById(orderId).exec();
    if (!order) {
      throw new NotFoundException(`Order not found`);
    }

    const newStatus = updateOrderStatusDto.orderStatus as OrderStatus;
    const oldStatus = order.orderStatus;

    if (newStatus === oldStatus) {
      return order;
    }

    // If order is cancelled now, and wasn't previously cancelled, restore stock
    if (newStatus === 'Cancelled' && oldStatus !== 'Cancelled') {
      // Check if stock wasn't already restored (e.g. through payment rejection)
      if (order.paymentStatus !== 'Rejected') {
        for (const item of order.items) {
          await this.productModel.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity },
          });
        }
      }
    }

    // If moving AWAY from Cancelled (e.g. admin error correction), deduct stock again
    if (oldStatus === 'Cancelled' && newStatus !== 'Cancelled') {
      // Validate there is enough stock before re-deducting
      for (const item of order.items) {
        const product = await this.productModel.findById(item.productId).exec();
        if (product && product.stock < item.quantity) {
          throw new BadRequestException(
            `Cannot reactivate order. Product '${item.name}' has insufficient stock.`,
          );
        }
      }
      
      for (const item of order.items) {
        await this.productModel.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity },
        });
      }
    }

    order.orderStatus = newStatus;

    if (newStatus === 'Cancelled') {
      order.cancellationReason = updateOrderStatusDto.cancellationReason || 'Cancelled by admin';
    }

    // Automatically mark payment status as Paid if the order is delivered to include in total revenue
    if (newStatus === 'Delivered' && order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Paid';
      try {
        await this.paymentsService.verifyPayment(orderId, '6a573a833a1d255ef585e8ad', 'Paid');
      } catch (err) {
        this.logger.warn(`Could not update payment status to Paid on delivery: ${err.message}`);
      }
    }

    const savedOrder = await order.save();

    return savedOrder;
  }

  /**
   * Helper to send order email and track notification
   */
  private async handleOrderEmail(
    order: Order,
    emailType:
      | 'OrderConfirmation'
      | 'PaymentSuccess'
      | 'PaymentFailed'
      | 'PaymentSuccessCorrection'
      | 'PaymentFailedCorrection'
      | 'Confirmed'
      | 'Shipped'
      | 'Delivered'
      | 'Cancelled',
  ): Promise<void> {
    if (!order.sentEmails) {
      order.sentEmails = [];
    }

    if (order.sentEmails.includes(emailType)) {
      this.logger.log(`Email for type '${emailType}' already sent for order ${order.orderNumber}. Skipping to avoid duplicates.`);
      return;
    }

    try {
      let sent = false;
      if (emailType === 'OrderConfirmation') {
        sent = await this.mailService.sendOrderConfirmationEmail(order);
      } else if (emailType === 'PaymentSuccess') {
        sent = await this.mailService.sendPaymentStatusEmail(order, 'Success');
      } else if (emailType === 'PaymentFailed') {
        sent = await this.mailService.sendPaymentStatusEmail(order, 'Failed');
      } else if (emailType === 'PaymentSuccessCorrection') {
        sent = await this.mailService.sendPaymentStatusEmail(order, 'SuccessCorrection');
      } else if (emailType === 'PaymentFailedCorrection') {
        sent = await this.mailService.sendPaymentStatusEmail(order, 'FailedCorrection');
      } else if (['Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(emailType)) {
        sent = await this.mailService.sendOrderStatusEmail(order, emailType as any);
      }

      if (sent) {
        order.sentEmails.push(emailType);
      }
    } catch (error) {
      this.logger.error(`Failed to send ${emailType} email for order ${order.orderNumber}: ${error.message}`);
    }
  }

  /**
   * Find orders belonging to a specific customer, with pagination
   */
  async findCustomerOrders(customerId: string, queryDto: GetOrdersQueryDto) {
    const { page = 1, limit = 10, search, orderStatus, paymentStatus } = queryDto;
    const filterQuery: any = { customerId: new Types.ObjectId(customerId) };

    if (orderStatus) {
      filterQuery.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      filterQuery.paymentStatus = paymentStatus;
    }

    if (search) {
      filterQuery.orderNumber = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.orderModel
        .find(filterQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.orderModel.countDocuments(filterQuery).exec(),
    ]);

    return {
      success: true,
      data: orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Find a specific order for a customer by its ID
   */
  async findCustomerOrderById(orderId: string, customerId: string): Promise<Order> {
    const order = await this.orderModel.findOne({
      _id: new Types.ObjectId(orderId),
      customerId: new Types.ObjectId(customerId),
    }).exec();

    if (!order) {
      throw new NotFoundException(`Order not found`);
    }

    return order;
  }
}
