"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcryptjs"));
const admin_schema_1 = require("./schemas/admin.schema");
const customer_schema_1 = require("./schemas/customer.schema");
const order_schema_1 = require("../orders/schemas/order.schema");
let AuthService = AuthService_1 = class AuthService {
    adminModel;
    customerModel;
    orderModel;
    jwtService;
    configService;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(adminModel, customerModel, orderModel, jwtService, configService) {
        this.adminModel = adminModel;
        this.customerModel = customerModel;
        this.orderModel = orderModel;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async onModuleInit() {
        await this.seedDefaultAdmin();
    }
    async seedDefaultAdmin() {
        const adminCount = await this.adminModel.countDocuments().exec();
        if (adminCount === 0) {
            this.logger.log('No admin users found. Seeding default admin...');
            const email = this.configService.get('ADMIN_DEFAULT_EMAIL') || 'admin@zivorapetals.com';
            const password = this.configService.get('ADMIN_DEFAULT_PASSWORD') || 'admin123';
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
    async login(loginDto) {
        const { email, password } = loginDto;
        const admin = await this.adminModel.findOne({ email }).exec();
        if (admin) {
            const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Invalid email or password');
            }
            admin.lastLoginAt = new Date();
            await admin.save();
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
        const customer = await this.customerModel.findOne({ email }).exec();
        if (customer) {
            const isPasswordValid = await bcrypt.compare(password, customer.passwordHash);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Invalid email or password');
            }
            await this.orderModel.updateMany({ 'customerDetails.email': customer.email, customerId: { $exists: false } }, { $set: { customerId: customer._id } }).exec();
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
        throw new common_1.UnauthorizedException('Invalid email or password');
    }
    async customerRegister(dto) {
        const { email, password, name, mobile, shippingAddress } = dto;
        const existingCustomer = await this.customerModel.findOne({ email }).exec();
        if (existingCustomer) {
            throw new common_1.BadRequestException('A customer with this email already exists');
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
        await this.orderModel.updateMany({ 'customerDetails.email': savedCustomer.email, customerId: { $exists: false } }, { $set: { customerId: savedCustomer._id } }).exec();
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
    async customerLogin(dto) {
        const { email, password } = dto;
        const customer = await this.customerModel.findOne({ email }).exec();
        if (!customer) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const isPasswordValid = await bcrypt.compare(password, customer.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        await this.orderModel.updateMany({ 'customerDetails.email': customer.email, customerId: { $exists: false } }, { $set: { customerId: customer._id } }).exec();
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
    async updateCustomerProfile(customerId, updateData) {
        const customer = await this.customerModel.findById(customerId).exec();
        if (!customer) {
            throw new common_1.NotFoundException('Customer not found');
        }
        if (updateData.email !== undefined && updateData.email !== customer.email) {
            if (!updateData.password) {
                throw new common_1.BadRequestException('Current password is required to change your email address');
            }
            const isPasswordValid = await bcrypt.compare(updateData.password, customer.passwordHash);
            if (!isPasswordValid) {
                throw new common_1.BadRequestException('Incorrect password. Email update rejected.');
            }
            const existingCustomer = await this.customerModel.findOne({ email: updateData.email }).exec();
            if (existingCustomer && existingCustomer._id.toString() !== customerId) {
                throw new common_1.BadRequestException('A customer with this email already exists');
            }
            customer.email = updateData.email;
        }
        if (updateData.name !== undefined)
            customer.name = updateData.name;
        if (updateData.mobile !== undefined)
            customer.mobile = updateData.mobile;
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(admin_schema_1.Admin.name)),
    __param(1, (0, mongoose_1.InjectModel)(customer_schema_1.Customer.name)),
    __param(2, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map