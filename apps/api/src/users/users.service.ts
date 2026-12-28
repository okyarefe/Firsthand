import { Injectable } from '@nestjs/common';
import { type ExternalAccount, UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  findById(id: string) {
    return this.usersRepository.findById(id);
  }

  findOrCreate(account: ExternalAccount) {
    return this.usersRepository.upsertByProvider(account);
  }
}
