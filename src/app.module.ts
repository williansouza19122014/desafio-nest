import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createConnection, RowDataPacket } from 'mysql2/promise';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { User } from './user/entities/user.entity';
import { UserModule } from './user/user.module';

type TableCount = RowDataPacket & { count: string | number };

async function ensureDatabaseExists(config: ConfigService) {
  const host = config.get<string>('DB_HOST', 'localhost');
  const port = Number(config.get<number>('DB_PORT', 3306));
  const username = config.get<string>('DB_USERNAME', 'root');
  const password = config.get<string>('DB_PASSWORD', '');
  const database = config.get<string>('DB_DATABASE', 'desafio_nest');

  const connection = await createConnection({
    host,
    port,
    user: username,
    password,
  });

  try {
    await connection.query('CREATE DATABASE IF NOT EXISTS ??', [database]);
    const [rows] = await connection.query<TableCount[]>(
      'SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ?',
      [database],
    );
    const tableCount = Number(rows?.[0]?.count ?? 0);
    return tableCount === 0;
  } finally {
    await connection.end();
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const shouldSync = config.get<string>('DB_SYNC', 'true') === 'true';
        const isFreshDatabase = await ensureDatabaseExists(config);
        return {
          type: 'mysql',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: Number(config.get<number>('DB_PORT', 3306)),
          username: config.get<string>('DB_USERNAME', 'root'),
          password: config.get<string>('DB_PASSWORD', ''),
          database: config.get<string>('DB_DATABASE', 'desafio_nest'),
          entities: [User],
          synchronize: shouldSync && isFreshDatabase,
          logging: false,
        };
      },
    }),
    UserModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
