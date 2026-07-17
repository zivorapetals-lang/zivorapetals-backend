import { Controller, Post, Get, Put, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GetAdmin } from './decorators/get-admin.decorator';
import { Admin } from './schemas/admin.schema';
import { Customer } from './schemas/customer.schema';
import { CustomerRegisterDto } from './dto/customer-register.dto';
import { CustomerLoginDto } from './dto/customer-login.dto';
import { CustomerJwtAuthGuard } from './guards/customer-jwt-auth.guard';
import { GetCustomer } from './decorators/get-customer.decorator';

@ApiTags('Authentication')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // --- Admin Auth ---

  @ApiOperation({ summary: 'Login as administrator' })
  @ApiResponse({ status: 200, description: 'Login successful, returns token' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current admin profile details' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Get('me')
  async getProfile(@GetAdmin() admin: Admin) {
    return admin;
  }

  // --- Customer Auth ---

  @ApiOperation({ summary: 'Register a new customer' })
  @ApiResponse({ status: 201, description: 'Registration successful, returns token' })
  @ApiResponse({ status: 400, description: 'Invalid payload or email taken' })
  @Post('customer/register')
  async customerRegister(@Body() registerDto: CustomerRegisterDto) {
    return this.authService.customerRegister(registerDto);
  }

  @ApiOperation({ summary: 'Login as customer' })
  @ApiResponse({ status: 200, description: 'Login successful, returns token' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @HttpCode(HttpStatus.OK)
  @Post('customer/login')
  async customerLogin(@Body() loginDto: CustomerLoginDto) {
    return this.authService.customerLogin(loginDto);
  }

  @ApiBearerAuth()
  @UseGuards(CustomerJwtAuthGuard)
  @ApiOperation({ summary: 'Get logged-in customer profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Get('customer/me')
  async getCustomerProfile(@GetCustomer() customer: Customer) {
    return customer;
  }

  @ApiBearerAuth()
  @UseGuards(CustomerJwtAuthGuard)
  @ApiOperation({ summary: 'Update customer profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Put('customer/profile')
  async updateCustomerProfile(
    @GetCustomer() customer: Customer,
    @Body() updateData: Partial<Customer>,
  ) {
    return this.authService.updateCustomerProfile(customer._id.toString(), updateData);
  }
}
