import { IsMongoId, IsNotEmpty, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartQuantityDto {
  @ApiProperty({ example: '60d5ec49f83d2c3f58e4b858', description: 'Product ID' })
  @IsNotEmpty({ message: 'Product ID is required' })
  @IsMongoId({ message: 'Invalid Product ID format' })
  productId: string;

  @ApiProperty({ example: 3, description: 'New quantity set for this product' })
  @IsNotEmpty({ message: 'Quantity is required' })
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}
