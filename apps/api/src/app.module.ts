import { AuthenticationModule, google } from '@nestjs/authentication';
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AuthModule } from './auth/auth.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { HealthModule } from './health/health.module.js';
import { RequestsModule } from './requests/requests.module.js';

@Module({
  imports: [
    ConfigModule.forRoot(),
    DrizzleModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        drizzle,
        connection: config.getOrThrow<string>('DATABASE_URL'),
      }),
    }),
    AuthenticationModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        session: {
          idleTtl: '7d',
          absoluteTtl: '30d',
          trustedOrigins: [config.getOrThrow<string>('WEB_ORIGIN')],
        },
        oidc: {
          callbackUrl: `${config.getOrThrow<string>('API_URL')}/auth/:provider/callback`,
          redirectAfterLogin: config.getOrThrow<string>('WEB_ORIGIN'),
          providers: {
            google: google({
              clientId: config.getOrThrow<string>('GOOGLE_CLIENT_ID'),
              clientSecret: config.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
            }),
          },
        },
      }),
    }),
    AuthModule,
    CustomersModule,
    HealthModule,
    RequestsModule,
  ],
  providers: [{ provide: APP_PIPE, useClass: StandardSchemaValidationPipe }],
})
export class AppModule {}
