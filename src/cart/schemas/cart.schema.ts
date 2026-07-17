import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Product } from '../../products/schemas/product.schema';

@Schema({ _id: false })
export class CartItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true, min: 1, default: 1 })
  quantity: number;
}

export const CartItemSchema = SchemaFactory.createForClass(CartItem);

@Schema({ timestamps: true })
export class Cart extends Document {
  @Prop({ required: true, unique: true, index: true })
  guestCartId: string;

  @Prop({ type: [CartItemSchema], default: [] })
  items: CartItem[];

  // MongoDB TTL index: automatically deletes inactive carts after 14 days
  @Prop({ type: Date, default: Date.now, index: { expires: '14d' } })
  updatedAt: Date;
}

export const CartSchema = SchemaFactory.createForClass(Cart);
