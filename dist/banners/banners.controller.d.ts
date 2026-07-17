import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
export declare class BannersController {
    private readonly bannersService;
    constructor(bannersService: BannersService);
    getActiveBanners(): Promise<import("./schemas/banner.schema").Banner[]>;
    getAllBannersAdmin(): Promise<import("./schemas/banner.schema").Banner[]>;
    getBannerById(id: string): Promise<import("./schemas/banner.schema").Banner>;
    createBanner(createBannerDto: CreateBannerDto): Promise<import("./schemas/banner.schema").Banner>;
    updateBanner(id: string, updateBannerDto: UpdateBannerDto): Promise<import("./schemas/banner.schema").Banner>;
    deleteBanner(id: string): Promise<import("./schemas/banner.schema").Banner>;
}
