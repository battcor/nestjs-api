import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from '../../src/product/product.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from '../../src/product/product.entity';
import { CreateProductDto } from '../../src/product/dto/create-product.dto';
import { UpdateProductDto } from '../../src/product/dto/update-product.dto';
import { NotFoundException } from '@nestjs/common';

describe('ProductService', () => {
  let service: ProductService;

  // --- MOCK PRODUCT DEFINITION ---
  // Define the mock product object FIRST, outside of the mock repository.
  const mockProduct = {
    id: 1,
    name: 'Test Keyboard',
    description: 'A test product.',
    price: 100.0,
    category: 'Electronics',
  };
  // --- END MOCK PRODUCT DEFINITION ---

  // Define the mock query builder object to be returned
  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getCount: jest.fn().mockResolvedValue(1),
    getMany: jest.fn().mockResolvedValue([mockProduct]),
  };

  // --- MOCK REPOSITORY SETUP ---
  // A mock implementation of the TypeORM Repository methods used by the Service
  const mockProductRepository = {
    // Mock methods used in your service
    findOneBy: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };
  // --- END MOCK REPOSITORY SETUP ---

  beforeEach(async () => {
    // 1. Create a testing module
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          // Provide the mock implementation for the Product Repository token
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  // Reset all mocks after each test to ensure isolation
  afterEach(() => {
    jest.clearAllMocks();
  });

  // =========================================================
  // 1. CREATE (POST) TESTS
  // =========================================================

  describe('createProduct', () => {
    it('should successfully create and return a new product', async () => {
      const createDto: CreateProductDto = {
        name: 'New Product',
        description: 'Desc',
        price: 50.0,
        category: 'Tools',
      };
      // Configure mocks: create returns the DTO, save returns the final object
      mockProductRepository.create.mockReturnValue(createDto);
      mockProductRepository.save.mockResolvedValue({ id: 2, ...createDto });

      const result = await service.createProduct(createDto);

      expect(result).toEqual({ id: 2, ...createDto });
      expect(mockProductRepository.create).toHaveBeenCalledWith(createDto);
      expect(mockProductRepository.save).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================
  // 2. SEARCH (GET) TESTS
  // =========================================================

  describe('searchProducts', () => {
    it('should use default page and limit values when they are missing or null in DTO', async () => {
      // Create a DTO that explicitly omits page and limit (or sets them to null/undefined)
      // This simulates the code path where '?? 1' and '?? 10' are executed.
      const searchDto = { q: 'Test' };

      await service.searchProducts(searchDto);

      // Now, assert directly against the captured mockQueryBuilder functions
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);

      // Assert the where clause was called on the captured mock
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'product.name ILIKE :search OR product.description ILIKE :search',
        { search: '%Test%' },
      );
    });

    it('should return paginated results when a query is provided', async () => {
      const searchDto = { q: 'Test', page: 1, limit: 10 };

      const result = await service.searchProducts(searchDto);

      expect(result.total).toBe(1);
      expect(result.products.length).toBe(1);
      // Verify ILIKE was used correctly in the mock query builder
      expect(
        mockProductRepository.createQueryBuilder().where,
      ).toHaveBeenCalledWith(
        'product.name ILIKE :search OR product.description ILIKE :search',
        { search: '%Test%' },
      );
    });

    it('should return all products when no query is provided', async () => {
      const searchDto = { page: 1, limit: 10 };

      await service.searchProducts(searchDto);

      // Verify that 'where' was NOT called when no query is present
      expect(
        mockProductRepository.createQueryBuilder().where,
      ).not.toHaveBeenCalled();
    });
  });

  // =========================================================
  // 3. UPDATE (PATCH) TESTS
  // =========================================================

  describe('updateProduct', () => {
    const updateDto: UpdateProductDto = { price: 150.0 };

    it('should successfully update and return the product', async () => {
      // Setup: findOneBy returns the existing product
      mockProductRepository.findOneBy.mockResolvedValue(mockProduct);
      // Setup: save returns the merged, updated product
      mockProductRepository.save.mockResolvedValue({
        ...mockProduct,
        ...updateDto,
      });

      const result = await service.updateProduct(1, updateDto);

      expect(result.price).toBe(150.0);
      expect(mockProductRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(mockProductRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if product does not exist', async () => {
      // Setup: findOneBy returns null
      mockProductRepository.findOneBy.mockResolvedValue(null);

      await expect(service.updateProduct(99, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // =========================================================
  // 4. DELETE TESTS
  // =========================================================

  describe('deleteProduct', () => {
    it('should successfully delete a product', async () => {
      // Setup: delete returns an object indicating 1 row was affected
      mockProductRepository.delete.mockResolvedValue({ affected: 1 });

      await service.deleteProduct(1);

      expect(mockProductRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException if no product was deleted', async () => {
      // Setup: delete returns an object indicating 0 rows were affected
      mockProductRepository.delete.mockResolvedValue({ affected: 0 });

      await expect(service.deleteProduct(99)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
