import { IsString, IsNotEmpty, IsInt, Min, Max, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTestimonialDto {
  @ApiProperty({ example: 'Siddharth R.', description: 'Name of the reviewer' })
  @IsNotEmpty({ message: 'Customer name is required' })
  @IsString()
  customerName: string;

  @ApiProperty({
    example: 'Outstanding quality on the return gift boxes. Handcrafted to perfection. Recommended!',
    description: 'Detailed review content',
  })
  @IsNotEmpty({ message: 'Review content is required' })
  @IsString()
  review: string;

  @ApiProperty({ example: 5, description: 'Star rating from 1 to 5' })
  @IsNotEmpty({ message: 'Rating is required' })
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating cannot exceed 5' })
  rating: number;

  @ApiPropertyOptional({ example: '/uploads/testimonials/sid-123.jpg', description: 'Customer image path' })
  @IsOptional()
  @IsString()
  image?: string = '';
}
