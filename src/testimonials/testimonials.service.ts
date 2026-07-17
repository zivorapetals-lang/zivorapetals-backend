import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Testimonial } from './schemas/testimonial.schema';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class TestimonialsService {
  constructor(
    @InjectModel(Testimonial.name)
    private readonly testimonialModel: Model<Testimonial>,
    private readonly uploadService: UploadService,
  ) {}

  /**
   * Get all testimonials (Public)
   */
  async findAll(): Promise<Testimonial[]> {
    return this.testimonialModel.find().sort({ createdAt: -1 }).exec();
  }

  /**
   * Find testimonial by ID
   */
  async findById(id: string): Promise<Testimonial> {
    const testimonial = await this.testimonialModel.findById(id).exec();
    if (!testimonial) {
      throw new NotFoundException(`Testimonial not found`);
    }
    return testimonial;
  }

  /**
   * Create a testimonial
   */
  async create(
    createTestimonialDto: CreateTestimonialDto,
  ): Promise<Testimonial> {
    const newTestimonial = new this.testimonialModel(createTestimonialDto);
    return newTestimonial.save();
  }

  /**
   * Update a testimonial
   */
  async update(
    id: string,
    updateTestimonialDto: UpdateTestimonialDto,
  ): Promise<Testimonial> {
    const testimonial = await this.findById(id);
    const { image } = updateTestimonialDto;

    // Clean up replaced image
    if (image !== undefined && testimonial.image && testimonial.image !== image) {
      await this.uploadService.deleteFile(testimonial.image);
    }

    testimonial.set(updateTestimonialDto);
    return testimonial.save();
  }

  /**
   * Delete a testimonial and clean up its image file
   */
  async remove(id: string): Promise<Testimonial> {
    const testimonial = await this.findById(id);

    if (testimonial.image) {
      await this.uploadService.deleteFile(testimonial.image);
    }

    await this.testimonialModel.findByIdAndDelete(id).exec();
    return testimonial;
  }
}
