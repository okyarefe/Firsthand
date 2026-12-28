import {
  AuthenticationRegistry,
  OidcAccountResolver,
  type OAuthTokens,
  type OidcProfile,
  type OidcResolveContext,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';

// Every provider (Google, later GitHub) ends here with the same profile format.
@Injectable()
export class AccountResolver extends OidcAccountResolver {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('oidc', this);
  }

  // Returning null refuses the login.
  async resolveUser(
    profile: OidcProfile,
    _tokens: OAuthTokens,
    { linkTo }: OidcResolveContext,
  ) {
    if (linkTo || !profile.email || !profile.emailVerified) return null;

    return this.usersService.findOrCreate({
      provider: profile.provider,
      providerId: profile.subject,
      email: profile.email,
      name: profile.name ?? profile.email,
    });
  }
}
