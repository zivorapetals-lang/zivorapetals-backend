import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TestimonialsService } from './testimonials.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Testimonials')
@Controller('api')
export class TestimonialsController {
  constructor(private readonly testimonialsService: TestimonialsService) {}

  // --- Customer / Public APIs ---

  @ApiOperation({ summary: 'Get all customer testimonials/reviews (Public)' })
  @ApiResponse({ status: 200, description: 'Testimonials retrieved successfully' })
  @Get('testimonials')
  async getTestimonials() {
    return this.testimonialsService.findAll();
  }

  // --- Admin / Protected APIs ---

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get testimonial by ID (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Testimonial details retrieved' })
  @ApiResponse({ status: 404, description: 'Testimonial not found' })
  @Get('admin/testimonials/:id')
  async getTestimonialById(@Param('id') id: string) {
    return this.testimonialsService.findById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new customer review (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Testimonial created successfully' })
  @Post('admin/testimonials')
  async createTestimonial(@Body() createTestimonialDto: CreateTestimonialDto) {
    return this.testimonialsService.create(createTestimonialDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update an existing testimonial (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Testimonial updated successfully' })
  @ApiResponse({ status: 404, description: 'Testimonial not found' })
  @Put('admin/testimonials/:id')
  async updateTestimonial(
    @Param('id') id: string,
    @Body() updateTestimonialDto: UpdateTestimonialDto,
  ) {
    return this.testimonialsService.update(id, updateTestimonialDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a testimonial review (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Testimonial deleted successfully' })
  @ApiResponse({ status: 404, description: 'Testimonial not found' })
  @Delete('admin/testimonials/:id')
  async deleteTestimonial(@Param('id') id: string) {
    return this.testimonialsService.remove(id);
  }
}
