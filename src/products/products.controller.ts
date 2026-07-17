import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Products')
@Controller('api')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // --- Customer / Public APIs ---

  @ApiOperation({ summary: 'Get all active products with filters, sorting, and pagination (Public)' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  @Get('products')
  async getActiveProducts(@Query() query: GetProductsQueryDto) {
    return this.productsService.findAllActive(query);
  }

  @ApiOperation({ summary: 'Get active product details by slug (Public)' })
  @ApiResponse({ status: 200, description: 'Product details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @Get('products/:slug')
  async getProductBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  // --- Admin / Protected APIs ---

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all products (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  @Get('admin/products')
  async getAllProductsAdmin(@Query() query: GetProductsQueryDto) {
    return this.productsService.findAllAdmin(query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get product details by ID (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Product details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @Get('admin/products/:id')
  async getProductByIdAdmin(@Param('id') id: string) {
    return this.productsService.findById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new product (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid inputs' })
  @ApiResponse({ status: 409, description: 'Duplicate SKU or slug' })
  @Post('admin/products')
  async createProduct(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update an existing product (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Product updated successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @Put('admin/products/:id')
  async updateProduct(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a product (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Product deleted successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @Delete('admin/products/:id')
  async deleteProduct(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
