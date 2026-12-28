import { OidcService, Public, SignInService } from '@nestjs/authentication';
import {
  Controller,
  Get,
  HttpCode,
  HttpException,
  Logger,
  Param,
  Post,
  Query,
  Redirect,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Public()
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly oidcService: OidcService,
    private readonly signInService: SignInService,
    private readonly config: ConfigService,
  ) {}

  @Get(':provider/login')
  @Redirect()
  login(@Param('provider') provider: string) {
    return this.oidcService.start(provider);
  }

  @Get(':provider/callback')
  @Redirect()
  async callback(
    @Param('provider') provider: string,
    @Query() query: Record<string, string>,
  ) {
    try {
      return await this.oidcService.finish(provider, query);
    } catch (error) {
      if (!(error instanceof HttpException)) {
        this.logger.error('Login failed', error);
      }
      return { url: `${this.config.getOrThrow('WEB_ORIGIN')}/?login=failed` };
    }
  }

  @Post('logout')
  @HttpCode(204)
  async logout() {
    await this.signInService.signOut();
  }
}
