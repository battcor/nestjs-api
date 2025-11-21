import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
  HttpStatus,
  Res,
  Patch,
  Param,
  ParseIntPipe,
  Delete,
  HttpCode,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import type { Product } from './product.entity';
import type { Response } from 'express';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

export class JwtAuthGuard extends AuthGuard('jwt') {}

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Products')
@ApiBearerAuth('JWT-auth')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.AUDITOR, UserRole.BASIC)
  @ApiOperation({
    summary: 'Create a new product (Requires Basic/Auditor/Admin role)',
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ status: 201, description: 'Product created successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Insufficient Role)' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async addProduct(
    @Body() createProductDto: CreateProductDto,
    @Res() res: Response,
  ): Promise<void> {
    const newProduct: Product =
      await this.productService.createProduct(createProductDto);

    res.status(HttpStatus.CREATED).json({
      message: 'Product successfully added',
      product: newProduct,
    });
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a product by ID (Requires Admin or Auditor role)',
  })
  @ApiResponse({ status: 200, description: 'Product updated successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Insufficient Role)' })
  @Roles(UserRole.ADMIN, UserRole.AUDITOR)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,

    @Body() updateData: UpdateProductDto,
  ): Promise<Product> {
    return this.productService.updateProduct(id, updateData);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a product by ID (Requires Admin role)' })
  @ApiResponse({ status: 204, description: 'Product deleted successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Insufficient Role)' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProduct(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.productService.deleteProduct(id);
  }

  @Get()
  @ApiOperation({ summary: 'Search and paginate products (Requires login)' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully.' })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,

      forbidNonWhitelisted: false,
    }),
  )
  async searchProducts(@Query() searchDto: SearchProductDto) {
    return this.productService.searchProducts(searchDto);
  }
}
