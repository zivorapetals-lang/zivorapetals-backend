import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    getSettings(): Promise<import("./schemas/settings.schema").Settings>;
    updateSettings(updateSettingsDto: UpdateSettingsDto): Promise<import("./schemas/settings.schema").Settings>;
}
