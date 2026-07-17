import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Admin } from './schemas/admin.schema';
import { Customer } from './schemas/customer.schema';
import { CustomerRegisterDto } from './dto/customer-register.dto';
import { CustomerLoginDto } from './dto/customer-login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    getProfile(admin: Admin): Promise<Admin>;
    customerRegister(registerDto: CustomerRegisterDto): Promise<{
        accessToken: string;
        customer: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            name: string;
            mobile: string;
            shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
        };
    }>;
    customerLogin(loginDto: CustomerLoginDto): Promise<{
        accessToken: string;
        customer: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            name: string;
            mobile: string;
            shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
        };
    }>;
    getCustomerProfile(customer: Customer): Promise<Customer>;
    updateCustomerProfile(customer: Customer, updateData: Partial<Customer>): Promise<{
        id: import("mongoose").Types.ObjectId;
        email: string;
        name: string;
        mobile: string;
        shippingAddress: import("./schemas/customer.schema").CustomerShippingAddress | undefined;
    }>;
}
