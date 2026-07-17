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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsSchema = exports.Settings = exports.SocialMediaLinks = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let SocialMediaLinks = class SocialMediaLinks {
    facebook;
    instagram;
    twitter;
    youtube;
};
exports.SocialMediaLinks = SocialMediaLinks;
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], SocialMediaLinks.prototype, "facebook", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], SocialMediaLinks.prototype, "instagram", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], SocialMediaLinks.prototype, "twitter", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], SocialMediaLinks.prototype, "youtube", void 0);
exports.SocialMediaLinks = SocialMediaLinks = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], SocialMediaLinks);
let Settings = class Settings extends mongoose_2.Document {
    companyName;
    companyLogo;
    upiId;
    upiQrCode;
    contactNumber;
    email;
    address;
    socialMediaLinks;
};
exports.Settings = Settings;
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 'Zivora Petals' }),
    __metadata("design:type", String)
], Settings.prototype, "companyName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], Settings.prototype, "companyLogo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 'zivorapetals@okaxis' }),
    __metadata("design:type", String)
], Settings.prototype, "upiId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], Settings.prototype, "upiQrCode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: '9999999999' }),
    __metadata("design:type", String)
], Settings.prototype, "contactNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 'contact@zivorapetals.com' }),
    __metadata("design:type", String)
], Settings.prototype, "email", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 'Zivora Petals Store, India' }),
    __metadata("design:type", String)
], Settings.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: SocialMediaLinks, default: {} }),
    __metadata("design:type", SocialMediaLinks)
], Settings.prototype, "socialMediaLinks", void 0);
exports.Settings = Settings = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Settings);
exports.SettingsSchema = mongoose_1.SchemaFactory.createForClass(Settings);
//# sourceMappingURL=settings.schema.js.map