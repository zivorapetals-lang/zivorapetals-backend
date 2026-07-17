import { IsString, IsNotEmpty, IsOptional, IsEmail, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CustomerDetailsDto {
  @ApiProperty({ example: 'Rajesh Kumar' })
  @IsNotEmpty({ message: 'Customer name is required' })
  @IsString()
  name: string;

  @ApiProperty({ example: '9876543210' })
  @IsNotEmpty({ message: 'Mobile number is required' })
  @IsString()
  mobile: string;

  @ApiPropertyOptional({ example: 'rajesh@example.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Invalid email format' })
  email?: string;
}

class ShippingAddressDto {
  @ApiProperty({ example: 'Flat 101, Rose Villa' })
  @IsNotEmpty({ message: 'Address Line 1 is required' })
  @IsString()
  addressLine1: string;

  @ApiPropertyOptional({ example: 'G.N. Chetty Road, T. Nagar' })
  @IsOptional()
  @IsString()
  addressLine2?: string;

  @ApiProperty({ example: 'Chennai' })
  @IsNotEmpty({ message: 'City is required' })
  @IsString()
  city: string;

  @ApiProperty({ example: 'Tamil Nadu' })
  @IsNotEmpty({ message: 'State is required' })
  @IsString()
  state: string;

  @ApiProperty({ example: '600017' })
  @IsNotEmpty({ message: 'Pincode is required' })
  @IsString()
  pincode: string;

  @ApiPropertyOptional({ example: 'Near Joyalukkas Jewelers' })
  @IsOptional()
  @IsString()
  landmark?: string;
}

export class CheckoutDto {
  @ApiProperty({ type: CustomerDetailsDto })
  @ValidateNested()
  @Type(() => CustomerDetailsDto)
  customerDetails: CustomerDetailsDto;

  @ApiProperty({ type: ShippingAddressDto })
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress: ShippingAddressDto;

  @ApiPropertyOptional({ example: 'Please pack securely.' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    example: '/uploads/screenshots/file-1721010100.jpg',
    description: 'Path of the uploaded manual UPI screenshot',
  })
  @IsNotEmpty({ message: 'Payment screenshot is required' })
  @IsString()
  paymentScreenshot: string;
}
