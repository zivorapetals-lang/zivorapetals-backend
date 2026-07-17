import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Customer } from '../schemas/customer.schema';

@Injectable()
export class CustomerJwtStrategy extends PassportStrategy(Strategy, 'customer-jwt') {
  constructor(
    private readonly configService: ConfigService,
    @InjectModel(Customer.name) private readonly customerModel: Model<Customer>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'zivora_super_secret_jwt_key_change_in_production',
    });
  }

  async validate(payload: { sub: string; email: string }) {
    const customer = await this.customerModel.findById(payload.sub).select('-passwordHash').exec();
    if (!customer) {
      throw new UnauthorizedException('Customer not found or session expired');
    }
    return customer;
  }
}
