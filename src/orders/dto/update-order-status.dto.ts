import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateOrderStatusDto {
  @ApiProperty({
    enum: [
      'Pending',
      'Payment Verification',
      'Confirmed',
      'Processing',
      'Packed',
      'Shipped',
      'Delivered',
      'Cancelled',
    ],
    example: 'Processing',
    description: 'New status for the order',
  })
  @IsNotEmpty({ message: 'Order status is required' })
  @IsIn([
    'Pending',
    'Payment Verification',
    'Confirmed',
    'Processing',
    'Packed',
    'Shipped',
    'Delivered',
    'Cancelled',
  ], { message: 'Invalid order status value' })
  orderStatus: string;

  @ApiPropertyOptional({
    example: 'Customer requested cancellation',
    description: 'Reason for cancellation (optional)',
  })
  @IsOptional()
  @IsString()
  cancellationReason?: string;
}
