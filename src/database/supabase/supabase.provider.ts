import postgres from 'postgres';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/postgres-js';

export const databaseProvider = {
  provide: 'DB',
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const url = config.get<string>('DATABASE_URL');

    if (!url) {
      throw new Error('DATABASE_URL is not defined');
    }

    const client = postgres(url);
    return drizzle(client);
  },
};
