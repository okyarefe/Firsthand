import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { z } from 'zod';
import type { User } from '../db/schema.js';
import {
  type CreateRequest,
  createRequestSchema,
} from './create-request.schema.js';
import { RequestsService } from './requests.service.js';
import {
  type UpdateRequest,
  updateRequestSchema,
} from './update-request.schema.js';

@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  create(
    @CurrentUser() user: User,
    @Body({ schema: createRequestSchema }) request: CreateRequest,
  ) {
    return this.requestsService.create(user.id, request);
  }

  @Get()
  list(@CurrentUser() user: User) {
    return this.requestsService.list(user.id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: User,
    @Param('id', { schema: z.uuid() }) id: string,
    @Body({ schema: updateRequestSchema }) { active }: UpdateRequest,
  ) {
    return this.requestsService.setActive(user.id, id, active);
  }
}
