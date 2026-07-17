import { IsIn, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyPaymentDto {
  @ApiProperty({
    enum: ['Paid', 'Rejected'],
    example: 'Paid',
    description: 'Outcome of the manual UPI payment verification',
  })
  @IsNotEmpty({ message: 'Verification status is required' })
  @IsIn(['Paid', 'Rejected'], { message: 'Status must be Paid or Rejected' })
  status: 'Paid' | 'Rejected';
}
