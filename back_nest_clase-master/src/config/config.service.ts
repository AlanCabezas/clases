import { Injectable } from '@nestjs/common';
import { parse } from 'dotenv';
import * as fs from 'fs';
import { resolve } from 'path';

@Injectable()
export class ConfigService {
  private readonly envConfig: { [key: string]: string };

  constructor() {
    const env = process.env.NODE_ENV || 'development';
    const fileEnv = env === 'production' ? 'production' : 'development';
    const envFilePath = resolve(process.cwd(), `.env.${fileEnv}`);
    if (!fs.existsSync(envFilePath)) {
      throw new Error(`No se encontró el archivo de configuración: ${envFilePath}`);
    }

    this.envConfig = parse(fs.readFileSync(envFilePath));
    const requiredKeys = ['HOST', 'PORT_BD', 'USERNAME', 'PASSWORD', 'DATABASE', 'SECRET_JWT'];
    const missingKeys = requiredKeys.filter((key) => !this.envConfig[key]?.trim());
    if (missingKeys.length > 0) {
      throw new Error(
        `Faltan variables requeridas en ${envFilePath}: ${missingKeys.join(', ')}`,
      );
    }
  }

  get(key: string): string {
    return this.envConfig[key];
  }

  getOptional(key: string): string | undefined {
    return this.envConfig[key]?.trim() || undefined;
  }
}
