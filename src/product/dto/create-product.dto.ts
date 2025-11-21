import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    example: 'Wireless Mechanical Keyboard',
    description: 'The name of the product.',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    example: 'High-performance laptop with 32GB RAM and 1TB SSD.',
    description: 'The description of the product.',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: 129.99,
    description: 'The price of the product.',
    required: true,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    example: 'Electronics',
    description: 'Product category.',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  category?: string;
}
