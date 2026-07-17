import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  /**
   * Deletes a file from local storage if it exists.
   * Useful when products, categories, or testimonials are deleted or updated.
   * @param fileUrl The relative database URL of the file (e.g., '/uploads/products/xyz.jpg')
   */
  async deleteFile(fileUrl: string): Promise<boolean> {
    if (!fileUrl) return false;

    // Convert relative URL back to local path
    // '/uploads/products/xyz.jpg' -> 'uploads/products/xyz.jpg'
    const relativePath = fileUrl.startsWith('/') ? fileUrl.substring(1) : fileUrl;
    const absolutePath = path.resolve(process.cwd(), relativePath);

    try {
      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
        return true;
      }
      return false;
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete local file at path ${absolutePath}: ${error.message}`,
      );
    }
  }
}
