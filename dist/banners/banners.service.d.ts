import { Model } from 'mongoose';
import { Banner } from './schemas/banner.schema';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { UploadService } from '../upload/upload.service';
export declare class BannersService {
    private readonly bannerModel;
    private readonly uploadService;
    constructor(bannerModel: Model<Banner>, uploadService: UploadService);
    findAllActive(): Promise<Banner[]>;
    findAll(): Promise<Banner[]>;
    findById(id: string): Promise<Banner>;
    create(createBannerDto: CreateBannerDto): Promise<Banner>;
    update(id: string, updateBannerDto: UpdateBannerDto): Promise<Banner>;
    remove(id: string): Promise<Banner>;
}
