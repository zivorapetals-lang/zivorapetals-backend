import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: false })
export class CustomerDetails {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  mobile: string;

  @Prop({ trim: true, lowercase: true })
  email?: string;
}

@Schema({ _id: false })
export class ShippingAddress {
  @Prop({ required: true, trim: true })
  addressLine1: string;

  @Prop({ trim: true })
  addressLine2?: string;

  @Prop({ required: true, trim: true })
  city: string;

  @Prop({ required: true, trim: true })
  state: string;

  @Prop({ required: true, trim: true })
  pincode: string;

  @Prop({ trim: true })
  landmark?: string;
}

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 1 })
  quantity: number;

  @Prop({ default: '' })
  thumbnail: string;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

export type PaymentStatus = 'Pending Verification' | 'Paid' | 'Rejected';
export type OrderStatus =
  | 'Pending'
  | 'Payment Verification'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Customer', index: true })
  customerId?: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true })
  orderNumber: string;

  @Prop({ required: true })
  guestCartId: string;

  @Prop({ type: CustomerDetails, required: true })
  customerDetails: CustomerDetails;

  @Prop({ type: ShippingAddress, required: true })
  shippingAddress: ShippingAddress;

  @Prop({ trim: true })
  notes?: string;

  @Prop({ type: [OrderItemSchema], required: true })
  items: OrderItem[];

  @Prop({ required: true, min: 0 })
  totalAmount: number;

  @Prop({ required: true, default: '' })
  paymentScreenshot: string;

  @Prop({
    required: true,
    enum: ['Pending Verification', 'Paid', 'Rejected'],
    default: 'Pending Verification',
    index: true,
  })
  paymentStatus: PaymentStatus;

  @Prop({
    required: true,
    enum: [
      'Pending',
      'Payment Verification',
      'Confirmed',
      'Processing',
      'Packed',
      'Shipped',
      'Delivered',
      'Cancelled',
    ],
    default: 'Pending',
    index: true,
  })
  orderStatus: OrderStatus;

  @Prop({ type: [String], default: [] })
  sentEmails: string[];

  @Prop({ trim: true })
  cancellationReason?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
