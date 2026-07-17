import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response, Request } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resContent: any = exception.getResponse();
      message = resContent.message || exception.message;
      error = resContent.error || exception.name;
    } else if (exception.name === 'ValidationError') {
      // Mongoose validation error
      status = HttpStatus.BAD_REQUEST;
      error = 'Bad Request';
      message = Object.values(exception.errors).map((err: any) => err.message);
    } else if (exception.name === 'CastError') {
      // Mongoose cast error (invalid ID)
      status = HttpStatus.BAD_REQUEST;
      error = 'Bad Request';
      message = `Invalid format for field ${exception.path}: ${exception.value}`;
    } else if (exception.code === 11000) {
      // Mongoose duplicate key error
      status = HttpStatus.CONFLICT;
      error = 'Conflict';
      const field = Object.keys(exception.keyValue || {})[0];
      message = field
        ? `A record with this ${field} already exists.`
        : 'Duplicate key error';
    } else {
      // Unhandled native error
      this.logger.error(
        `Unhandled Exception at path ${request.url}: ${exception.message || exception}`,
        exception.stack,
      );
      message = exception.message || 'An unexpected error occurred';
    }

    // Keep response format consistent
    response.status(status).json({
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      error,
      message: Array.isArray(message) ? message : [message],
    });
  }
}
