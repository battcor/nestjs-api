import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';
import { DeleteResult } from 'typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  /**
   * Creates a new product record in the database.
   */
  async createProduct(createProductDto: CreateProductDto): Promise<Product> {
    const newProduct = this.productsRepository.create(createProductDto);

    return this.productsRepository.save(newProduct);
  }

  /**
   * Finds a product by ID, updates its fields, and saves the changes.
   */
  async updateProduct(
    id: number,
    updateData: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.productsRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found.`);
    }

    Object.assign(product, updateData);

    return this.productsRepository.save(product);
  }

  /**
   * Deletes a product by ID. Throws NotFoundException if no product is deleted.
   */
  async deleteProduct(id: number): Promise<void> {
    const result: DeleteResult = await this.productsRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(
        `Product with ID ${id} not found and could not be deleted.`,
      );
    }
  }

  async searchProducts(searchDto: SearchProductDto): Promise<{
    products: Product[];
    total: number;
    page: number;
    limit: number;
  }> {
    const q = searchDto.q;
    const page = searchDto.page ?? 1;
    const limit = searchDto.limit ?? 10;

    const skip = (page - 1) * limit;

    const queryBuilder = this.productsRepository.createQueryBuilder('product');

    if (q) {
      queryBuilder.where(
        'product.name ILIKE :search OR product.description ILIKE :search',
        { search: `%${q}%` },
      );
    }

    const total = await queryBuilder.getCount();

    const products = await queryBuilder
      .take(limit)
      .skip(skip)
      .orderBy('product.id', 'ASC')
      .getMany();

    return {
      products,
      total,
      page,
      limit,
    };
  }
}
