"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_service_1 = require("./auth.service");
const login_dto_1 = require("./dto/login.dto");
const jwt_auth_guard_1 = require("./guards/jwt-auth.guard");
const get_admin_decorator_1 = require("./decorators/get-admin.decorator");
const admin_schema_1 = require("./schemas/admin.schema");
const customer_schema_1 = require("./schemas/customer.schema");
const customer_register_dto_1 = require("./dto/customer-register.dto");
const customer_login_dto_1 = require("./dto/customer-login.dto");
const customer_jwt_auth_guard_1 = require("./guards/customer-jwt-auth.guard");
const get_customer_decorator_1 = require("./decorators/get-customer.decorator");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    async login(loginDto) {
        return this.authService.login(loginDto);
    }
    async getProfile(admin) {
        return admin;
    }
    async customerRegister(registerDto) {
        return this.authService.customerRegister(registerDto);
    }
    async customerLogin(loginDto) {
        return this.authService.customerLogin(loginDto);
    }
    async getCustomerProfile(customer) {
        return customer;
    }
    async updateCustomerProfile(customer, updateData) {
        return this.authService.updateCustomerProfile(customer._id.toString(), updateData);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Login as administrator' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Login successful, returns token' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Invalid credentials' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get current admin profile details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Profile retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    (0, common_1.Get)('me'),
    __param(0, (0, get_admin_decorator_1.GetAdmin)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_schema_1.Admin]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getProfile", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Register a new customer' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Registration successful, returns token' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid payload or email taken' }),
    (0, common_1.Post)('customer/register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [customer_register_dto_1.CustomerRegisterDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "customerRegister", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Login as customer' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Login successful, returns token' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Invalid credentials' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('customer/login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [customer_login_dto_1.CustomerLoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "customerLogin", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(customer_jwt_auth_guard_1.CustomerJwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get logged-in customer profile' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Profile retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    (0, common_1.Get)('customer/me'),
    __param(0, (0, get_customer_decorator_1.GetCustomer)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [customer_schema_1.Customer]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getCustomerProfile", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(customer_jwt_auth_guard_1.CustomerJwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Update customer profile' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Profile updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    (0, common_1.Put)('customer/profile'),
    __param(0, (0, get_customer_decorator_1.GetCustomer)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [customer_schema_1.Customer, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateCustomerProfile", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Authentication'),
    (0, common_1.Controller)('api/auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map