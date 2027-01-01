import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, Post } from '@nestjs/common';
import type { User } from '../db/schema.js';
import {
  type CreateCustomer,
  createCustomerSchema,
} from './create-customer.schema.js';
import { CustomersService } from './customers.service.js';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  create(
    @CurrentUser() user: User,
    @Body({ schema: createCustomerSchema }) customer: CreateCustomer,
  ) {
    return this.customersService.create(user.id, customer);
  }

  @Get()
  list(@CurrentUser() user: User) {
    return this.customersService.list(user.id);
  }
}
