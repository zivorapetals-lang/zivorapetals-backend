import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class SocialMediaLinks {
  @Prop({ default: '' })
  facebook?: string;

  @Prop({ default: '' })
  instagram?: string;

  @Prop({ default: '' })
  twitter?: string;

  @Prop({ default: '' })
  youtube?: string;
}

@Schema({ timestamps: true })
export class Settings extends Document {
  @Prop({ required: true, default: 'Zivora Petals' })
  companyName: string;

  @Prop({ default: '' })
  companyLogo: string;

  @Prop({ required: true, default: 'zivorapetals@okaxis' })
  upiId: string;

  @Prop({ default: '' })
  upiQrCode: string;

  @Prop({ required: true, default: '9999999999' })
  contactNumber: string;

  @Prop({ required: true, default: 'contact@zivorapetals.com' })
  email: string;

  @Prop({ required: true, default: 'Zivora Petals Store, India' })
  address: string;

  @Prop({ type: SocialMediaLinks, default: {} })
  socialMediaLinks: SocialMediaLinks;
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);
