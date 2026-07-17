import { PaymentProcessor, PaymentDetails, PaymentProcessResult } from '../interfaces/payment-processor.interface';
export declare class ManualUpiProcessor implements PaymentProcessor {
    processPayment(orderId: string, totalAmount: number, details: PaymentDetails): Promise<PaymentProcessResult>;
}
