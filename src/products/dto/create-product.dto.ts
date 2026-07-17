import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  IsBoolean,
  IsArray,
  IsMongoId,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: '60d5ec49f83d2c3f58e4b858', description: 'MongoDB ObjectId of Category' })
  @IsNotEmpty({ message: 'Category ID is required' })
  @IsMongoId({ message: 'Invalid Category ID format' })
  categoryId: string;

  @ApiProperty({ example: 'Handmade Wooden Jewelry Box', description: 'Product name' })
  @IsNotEmpty({ message: 'Product name is required' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'handmade-wooden-jewelry-box', description: 'Unique slug (auto-generated if not specified)' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: 'Beautiful handmade box made from premium teak wood.' })
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional({ example: 'This teak wood jewelry box features brass inlays and a velvet-lined interior.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 499, description: 'Product original price' })
  @IsNotEmpty({ message: 'Price is required' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 399, description: 'Product discount price (if applicable)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @ApiProperty({ example: 50, description: 'Available stock quantity' })
  @IsNotEmpty({ message: 'Stock is required' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 'ZIV-WOOD-BOX-001', description: 'Unique stock keeping unit code' })
  @IsNotEmpty({ message: 'SKU is required' })
  @IsString()
  sku: string;

  @ApiPropertyOptional({ example: '/uploads/products/thumbnail-123.jpg' })
  @IsOptional()
  @IsString()
  thumbnail?: string;

  @ApiPropertyOptional({ example: ['/uploads/products/image1-123.jpg'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[] = [];

  @ApiPropertyOptional({ example: ['wooden', 'gifts', 'jewelry'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[] = [];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  featured?: boolean = false;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  bestSeller?: boolean = false;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  newArrival?: boolean = false;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}
