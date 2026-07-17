import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Payment extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Order', required: true, index: true })
  orderId: Types.ObjectId;

  @Prop({ required: true, default: 'Manual UPI' })
  paymentMethod: string;

  @Prop({ required: true })
  paymentScreenshot: string;

  @Prop({ required: true, default: Date.now })
  uploadedAt: Date;

  @Prop()
  verifiedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'Admin' })
  verifiedBy?: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['Pending Verification', 'Paid', 'Rejected'],
    default: 'Pending Verification',
    index: true,
  })
  status: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
