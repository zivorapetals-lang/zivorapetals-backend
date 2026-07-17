"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const settings_service_1 = require("../settings/settings.service");
const nodemailer = __importStar(require("nodemailer"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let MailService = MailService_1 = class MailService {
    configService;
    settingsService;
    logger = new common_1.Logger(MailService_1.name);
    transporter = null;
    fromEmail;
    constructor(configService, settingsService) {
        this.configService = configService;
        this.settingsService = settingsService;
        const host = this.configService.get('SMTP_HOST');
        const port = this.configService.get('SMTP_PORT');
        const user = this.configService.get('SMTP_USER');
        const pass = this.configService.get('SMTP_PASS');
        const secure = this.configService.get('SMTP_SECURE') === 'true' || Number(port) === 465;
        this.fromEmail = this.configService.get('SMTP_FROM') || '"Zivora Petals" <no-reply@zivorapetals.com>';
        if (host && user && pass) {
            this.logger.log(`SMTP configured. Initializing Nodemailer transporter for ${host}:${port}`);
            this.transporter = nodemailer.createTransport({
                host,
                port: Number(port) || 587,
                secure,
                auth: {
                    user,
                    pass,
                },
            });
        }
        else {
            this.logger.warn('SMTP credentials not fully configured in environment. Mail service will run in Mock Logger Mode.');
        }
    }
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount);
    }
    getWhatsAppLink(phone) {
        const cleaned = phone.replace(/[^0-9]/g, '');
        const number = cleaned.length === 10 ? `91${cleaned}` : cleaned;
        return `https://wa.me/${number}?text=Hi,%20I%20have%20a%20query%20about%20my%20order.`;
    }
    validateEmail(email, orderNumber) {
        if (!email || email.trim() === '') {
            this.logger.error(`Email sending failed: email is empty for order ${orderNumber}.`);
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.logger.error(`Email sending failed: Invalid email format "${email}" for order ${orderNumber}.`);
            return false;
        }
        return true;
    }
    formatAddress(address) {
        return [
            address.addressLine1,
            address.addressLine2,
            address.city,
            address.state,
            address.pincode,
            address.landmark ? `(Landmark: ${address.landmark})` : '',
        ]
            .filter((part) => part && part.trim() !== '')
            .join(', ');
    }
    getHtmlWrapper(contentHtml, title, companyName, settings) {
        const footerAddress = settings.address || '';
        const footerPhone = settings.contactNumber || '';
        const footerEmail = settings.email || '';
        const whatsappUrl = this.getWhatsAppLink(footerPhone);
        return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <style>
          body {
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #f3f4f6;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          }
          .header {
            background: linear-gradient(135deg, #6b21a8, #8b5cf6);
            color: #ffffff;
            padding: 30px 20px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: -0.025em;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 14px;
            color: #ddd6fe;
          }
          .content {
            padding: 30px 20px;
            color: #374151;
            line-height: 1.6;
          }
          .card-details {
            background-color: #faf5ff;
            border: 1px solid #f3e8ff;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .card-title {
            font-weight: 700;
            color: #6b21a8;
            margin-top: 0;
            margin-bottom: 15px;
            border-bottom: 2px solid #e9d5ff;
            padding-bottom: 8px;
            font-size: 16px;
          }
          .item-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          .item-table th {
            text-align: left;
            font-size: 12px;
            text-transform: uppercase;
            color: #6b7280;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 8px;
          }
          .item-table td {
            padding: 10px 0;
            border-bottom: 1px solid #f3f4f6;
            font-size: 14px;
          }
          .item-total {
            text-align: right;
            font-weight: 700;
            font-size: 16px;
            color: #111827;
            padding-top: 15px;
            border-top: 1px dashed #e5e7eb;
          }
          .contact-buttons {
            display: flex;
            gap: 10px;
            margin: 25px 0;
            justify-content: center;
          }
          .btn {
            display: inline-block;
            padding: 10px 20px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
            text-align: center;
            margin: 5px;
          }
          .btn-primary {
            background-color: #25d366;
            color: #ffffff !important;
          }
          .btn-secondary {
            background-color: #f3f4f6;
            color: #374151 !important;
            border: 1px solid #d1d5db;
          }
          .footer {
            background-color: #f9fafb;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
            border-top: 1px solid #f3f4f6;
          }
          .footer p {
            margin: 5px 0;
          }
          .footer a {
            color: #8b5cf6;
            text-decoration: none;
          }
          .thumbnail {
            width: 40px;
            height: 40px;
            object-fit: cover;
            border-radius: 4px;
            margin-right: 10px;
            vertical-align: middle;
            border: 1px solid #e5e7eb;
          }
          .item-name-cell {
            display: flex;
            align-items: center;
          }
          .details-list {
            margin: 0;
            padding: 0;
            list-style: none;
            font-size: 14px;
          }
          .details-list li {
            margin-bottom: 8px;
          }
          .details-list strong {
            color: #4b5563;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${companyName}</h1>
            <p>${title}</p>
          </div>
          <div class="content">
            ${contentHtml}
            
            <div style="text-align: center; margin-top: 30px;">
              <p style="margin-bottom: 10px; font-weight: 600; font-size: 14px;">Need assistance? Contact our support team:</p>
              <div class="contact-buttons">
                <a href="${whatsappUrl}" target="_blank" class="btn btn-primary">Chat on WhatsApp</a>
                <a href="tel:${footerPhone}" class="btn btn-secondary">Call Support</a>
                <a href="mailto:${footerEmail}" class="btn btn-secondary">Email Support</a>
              </div>
            </div>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
            <p>${footerAddress}</p>
            <p>Phone: ${footerPhone} | Email: <a href="mailto:${footerEmail}">${footerEmail}</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
    }
    buildOrderSummary(order) {
        let tableRowsHtml = '';
        let itemsText = '';
        const attachments = [];
        let index = 0;
        for (const item of order.items) {
            const itemSubtotal = this.formatCurrency(item.price * item.quantity);
            const itemPrice = this.formatCurrency(item.price);
            let imgUrl = item.thumbnail;
            let cid = '';
            if (imgUrl && !imgUrl.startsWith('http')) {
                const filePath = path.join(process.cwd(), imgUrl);
                if (fs.existsSync(filePath)) {
                    index++;
                    cid = `prod-img-${index}`;
                    attachments.push({
                        path: filePath,
                        cid: cid,
                        contentDisposition: 'inline'
                    });
                    imgUrl = `cid:${cid}`;
                }
                else {
                    const host = this.configService.get('HOST', 'http://localhost:3000');
                    imgUrl = `${host}${imgUrl}`;
                }
            }
            const imgTag = imgUrl
                ? `<img src="${imgUrl}" class="thumbnail" alt="${item.name}">`
                : '';
            tableRowsHtml += `
        <tr>
          <td>
            <div class="item-name-cell">
              ${imgTag}
              <div>
                <strong>${item.name}</strong><br>
                <span style="font-size: 11px; color: #9ca3af;">SKU: ${item.sku}</span>
              </div>
            </div>
          </td>
          <td>${item.quantity}</td>
          <td>${itemPrice}</td>
          <td style="text-align: right;">${itemSubtotal}</td>
        </tr>
      `;
            itemsText += `- ${item.name} (SKU: ${item.sku}) x ${item.quantity} @ ${itemPrice} = ${itemSubtotal}\n`;
        }
        return { tableRowsHtml, itemsText, attachments };
    }
    async sendOrderConfirmationEmail(order) {
        const recipient = order.customerDetails.email;
        if (!this.validateEmail(recipient, order.orderNumber)) {
            return false;
        }
        const settings = await this.settingsService.getSettings();
        const companyName = settings.companyName || 'Zivora Gifts';
        const formattedTotal = this.formatCurrency(order.totalAmount);
        const formattedAddress = this.formatAddress(order.shippingAddress);
        const { tableRowsHtml, itemsText, attachments } = this.buildOrderSummary(order);
        const subject = 'Your Order Has Been Confirmed';
        const emailTitle = 'Your Order is Confirmed!';
        const bodyHtml = `
      <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
      <p>Thank you for your order. We have received your order successfully and will prepare it as soon as possible.</p>
      
      <div class="card-details">
        <h3 class="card-title">Order Information</h3>
        <ul class="details-list">
          <li><strong>Order ID:</strong> ${order.orderNumber}</li>
          <li><strong>Customer Name:</strong> ${order.customerDetails.name}</li>
          <li><strong>Delivery Address:</strong> ${formattedAddress}</li>
        </ul>
      </div>

      <div class="card-details">
        <h3 class="card-title">Order Summary</h3>
        <table class="item-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
        <div class="item-total">
          Total Amount: ${formattedTotal}
        </div>
      </div>
      
      <p>We will keep you informed of your payment status. If you have any questions, please contact our support team using the links below.</p>
    `;
        const bodyText = `Dear ${order.customerDetails.name},\n\nThank you for your order. We have received your order successfully and will prepare it as soon as possible.\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Customer Name: ${order.customerDetails.name}\n- Delivery Address: ${formattedAddress}\n\nOrder Summary:\n${itemsText}\nTotal Amount: ${formattedTotal}\n\nWe will keep you informed of your payment status. If you need any assistance, please contact our support team.`;
        const fullHtml = this.getHtmlWrapper(bodyHtml, emailTitle, companyName, settings);
        return this.transmitEmail(recipient, subject, bodyText, fullHtml, order.orderNumber, attachments);
    }
    async sendPaymentStatusEmail(order, status) {
        const recipient = order.customerDetails.email;
        if (!this.validateEmail(recipient, order.orderNumber)) {
            return false;
        }
        const settings = await this.settingsService.getSettings();
        const companyName = settings.companyName || 'Zivora Gifts';
        const formattedTotal = this.formatCurrency(order.totalAmount);
        const { tableRowsHtml, itemsText, attachments } = this.buildOrderSummary(order);
        const orderSummaryHtml = `
      <div class="card-details">
        <h3 class="card-title">Order Summary</h3>
        <table class="item-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
        <div class="item-total">
          Total Amount: ${formattedTotal}
        </div>
      </div>
    `;
        let subject = '';
        let emailTitle = '';
        let bodyHtml = '';
        let bodyText = '';
        if (status === 'Success') {
            subject = 'Your Payment Has Been Verified Successfully';
            emailTitle = 'Payment Verified Successfully!';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>Your payment has been verified successfully. Your order is now being processed and will reach you soon.</p>
        
        <div class="card-details">
          <h3 class="card-title">Payment Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount Paid:</strong> ${formattedTotal}</li>
            <li><strong>Payment Status:</strong> Paid / Verified</li>
          </ul>
        </div>
        ${orderSummaryHtml}
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nYour payment has been verified successfully. Your order is now being processed and will reach you soon.\n\nPayment Details:\n- Order ID: ${order.orderNumber}\n- Total Amount Paid: ${formattedTotal}\n- Payment Status: Paid / Verified\n\nOrder Summary:\n${itemsText}\n\nIf you have any questions, please contact our support team.`;
        }
        else if (status === 'SuccessCorrection') {
            subject = 'Correction: Your Payment Has Been Verified Successfully';
            emailTitle = 'Payment Verified (Correction)';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>We apologize for the previous notification. We have reviewed your payment details again and successfully verified your payment. We are sorry for the first rejection mail. Your order is now being processed. Thank you for contacting us!</p>
        
        <div class="card-details">
          <h3 class="card-title">Payment Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount Paid:</strong> ${formattedTotal}</li>
            <li><strong>Payment Status:</strong> Paid / Verified</li>
          </ul>
        </div>
        ${orderSummaryHtml}
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nWe apologize for the previous notification. We have reviewed your payment details again and successfully verified your payment. We are sorry for the first rejection mail. Your order is now being processed. Thank you for contacting us!\n\nPayment Details:\n- Order ID: ${order.orderNumber}\n- Total Amount Paid: ${formattedTotal}\n- Payment Status: Paid / Verified\n\nOrder Summary:\n${itemsText}\n\nIf you have any questions, please contact our support team.`;
        }
        else if (status === 'Failed') {
            subject = 'Action Required: Payment Verification Failed';
            emailTitle = 'Payment Verification Failed';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>We could not verify your payment. Please try again or contact our support team if you need assistance.</p>
        
        <div class="card-details">
          <h3 class="card-title">Order Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount Due:</strong> ${formattedTotal}</li>
            <li><strong>Payment Status:</strong> Verification Failed / Rejected</li>
          </ul>
        </div>
        ${orderSummaryHtml}
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nWe could not verify your payment. Please try again or contact our support team if you need assistance.\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Total Amount Due: ${formattedTotal}\n- Payment Status: Verification Failed / Rejected\n\nOrder Summary:\n${itemsText}\n\nIf you have any questions, please contact our support team.`;
        }
        else if (status === 'FailedCorrection') {
            subject = 'Correction: Payment Verification Failed';
            emailTitle = 'Payment Verification Failed (Correction)';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>We apologize for the previous notification. Upon further review, we were unable to verify your payment. We are sorry for the first verification mail. Please check your payment details or screenshot and submit again or contact support. Thank you.</p>
        
        <div class="card-details">
          <h3 class="card-title">Order Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount Due:</strong> ${formattedTotal}</li>
            <li><strong>Payment Status:</strong> Verification Failed / Rejected</li>
          </ul>
        </div>
        ${orderSummaryHtml}
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nWe apologize for the previous notification. Upon further review, we were unable to verify your payment. We are sorry for the first verification mail. Please check your payment details or screenshot and submit again or contact support. Thank you.\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Total Amount Due: ${formattedTotal}\n- Payment Status: Verification Failed / Rejected\n\nOrder Summary:\n${itemsText}\n\nIf you have any questions, please contact our support team.`;
        }
        const fullHtml = this.getHtmlWrapper(bodyHtml, emailTitle, companyName, settings);
        return this.transmitEmail(recipient, subject, bodyText, fullHtml, order.orderNumber, attachments);
    }
    async sendOrderStatusEmail(order, status) {
        const recipient = order.customerDetails.email;
        if (!this.validateEmail(recipient, order.orderNumber)) {
            return false;
        }
        const settings = await this.settingsService.getSettings();
        const companyName = settings.companyName || 'Zivora Gifts';
        const formattedTotal = this.formatCurrency(order.totalAmount);
        const formattedAddress = this.formatAddress(order.shippingAddress);
        const { tableRowsHtml, itemsText, attachments } = this.buildOrderSummary(order);
        const orderSummaryHtml = `
      <div class="card-details">
        <h3 class="card-title">Order Summary</h3>
        <table class="item-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
        <div class="item-total">
          Total Amount: ${formattedTotal}
        </div>
      </div>
    `;
        let subject = '';
        let emailTitle = '';
        let bodyHtml = '';
        let bodyText = '';
        if (status === 'Confirmed') {
            subject = `Your Order #${order.orderNumber} is Confirmed!`;
            emailTitle = 'Order Confirmed!';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>We are pleased to inform you that your order has been confirmed. Our team is now preparing your gift items for packaging.</p>
        
        <div class="card-details">
          <h3 class="card-title">Order Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount:</strong> ${formattedTotal}</li>
            <li><strong>Status:</strong> Confirmed</li>
            <li><strong>Delivery Address:</strong> ${formattedAddress}</li>
          </ul>
        </div>
        ${orderSummaryHtml}
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nWe are pleased to inform you that your order has been confirmed. Our team is now preparing your gift items for packaging.\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Total Amount: ${formattedTotal}\n- Status: Confirmed\n- Delivery Address: ${formattedAddress}\n\nOrder Summary:\n${itemsText}\n\nIf you have any questions, please contact our support team.`;
        }
        else if (status === 'Shipped') {
            subject = `Your Order #${order.orderNumber} Has Been Shipped!`;
            emailTitle = 'Order Shipped!';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>Exciting news! Your order has been shipped and is on its way. It will reach your shipping address soon.</p>
        
        <div class="card-details">
          <h3 class="card-title">Shipping Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount:</strong> ${formattedTotal}</li>
            <li><strong>Status:</strong> Shipped</li>
            <li><strong>Delivery Address:</strong> ${formattedAddress}</li>
          </ul>
        </div>
        ${orderSummaryHtml}
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nExciting news! Your order has been shipped and is on its way. It will reach your shipping address soon.\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Total Amount: ${formattedTotal}\n- Status: Shipped\n- Delivery Address: ${formattedAddress}\n\nOrder Summary:\n${itemsText}\n\nIf you have any questions, please contact our support team.`;
        }
        else if (status === 'Delivered') {
            subject = `Your Order #${order.orderNumber} Has Been Delivered!`;
            emailTitle = 'Order Delivered!';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>Your order has been delivered successfully. We hope you and your loved ones enjoy the gifts!</p>
        
        <div class="card-details">
          <h3 class="card-title">Delivery Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount:</strong> ${formattedTotal}</li>
            <li><strong>Status:</strong> Delivered</li>
            <li><strong>Delivery Address:</strong> ${formattedAddress}</li>
          </ul>
        </div>
        ${orderSummaryHtml}
        <p>Thank you for choosing ${companyName}. We look forward to serving you again!</p>
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nYour order has been delivered successfully. We hope you and your loved ones enjoy the gifts!\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Total Amount: ${formattedTotal}\n- Status: Delivered\n- Delivery Address: ${formattedAddress}\n\nOrder Summary:\n${itemsText}\n\nThank you for choosing ${companyName}. We look forward to serving you again!`;
        }
        else if (status === 'Cancelled') {
            subject = `Your Order #${order.orderNumber} Has Been Cancelled`;
            emailTitle = 'Order Cancelled';
            const reason = order.cancellationReason || 'Requested by customer or administrative update.';
            bodyHtml = `
        <p>Dear <strong>${order.customerDetails.name}</strong>,</p>
        <p>We regret to inform you that your order has been cancelled.</p>
        
        <div class="card-details">
          <h3 class="card-title">Cancellation Details</h3>
          <ul class="details-list">
            <li><strong>Order ID:</strong> ${order.orderNumber}</li>
            <li><strong>Total Amount:</strong> ${formattedTotal}</li>
            <li><strong>Status:</strong> Cancelled</li>
            <li><strong>Reason for Cancellation:</strong> ${reason}</li>
          </ul>
        </div>
        ${orderSummaryHtml}
        <p>If you believe this is an error or if you have already paid, please contact our support team immediately.</p>
      `;
            bodyText = `Dear ${order.customerDetails.name},\n\nWe regret to inform you that your order has been cancelled.\n\nOrder Details:\n- Order ID: ${order.orderNumber}\n- Total Amount: ${formattedTotal}\n- Status: Cancelled\n- Reason for Cancellation: ${reason}\n\nOrder Summary:\n${itemsText}\n\nIf you believe this is an error or if you have already paid, please contact our support team immediately.`;
        }
        const fullHtml = this.getHtmlWrapper(bodyHtml, emailTitle, companyName, settings);
        return this.transmitEmail(recipient, subject, bodyText, fullHtml, order.orderNumber, attachments);
    }
    async transmitEmail(to, subject, bodyText, fullHtml, orderNumber, attachments) {
        if (this.transporter) {
            try {
                await this.transporter.sendMail({
                    from: this.fromEmail,
                    to,
                    subject,
                    text: bodyText,
                    html: fullHtml,
                    attachments,
                });
                this.logger.log(`Email successfully sent to ${to} for order ${orderNumber}. Subject: "${subject}"`);
                return true;
            }
            catch (error) {
                this.logger.error(`Failed to send email to ${to} for order ${orderNumber}: ${error.message}`);
                throw error;
            }
        }
        else {
            this.logger.log(`
============================================================
[MOCK MAIL SEND] - SMTP Credentials Missing or Not Set
To: ${to}
From: ${this.fromEmail}
Subject: ${subject}
Text Body:
${bodyText}
============================================================
      `);
            return true;
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        settings_service_1.SettingsService])
], MailService);
//# sourceMappingURL=mail.service.js.map