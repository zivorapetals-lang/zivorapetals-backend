import { TestimonialsService } from './testimonials.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
export declare class TestimonialsController {
    private readonly testimonialsService;
    constructor(testimonialsService: TestimonialsService);
    getTestimonials(): Promise<import("./schemas/testimonial.schema").Testimonial[]>;
    getTestimonialById(id: string): Promise<import("./schemas/testimonial.schema").Testimonial>;
    createTestimonial(createTestimonialDto: CreateTestimonialDto): Promise<import("./schemas/testimonial.schema").Testimonial>;
    updateTestimonial(id: string, updateTestimonialDto: UpdateTestimonialDto): Promise<import("./schemas/testimonial.schema").Testimonial>;
    deleteTestimonial(id: string): Promise<import("./schemas/testimonial.schema").Testimonial>;
}
