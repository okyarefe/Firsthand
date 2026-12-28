import { OidcService, Public, SignInService } from '@nestjs/authentication';
import {
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Redirect,
} from '@nestjs/common';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly oidcService: OidcService,
    private readonly signInService: SignInService,
  ) {}

  // Sends the browser to the provider's login page.
  @Get(':provider/login')
  @Redirect()
  login(@Param('provider') provider: string) {
    return this.oidcService.start(provider);
  }

  // The provider sends the browser back here. Creates the session.
  @Get(':provider/callback')
  @Redirect()
  callback(
    @Param('provider') provider: string,
    @Query() query: Record<string, string>,
  ) {
    return this.oidcService.finish(provider, query);
  }

  // Deletes the session and clears the cookie.
  @Post('logout')
  @HttpCode(204)
  async logout() {
    await this.signInService.signOut();
  }
}
