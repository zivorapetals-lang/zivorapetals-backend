import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Banners')
@Controller('api')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  // --- Customer / Public APIs ---

  @ApiOperation({ summary: 'Get all active banners for homepage carousel (Public)' })
  @ApiResponse({ status: 200, description: 'Active banners retrieved' })
  @Get('banners')
  async getActiveBanners() {
    return this.bannersService.findAllActive();
  }

  // --- Admin / Protected APIs ---

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all banners including inactive ones (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Banners retrieved' })
  @Get('admin/banners')
  async getAllBannersAdmin() {
    return this.bannersService.findAll();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get banner by ID (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Banner retrieved' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @Get('admin/banners/:id')
  async getBannerById(@Param('id') id: string) {
    return this.bannersService.findById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new banner advertisement (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Banner created successfully' })
  @Post('admin/banners')
  async createBanner(@Body() createBannerDto: CreateBannerDto) {
    return this.bannersService.create(createBannerDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update an existing banner (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Banner updated successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @Put('admin/banners/:id')
  async updateBanner(
    @Param('id') id: string,
    @Body() updateBannerDto: UpdateBannerDto,
  ) {
    return this.bannersService.update(id, updateBannerDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a banner (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Banner deleted successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @Delete('admin/banners/:id')
  async deleteBanner(@Param('id') id: string) {
    return this.bannersService.remove(id);
  }
}
