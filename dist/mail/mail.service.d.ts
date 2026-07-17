import { ConfigService } from '@nestjs/config';
import { SettingsService } from '../settings/settings.service';
import { Order } from '../orders/schemas/order.schema';
export declare class MailService {
    private readonly configService;
    private readonly settingsService;
    private readonly logger;
    private transporter;
    private fromEmail;
    constructor(configService: ConfigService, settingsService: SettingsService);
    private formatCurrency;
    private getWhatsAppLink;
    private validateEmail;
    private formatAddress;
    private getHtmlWrapper;
    private buildOrderSummary;
    sendOrderConfirmationEmail(order: Order): Promise<boolean>;
    sendPaymentStatusEmail(order: Order, status: 'Success' | 'Failed' | 'SuccessCorrection' | 'FailedCorrection'): Promise<boolean>;
    sendOrderStatusEmail(order: Order, status: 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled'): Promise<boolean>;
    private transmitEmail;
}
