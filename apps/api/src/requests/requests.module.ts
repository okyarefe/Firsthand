import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CustomersModule } from '../customers/customers.module.js';
import { LinkCodesService } from './link-codes.service.js';
import { RequestsController } from './requests.controller.js';
import { RequestsRepository } from './requests.repository.js';
import { RequestsService } from './requests.service.js';

@Module({
  imports: [ConfigModule, CustomersModule],
  controllers: [RequestsController],
  providers: [LinkCodesService, RequestsRepository, RequestsService],
})
export class RequestsModule {}
