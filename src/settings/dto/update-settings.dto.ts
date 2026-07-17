import { IsString, IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SocialMediaLinksDto {
  @ApiPropertyOptional({ example: 'https://facebook.com/zivora' })
  @IsOptional()
  @IsString()
  facebook?: string;

  @ApiPropertyOptional({ example: 'https://instagram.com/zivora' })
  @IsOptional()
  @IsString()
  instagram?: string;

  @ApiPropertyOptional({ example: 'https://twitter.com/zivora' })
  @IsOptional()
  @IsString()
  twitter?: string;

  @ApiPropertyOptional({ example: 'https://youtube.com/zivora' })
  @IsOptional()
  @IsString()
  youtube?: string;
}

export class UpdateSettingsDto {
  @ApiProperty({ example: 'Zivora Return Gifts' })
  @IsNotEmpty()
  @IsString()
  companyName: string;

  @ApiPropertyOptional({ example: '/uploads/settings/logo-123.png' })
  @IsOptional()
  @IsString()
  companyLogo?: string;

  @ApiProperty({ example: 'zivora@okaxis' })
  @IsNotEmpty()
  @IsString()
  upiId: string;

  @ApiPropertyOptional({ example: '/uploads/settings/qr-123.png' })
  @IsOptional()
  @IsString()
  upiQrCode?: string;

  @ApiProperty({ example: '+91 99999 99999' })
  @IsNotEmpty()
  @IsString()
  contactNumber: string;

  @ApiProperty({ example: 'contact@zivoragifts.com' })
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty({ example: '123, Gift Bazaar Street, Chennai, India' })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiPropertyOptional({ type: SocialMediaLinksDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => SocialMediaLinksDto)
  socialMediaLinks?: SocialMediaLinksDto;
}
