import { Injectable, BadRequestException } from '@nestjs/common';
import { PaymentProcessor, PaymentDetails, PaymentProcessResult } from '../interfaces/payment-processor.interface';

@Injectable()
export class ManualUpiProcessor implements PaymentProcessor {
  async processPayment(
    orderId: string,
    totalAmount: number,
    details: PaymentDetails,
  ): Promise<PaymentProcessResult> {
    if (!details.paymentScreenshot) {
      throw new BadRequestException('Payment screenshot is required for manual UPI verification');
    }

    return {
      status: 'Pending Verification',
      paymentScreenshot: details.paymentScreenshot,
    };
  }
}
