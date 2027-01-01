import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

// The code is the secret part at the end of a link.
@Injectable()
export class LinkCodesService {
  private readonly key: Buffer;

  constructor(config: ConfigService) {
    this.key = Buffer.from(config.getOrThrow<string>('LINK_CODE_KEY'), 'hex');
    if (this.key.length !== 32) {
      throw new Error('LINK_CODE_KEY must be 64 hex characters');
    }
  }

  create() {
    return randomBytes(32).toString('base64url');
  }

  hash(code: string) {
    return createHash('sha256').update(code).digest('hex');
  }

  // The result is iv + tag + locked code. The iv makes every result different,
  // and the tag shows if someone changed it.
  encrypt(code: string) {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, this.key, iv);
    const locked = Buffer.concat([cipher.update(code, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), locked]).toString('base64');
  }

  decrypt(encrypted: string) {
    const data = Buffer.from(encrypted, 'base64');
    const iv = data.subarray(0, IV_LENGTH);
    const tag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const locked = data.subarray(IV_LENGTH + TAG_LENGTH);
    const decipher = createDecipheriv(ALGORITHM, this.key, iv, {
      authTagLength: TAG_LENGTH,
    });
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(locked), decipher.final()]).toString(
      'utf8',
    );
  }
}
