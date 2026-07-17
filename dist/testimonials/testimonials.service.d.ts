import { Model } from 'mongoose';
import { Testimonial } from './schemas/testimonial.schema';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { UploadService } from '../upload/upload.service';
export declare class TestimonialsService {
    private readonly testimonialModel;
    private readonly uploadService;
    constructor(testimonialModel: Model<Testimonial>, uploadService: UploadService);
    findAll(): Promise<Testimonial[]>;
    findById(id: string): Promise<Testimonial>;
    create(createTestimonialDto: CreateTestimonialDto): Promise<Testimonial>;
    update(id: string, updateTestimonialDto: UpdateTestimonialDto): Promise<Testimonial>;
    remove(id: string): Promise<Testimonial>;
}
