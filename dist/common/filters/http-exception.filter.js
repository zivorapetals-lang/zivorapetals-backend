"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new common_1.Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let error = 'Internal Server Error';
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const resContent = exception.getResponse();
            message = resContent.message || exception.message;
            error = resContent.error || exception.name;
        }
        else if (exception.name === 'ValidationError') {
            status = common_1.HttpStatus.BAD_REQUEST;
            error = 'Bad Request';
            message = Object.values(exception.errors).map((err) => err.message);
        }
        else if (exception.name === 'CastError') {
            status = common_1.HttpStatus.BAD_REQUEST;
            error = 'Bad Request';
            message = `Invalid format for field ${exception.path}: ${exception.value}`;
        }
        else if (exception.code === 11000) {
            status = common_1.HttpStatus.CONFLICT;
            error = 'Conflict';
            const field = Object.keys(exception.keyValue || {})[0];
            message = field
                ? `A record with this ${field} already exists.`
                : 'Duplicate key error';
        }
        else {
            this.logger.error(`Unhandled Exception at path ${request.url}: ${exception.message || exception}`, exception.stack);
            message = exception.message || 'An unexpected error occurred';
        }
        response.status(status).json({
            success: false,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            error,
            message: Array.isArray(message) ? message : [message],
        });
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map