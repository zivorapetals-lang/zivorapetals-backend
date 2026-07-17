export interface PaymentDetails {
  paymentScreenshot?: string;
  transactionId?: string;
  [key: string]: any;
}

export interface PaymentProcessResult {
  status: 'Pending Verification' | 'Paid' | 'Rejected';
  paymentScreenshot?: string;
  transactionId?: string;
  gatewayResponse?: any;
}

export interface PaymentProcessor {
  processPayment(
    orderId: string,
    totalAmount: number,
    details: PaymentDetails,
  ): Promise<PaymentProcessResult>;
}
