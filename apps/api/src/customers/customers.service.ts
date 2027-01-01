import { Injectable } from '@nestjs/common';
import type { CreateCustomer } from './create-customer.schema.js';
import { CustomersRepository } from './customers.repository.js';

@Injectable()
export class CustomersService {
  constructor(private readonly customersRepository: CustomersRepository) {}

  create(userId: string, customer: CreateCustomer) {
    return this.customersRepository.create(userId, customer);
  }

  list(userId: string) {
    return this.customersRepository.findByUser(userId);
  }

  findOne(userId: string, id: string) {
    return this.customersRepository.findOne(userId, id);
  }
}
