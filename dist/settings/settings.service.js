"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SettingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const settings_schema_1 = require("./schemas/settings.schema");
let SettingsService = SettingsService_1 = class SettingsService {
    settingsModel;
    logger = new common_1.Logger(SettingsService_1.name);
    constructor(settingsModel) {
        this.settingsModel = settingsModel;
    }
    async onModuleInit() {
        await this.seedDefaultSettings();
        await this.updateExistingSettingsBranding();
    }
    async updateExistingSettingsBranding() {
        const settings = await this.settingsModel.findOne().exec();
        if (settings) {
            let updated = false;
            if (settings.companyName.includes('Private Limited') || settings.companyName === 'Zivora Return Gifts') {
                settings.companyName = 'Zivora Petals';
                updated = true;
            }
            if (settings.email === 'info@zivora.com' || settings.email === 'contact@zivora.com') {
                settings.email = 'info@zivorapetals.com';
                updated = true;
            }
            if (settings.upiId === 'zivora@okaxis' || settings.upiId === 'upi@zivora') {
                settings.upiId = 'zivorapetals@okaxis';
                updated = true;
            }
            if (settings.address.includes('Zivora Return Gifts') || settings.address.includes('Zivora Store')) {
                settings.address = 'Zivora Petals, Main Road, Chennai, Tamil Nadu - 600001';
                updated = true;
            }
            if (updated) {
                await settings.save();
                this.logger.log('Existing settings document updated to Zivora Petals branding.');
            }
        }
    }
    async seedDefaultSettings() {
        const settings = await this.settingsModel.findOne().exec();
        if (!settings) {
            this.logger.log('No settings document found. Seeding default configurations...');
            const defaultSettings = new this.settingsModel({
                companyName: 'Zivora Petals',
                companyLogo: '',
                upiId: 'zivora@okaxis',
                upiQrCode: '',
                contactNumber: '+91 99999 88888',
                email: 'info@zivorapetals.com',
                address: 'Zivora Petals Return Gifts, Main Road, Chennai, Tamil Nadu - 600001',
                socialMediaLinks: {
                    facebook: 'https://facebook.com/zivorapetals',
                    instagram: 'https://instagram.com/zivorapetals',
                    twitter: 'https://twitter.com/zivorapetals',
                    youtube: 'https://youtube.com/zivorapetals',
                },
            });
            await defaultSettings.save();
            this.logger.log('Default settings document seeded successfully.');
        }
    }
    async getSettings() {
        const settings = await this.settingsModel.findOne().exec();
        if (!settings) {
            const fallback = new this.settingsModel({});
            return fallback.save();
        }
        return settings;
    }
    async updateSettings(updateSettingsDto) {
        let settings = await this.settingsModel.findOne().exec();
        if (!settings) {
            settings = new this.settingsModel(updateSettingsDto);
        }
        else {
            settings.set(updateSettingsDto);
        }
        return settings.save();
    }
};
exports.SettingsService = SettingsService;
exports.SettingsService = SettingsService = SettingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(settings_schema_1.Settings.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], SettingsService);
//# sourceMappingURL=settings.service.js.map