export declare class UploadController {
    uploadProductImage(file: Express.Multer.File): {
        url: string;
        originalname: string;
        size: number;
    };
    uploadProductImages(files: Express.Multer.File[]): {
        url: string;
        originalname: string;
        size: number;
    }[];
    uploadBannerImage(file: Express.Multer.File): {
        url: string;
        originalname: string;
        size: number;
    };
    uploadTestimonialImage(file: Express.Multer.File): {
        url: string;
        originalname: string;
        size: number;
    };
    uploadLogo(file: Express.Multer.File): {
        url: string;
        originalname: string;
        size: number;
    };
    uploadPaymentScreenshot(file: Express.Multer.File): {
        url: string;
        originalname: string;
        size: number;
    };
}
