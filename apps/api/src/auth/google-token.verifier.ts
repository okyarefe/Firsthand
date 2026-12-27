import { JwksClient, JwtError, JwtVerifier } from '@nestjs/authentication';
import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const GOOGLE_KEYS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

export type GoogleAccount = {
  googleId: string;
  email: string;
  name: string;
};

@Injectable()
export class GoogleTokenVerifier {
  private readonly verifier: JwtVerifier;

  constructor(config: ConfigService) {
    this.verifier = new JwtVerifier({
      jwks: new JwksClient(GOOGLE_KEYS_URL),
      issuer: GOOGLE_ISSUERS,
      audience: config.getOrThrow<string>('GOOGLE_CLIENT_ID'),
      required: ['exp', 'sub'],
      clockTolerance: '30s',
    });
  }

  async verify(idToken: string): Promise<GoogleAccount> {
    const claims = await this.readClaims(idToken);
    const { sub, email, email_verified, name } = claims;

    if (!sub || typeof email !== 'string' || email_verified !== true) {
      throw new UnauthorizedException('Google has not verified this email');
    }
    return {
      googleId: sub,
      email,
      name: typeof name === 'string' ? name : email,
    };
  }

  private async readClaims(idToken: string) {
    try {
      return await this.verifier.verify(idToken);
    } catch (error) {
      if (error instanceof JwtError) {
        throw new UnauthorizedException('Invalid Google token');
      }
      throw new ServiceUnavailableException('Google login is unavailable');
    }
  }
}
