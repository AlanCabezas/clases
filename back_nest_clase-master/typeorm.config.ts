import { config } from "dotenv"
import { DataSource } from "typeorm";

const env = process.env.NODE_ENV || 'development'

const envResult = config({
  override: true,
  path: `.env.${env}`,
})

if (envResult.error) {
  throw new Error(`No se pudo cargar .env.${env}: ${envResult.error.message}`);
}

const requiredKeys = ['HOST', 'PORT_BD', 'USERNAME', 'PASSWORD', 'DATABASE'];
const missingKeys = requiredKeys.filter((key) => !process.env[key]?.trim());
if (missingKeys.length > 0) {
  throw new Error(`Faltan variables requeridas en .env.${env}: ${missingKeys.join(', ')}`);
}

export default new DataSource({
  type: 'postgres',
  host: process.env.HOST,
  port: +(process.env.PORT_BD || 5432),
  username: process.env.USERNAME,
  password: process.env.PASSWORD,
  database: process.env.DATABASE,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migration/*.ts']
});