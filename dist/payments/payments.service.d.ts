import { Model } from 'mongoose';
import { Payment } from './schemas/payment.schema';
import { ManualUpiProcessor } from './processors/manual-upi.processor';
import { PaymentDetails } from './interfaces/payment-processor.interface';
export declare class PaymentsService {
    private readonly paymentModel;
    private readonly manualUpiProcessor;
    constructor(paymentModel: Model<Payment>, manualUpiProcessor: ManualUpiProcessor);
    processOrderPayment(orderId: string, totalAmount: number, details: PaymentDetails, method?: 'Manual UPI' | string): Promise<Payment>;
    getPaymentByOrderId(orderId: string): Promise<Payment>;
    verifyPayment(orderId: string, adminId: string, status: 'Paid' | 'Rejected'): Promise<Payment>;
}
