export declare class SocialMediaLinksDto {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
}
export declare class UpdateSettingsDto {
    companyName: string;
    companyLogo?: string;
    upiId: string;
    upiQrCode?: string;
    contactNumber: string;
    email: string;
    address: string;
    socialMediaLinks?: SocialMediaLinksDto;
}
