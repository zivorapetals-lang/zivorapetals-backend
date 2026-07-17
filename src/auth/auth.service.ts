import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { Admin } from './schemas/admin.schema';
import { Customer } from './schemas/customer.schema';
import { Order } from '../orders/schemas/order.schema';
import { LoginDto } from './dto/login.dto';
import { CustomerRegisterDto } from './dto/customer-register.dto';
import { CustomerLoginDto } from './dto/customer-login.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(Admin.name) private readonly adminModel: Model<Admin>,
    @InjectModel(Customer.name) private readonly customerModel: Model<Customer>,
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // Seeding: automatically executes on startup
  async onModuleInit() {
    await this.seedDefaultAdmin();
  }

  private async seedDefaultAdmin() {
    const adminCount = await this.adminModel.countDocuments().exec();
    if (adminCount === 0) {
      this.logger.log('No admin users found. Seeding default admin...');
      
      const email = this.configService.get<string>('ADMIN_DEFAULT_EMAIL') || 'admin@zivorapetals.com';
      const password = this.configService.get<string>('ADMIN_DEFAULT_PASSWORD') || 'admin123';
      const name = 'Zivora Petals Admin';

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const defaultAdmin = new this.adminModel({
        email,
        passwordHash,
        name,
      });

      await defaultAdmin.save();
      this.logger.log(`Default admin seeded with email: ${email}`);
    }
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    
    // 1. Try finding in Admin collection
    const admin = await this.adminModel.findOne({ email }).exec();
    if (admin) {
      const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid email or password');
      }

      // Update last login timestamp
      admin.lastLoginAt = new Date();
      await admin.save();

      // Generate JWT
      const payload = { sub: admin._id, email: admin.email, role: 'admin' };
      const token = this.jwtService.sign(payload);

      return {
        accessToken: token,
        role: 'admin',
        admin: {
          id: admin._id,
          email: admin.email,
          name: admin.name,
          lastLoginAt: admin.lastLoginAt,
        },
      };
    }

    // 2. Try finding in Customer collection
    const customer = await this.customerModel.findOne({ email }).exec();
    if (customer) {
      const isPasswordValid = await bcrypt.compare(password, customer.passwordHash);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid email or password');
      }

      // Link any guest orders placed with this email to this customer
      await this.orderModel.updateMany(
        { 'customerDetails.email': customer.email, customerId: { $exists: false } },
        { $set: { customerId: customer._id } }
      ).exec();

      // Generate JWT
      const payload = { sub: customer._id, email: customer.email, role: 'customer' };
      const token = this.jwtService.sign(payload);

      return {
        accessToken: token,
        role: 'customer',
        customer: {
          id: customer._id,
          email: customer.email,
          name: customer.name,
          mobile: customer.mobile,
          shippingAddress: customer.shippingAddress,
        },
      };
    }

    // 3. Not found in either
    throw new UnauthorizedException('Invalid email or password');
  }

  async customerRegister(dto: CustomerRegisterDto) {
    const { email, password, name, mobile, shippingAddress } = dto;

    const existingCustomer = await this.customerModel.findOne({ email }).exec();
    if (existingCustomer) {
      throw new BadRequestException('A customer with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const customer = new this.customerModel({
      email,
      passwordHash,
      name,
      mobile,
      shippingAddress,
    });

    const savedCustomer = await customer.save();

    // Link any guest orders placed with this email to this customer
    await this.orderModel.updateMany(
      { 'customerDetails.email': savedCustomer.email, customerId: { $exists: false } },
      { $set: { customerId: savedCustomer._id } }
    ).exec();

    const payload = { sub: savedCustomer._id, email: savedCustomer.email, role: 'customer' };
    const token = this.jwtService.sign(payload);

    return {
      accessToken: token,
      customer: {
        id: savedCustomer._id,
        email: savedCustomer.email,
        name: savedCustomer.name,
        mobile: savedCustomer.mobile,
        shippingAddress: savedCustomer.shippingAddress,
      },
    };
  }

  async customerLogin(dto: CustomerLoginDto) {
    const { email, password } = dto;
    const customer = await this.customerModel.findOne({ email }).exec();

    if (!customer) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, customer.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Link any guest orders placed with this email to this customer
    await this.orderModel.updateMany(
      { 'customerDetails.email': customer.email, customerId: { $exists: false } },
      { $set: { customerId: customer._id } }
    ).exec();

    const payload = { sub: customer._id, email: customer.email, role: 'customer' };
    const token = this.jwtService.sign(payload);

    return {
      accessToken: token,
      customer: {
        id: customer._id,
        email: customer.email,
        name: customer.name,
        mobile: customer.mobile,
        shippingAddress: customer.shippingAddress,
      },
    };
  }

  async updateCustomerProfile(customerId: string, updateData: any) {
    const customer = await this.customerModel.findById(customerId).exec();
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    // Verify current password if customer is attempting to change their email address
    if (updateData.email !== undefined && updateData.email !== customer.email) {
      if (!updateData.password) {
        throw new BadRequestException('Current password is required to change your email address');
      }

      const isPasswordValid = await bcrypt.compare(updateData.password, customer.passwordHash);
      if (!isPasswordValid) {
        throw new BadRequestException('Incorrect password. Email update rejected.');
      }

      const existingCustomer = await this.customerModel.findOne({ email: updateData.email }).exec();
      if (existingCustomer && existingCustomer._id.toString() !== customerId) {
        throw new BadRequestException('A customer with this email already exists');
      }

      customer.email = updateData.email;
    }

    if (updateData.name !== undefined) customer.name = updateData.name;
    if (updateData.mobile !== undefined) customer.mobile = updateData.mobile;
    if (updateData.shippingAddress !== undefined) {
      customer.shippingAddress = {
        ...customer.shippingAddress,
        ...updateData.shippingAddress,
      };
    }

    const saved = await customer.save();
    return {
      id: saved._id,
      email: saved.email,
      name: saved.name,
      mobile: saved.mobile,
      shippingAddress: saved.shippingAddress,
    };
  }
}
