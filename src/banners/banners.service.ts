import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Banner } from './schemas/banner.schema';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class BannersService {
  constructor(
    @InjectModel(Banner.name) private readonly bannerModel: Model<Banner>,
    private readonly uploadService: UploadService,
  ) {}

  /**
   * Get all active banners (Public)
   */
  async findAllActive(): Promise<Banner[]> {
    return this.bannerModel.find({ isActive: true }).sort({ createdAt: -1 }).exec();
  }

  /**
   * Get all banners (Admin)
   */
  async findAll(): Promise<Banner[]> {
    return this.bannerModel.find().sort({ createdAt: -1 }).exec();
  }

  /**
   * Get banner by ID
   */
  async findById(id: string): Promise<Banner> {
    const banner = await this.bannerModel.findById(id).exec();
    if (!banner) {
      throw new NotFoundException(`Banner not found`);
    }
    return banner;
  }

  /**
   * Create a banner
   */
  async create(createBannerDto: CreateBannerDto): Promise<Banner> {
    const newBanner = new this.bannerModel(createBannerDto);
    return newBanner.save();
  }

  /**
   * Update a banner
   */
  async update(id: string, updateBannerDto: UpdateBannerDto): Promise<Banner> {
    const banner = await this.findById(id);
    const { image } = updateBannerDto;

    // Clean up replaced image
    if (image !== undefined && banner.image && banner.image !== image) {
      await this.uploadService.deleteFile(banner.image);
    }

    banner.set(updateBannerDto);
    return banner.save();
  }

  /**
   * Delete a banner and its image
   */
  async remove(id: string): Promise<Banner> {
    const banner = await this.findById(id);

    if (banner.image) {
      await this.uploadService.deleteFile(banner.image);
    }

    await this.bannerModel.findByIdAndDelete(id).exec();
    return banner;
  }
}
