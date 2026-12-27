import { Public, TokenService } from '@nestjs/authentication';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { googleLoginSchema, type GoogleLoginDto } from './auth.schemas.js';
import { GoogleTokenVerifier } from './google-token.verifier.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly googleTokenVerifier: GoogleTokenVerifier,
    private readonly usersService: UsersService,
    private readonly tokenService: TokenService,
  ) {}

  @Post('google')
  @HttpCode(200)
  async google(@Body({ schema: googleLoginSchema }) body: GoogleLoginDto) {
    const account = await this.googleTokenVerifier.verify(body.credential);
    const user = await this.usersService.findOrCreate(account);
    return this.tokenService.issue(user.id);
  }
}
