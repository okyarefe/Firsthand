import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { GoogleTokenVerifier } from './google-token.verifier.js';
import { JwtAuth } from './jwt-auth.provider.js';

@Module({
  imports: [ConfigModule, UsersModule],
  controllers: [AuthController],
  providers: [JwtAuth, GoogleTokenVerifier],
})
export class AuthModule {}
