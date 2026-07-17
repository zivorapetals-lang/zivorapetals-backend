import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment } from './schemas/payment.schema';
import { ManualUpiProcessor } from './processors/manual-upi.processor';
import { PaymentDetails } from './interfaces/payment-processor.interface';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private readonly paymentModel: Model<Payment>,
    private readonly manualUpiProcessor: ManualUpiProcessor,
  ) {}

  /**
   * Initialize and process payment for an order.
   * Currently uses Manual UPI by default, but can easily be extended to route to gateways.
   */
  async processOrderPayment(
    orderId: string,
    totalAmount: number,
    details: PaymentDetails,
    method: 'Manual UPI' | string = 'Manual UPI',
  ): Promise<Payment> {
    let result;

    if (method === 'Manual UPI') {
      result = await this.manualUpiProcessor.processPayment(orderId, totalAmount, details);
    } else {
      // Stub for future gateways (e.g., Razorpay, Stripe)
      throw new Error(`Payment method ${method} is not yet integrated`);
    }

    const newPayment = new this.paymentModel({
      orderId: new Types.ObjectId(orderId),
      paymentMethod: method,
      paymentScreenshot: result.paymentScreenshot || '',
      status: result.status,
      uploadedAt: new Date(),
    });

    return newPayment.save();
  }

  /**
   * Retrieve payment record for an order
   */
  async getPaymentByOrderId(orderId: string): Promise<Payment> {
    const payment = await this.paymentModel
      .findOne({ orderId: new Types.ObjectId(orderId) })
      .exec();

    if (!payment) {
      throw new NotFoundException(`Payment not found for Order ID ${orderId}`);
    }
    return payment;
  }

  /**
   * Admin approves or rejects the manual UPI payment screenshot.
   */
  async verifyPayment(
    orderId: string,
    adminId: string,
    status: 'Paid' | 'Rejected',
  ): Promise<Payment> {
    const payment = await this.paymentModel
      .findOne({ orderId: new Types.ObjectId(orderId) })
      .exec();

    if (!payment) {
      throw new NotFoundException(`Payment not found for Order ID ${orderId}`);
    }

    payment.status = status;
    payment.verifiedAt = new Date();
    payment.verifiedBy = new Types.ObjectId(adminId);

    return payment.save();
  }
}
