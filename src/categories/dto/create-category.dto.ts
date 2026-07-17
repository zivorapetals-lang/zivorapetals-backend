import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Return Gifts for Kids', description: 'Category name' })
  @IsNotEmpty({ message: 'Category name is required' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'return-gifts-for-kids', description: 'URL-friendly slug (auto-generated from name if not provided)' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: '/uploads/products/image-123.jpg', description: 'Category representative image URL' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ example: 'A collection of special return gifts suitable for children birthday parties', description: 'Category description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: true, description: 'Visibility status of the category' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @ApiPropertyOptional({ default: 0, description: 'Display order in frontend layouts' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  displayOrder?: number = 0;
}
