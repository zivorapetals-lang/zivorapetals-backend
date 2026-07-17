import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Category } from '../../categories/schemas/category.schema';

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ default: '' })
  shortDescription: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ min: 0 })
  discountPrice?: number;

  @Prop({ required: true, min: 0, default: 0 })
  stock: number;

  @Prop({ required: true, unique: true, index: true, trim: true })
  sku: string;

  @Prop({ default: '' })
  thumbnail: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: [String], default: [], index: true })
  tags: string[];

  @Prop({ default: false, index: true })
  featured: boolean;

  @Prop({ default: false, index: true })
  bestSeller: boolean;

  @Prop({ default: false, index: true })
  newArrival: boolean;

  @Prop({ required: true, default: true, index: true })
  isActive: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Text indexes for product search
ProductSchema.index(
  { name: 'text', shortDescription: 'text', description: 'text', sku: 'text', tags: 'text' },
  { weights: { name: 10, tags: 5, shortDescription: 3, description: 1 } },
);
