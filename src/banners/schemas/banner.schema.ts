import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Banner extends Document {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true })
  image: string;

  @Prop({ default: '' })
  redirectLink: string;

  @Prop({ required: true, default: true, index: true })
  isActive: boolean;
}

export const BannerSchema = SchemaFactory.createForClass(Banner);
