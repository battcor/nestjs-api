import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255, nullable: false })
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('numeric', { precision: 10, scale: 2, nullable: false })
  price: number;

  @Column({ length: 100, nullable: true })
  category: string;
}
