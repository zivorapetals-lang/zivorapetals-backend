import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Settings } from './schemas/settings.schema';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService implements OnModuleInit {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    @InjectModel(Settings.name) private readonly settingsModel: Model<Settings>,
  ) {}

  async onModuleInit() {
    await this.seedDefaultSettings();
    await this.updateExistingSettingsBranding();
  }

  private async updateExistingSettingsBranding() {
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

  private async seedDefaultSettings() {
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

  /**
   * Retrieves the current settings document.
   */
  async getSettings(): Promise<Settings> {
    const settings = await this.settingsModel.findOne().exec();
    if (!settings) {
      // Fallback in case document was deleted manually
      const fallback = new this.settingsModel({});
      return fallback.save();
    }
    return settings;
  }

  /**
   * Updates the settings document. Creates it if missing.
   */
  async updateSettings(updateSettingsDto: UpdateSettingsDto): Promise<Settings> {
    let settings = await this.settingsModel.findOne().exec();
    if (!settings) {
      settings = new this.settingsModel(updateSettingsDto);
    } else {
      settings.set(updateSettingsDto);
    }
    return settings.save();
  }
}
