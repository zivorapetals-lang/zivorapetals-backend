import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { Settings } from './schemas/settings.schema';
import { UpdateSettingsDto } from './dto/update-settings.dto';
export declare class SettingsService implements OnModuleInit {
    private readonly settingsModel;
    private readonly logger;
    constructor(settingsModel: Model<Settings>);
    onModuleInit(): Promise<void>;
    private updateExistingSettingsBranding;
    private seedDefaultSettings;
    getSettings(): Promise<Settings>;
    updateSettings(updateSettingsDto: UpdateSettingsDto): Promise<Settings>;
}
