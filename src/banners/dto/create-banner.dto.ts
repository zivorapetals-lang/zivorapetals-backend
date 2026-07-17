import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBannerDto {
  @ApiProperty({ example: 'Grand Festive Sale 50% Off', description: 'Banner title' })
  @IsNotEmpty({ message: 'Banner title is required' })
  @IsString()
  title: string;

  @ApiProperty({ example: '/uploads/banners/banner-123.jpg', description: 'Banner image path' })
  @IsNotEmpty({ message: 'Banner image path is required' })
  @IsString()
  image: string;

  @ApiPropertyOptional({ example: 'https://zivora.com/categories/festive', description: 'Redirect URL on banner click' })
  @IsOptional()
  @IsString()
  redirectLink?: string = '';

  @ApiPropertyOptional({ default: true, description: 'Visibility status of the banner' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}
