import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Admin } from './schemas/admin.schema';
import { Customer } from './schemas/customer.schema';
import { Order } from '../orders/schemas/order.schema';
import { LoginDto } from './dto/login.dto';
import { CustomerRegisterDto } from './dto/customer-register.dto';
import { CustomerLoginDto } from './dto/customer-login.dto';
export declare class AuthService implements OnModuleInit {
    private readonly adminModel;
    private readonly customerModel;
    private readonly orderModel;
    private readonly jwtService;
    private readonly configService;
    private readonly logger;
    constructor(adminModel: Model<Admin>, customerModel: Model<Customer>, orderModel: Model<Order>, jwtService: JwtService, configService: ConfigService);
    onModuleInit(): Promise<void>;
    private seedDefaultAdmin;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        role: string;
        admin: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            name: string;
            lastLoginAt: Date;
        };
        customer?: undefined;
    } | {
        accessToken: string;
        role: string;
        customer: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            name: string;
            mobile: string;
            shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
        };
        admin?: undefined;
    }>;
    customerRegister(dto: CustomerRegisterDto): Promise<{
        accessToken: string;
        customer: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            name: string;
            mobile: string;
            shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
        };
    }>;
    customerLogin(dto: CustomerLoginDto): Promise<{
        accessToken: string;
        customer: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            name: string;
            mobile: string;
            shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
        };
    }>;
    updateCustomerProfile(customerId: string, updateData: any): Promise<{
        id: import("mongoose").Types.ObjectId;
        email: string;
        name: string;
        mobile: string;
        shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
    }>;
}
