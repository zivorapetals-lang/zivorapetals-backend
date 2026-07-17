import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CustomerShippingAddressDto {
  @ApiPropertyOptional({ example: 'Flat 101, Rose Villa' })
  @IsOptional()
  @IsString()
  addressLine1?: string;

  @ApiPropertyOptional({ example: 'G.N. Chetty Road' })
  @IsOptional()
  @IsString()
  addressLine2?: string;

  @ApiPropertyOptional({ example: 'Chennai' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Tamil Nadu' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: '600017' })
  @IsOptional()
  @IsString()
  pincode?: string;

  @ApiPropertyOptional({ example: 'Near Mall' })
  @IsOptional()
  @IsString()
  landmark?: string;
}

export class CustomerRegisterDto {
  @ApiProperty({ example: 'rajesh@example.com' })
  @IsEmail({}, { message: 'Please enter a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  @ApiProperty({ example: 'Rajesh Kumar' })
  @IsNotEmpty({ message: 'Name is required' })
  @IsString()
  name: string;

  @ApiProperty({ example: '9876543210' })
  @IsNotEmpty({ message: 'Mobile is required' })
  @IsString()
  mobile: string;

  @ApiPropertyOptional({ type: CustomerShippingAddressDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CustomerShippingAddressDto)
  shippingAddress?: CustomerShippingAddressDto;
}
