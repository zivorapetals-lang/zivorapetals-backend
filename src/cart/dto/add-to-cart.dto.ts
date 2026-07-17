import { IsMongoId, IsNotEmpty, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AddToCartDto {
  @ApiProperty({ example: '60d5ec49f83d2c3f58e4b858', description: 'Product ID' })
  @IsNotEmpty({ message: 'Product ID is required' })
  @IsMongoId({ message: 'Invalid Product ID format' })
  productId: string;

  @ApiProperty({ example: 1, default: 1, description: 'Quantity to add' })
  @IsNotEmpty({ message: 'Quantity is required' })
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}
