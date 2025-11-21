import 'reflect-metadata';
import { DataSource } from 'typeorm';

const isCompiled =
  process.env.NODE_ENV === 'production' || __filename.endsWith('.js');
const ENTITIES_PATH = isCompiled
  ? 'dist/**/*.entity.js'
  : 'src/**/*.entity{.ts,.js}';
const MIGRATIONS_PATH = isCompiled
  ? 'dist/migration/*.js'
  : 'src/migration/*{.ts,.js}';
const SUBSCRIBERS_PATH = isCompiled
  ? 'dist/**/*.subscriber.js'
  : 'src/**/*.subscriber{.ts,.js}';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT as string, 10) || 5432,
  username: process.env.POSTGRES_USER || 'user',
  password: process.env.POSTGRES_PASSWORD || 'password',
  database: process.env.POSTGRES_DB || 'nest_db',

  entities: [ENTITIES_PATH],
  migrations: [MIGRATIONS_PATH],
  subscribers: [SUBSCRIBERS_PATH],

  synchronize: false,

  logging: true,
});
