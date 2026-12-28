import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AccountResolver } from './account.resolver.js';
import { AuthController } from './auth.controller.js';
import { OidcLoginsRepository } from './oidc-logins.repository.js';
import { SessionAuth } from './session-auth.provider.js';
import { SessionsRepository } from './sessions.repository.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    AccountResolver,
    OidcLoginsRepository,
    SessionAuth,
    SessionsRepository,
  ],
})
export class AuthModule {}
