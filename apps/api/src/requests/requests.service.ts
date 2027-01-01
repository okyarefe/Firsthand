import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CustomersService } from '../customers/customers.service.js';
import type { CreateRequest } from './create-request.schema.js';
import { LinkCodesService } from './link-codes.service.js';
import {
  type RequestDetails,
  RequestsRepository,
} from './requests.repository.js';

@Injectable()
export class RequestsService {
  constructor(
    private readonly customersService: CustomersService,
    private readonly linkCodes: LinkCodesService,
    private readonly requestsRepository: RequestsRepository,
    private readonly config: ConfigService,
  ) {}

  async create(userId: string, { customerId, question }: CreateRequest) {
    const customer = await this.customersService.findOne(userId, customerId);
    if (!customer) throw new NotFoundException('Customer not found');

    const code = this.linkCodes.create();
    const saved = await this.requestsRepository.create({
      customerId,
      codeHash: this.linkCodes.hash(code),
      codeEncrypted: this.linkCodes.encrypt(code),
      question,
    });

    return this.toResponse({
      ...saved.request,
      customer,
      questions: [{ ...saved.question, recordings: [] }],
    });
  }

  async list(userId: string) {
    const found = await this.requestsRepository.findByUser(userId);
    return found.map((request) => this.toResponse(request));
  }

  async setActive(userId: string, id: string, active: boolean) {
    const turnedOffAt = active ? null : new Date();
    const updated = await this.requestsRepository.setTurnedOffAt(
      userId,
      id,
      turnedOffAt,
    );
    if (!updated) throw new NotFoundException('Request not found');
    return updated;
  }

  // Shows the real link instead of the hash and the encrypted code.
  private toResponse(request: RequestDetails) {
    const code = this.linkCodes.decrypt(request.codeEncrypted);
    return {
      id: request.id,
      customer: {
        id: request.customer.id,
        name: request.customer.name,
        company: request.customer.company,
      },
      link: `${this.config.getOrThrow<string>('WEB_ORIGIN')}/r/${code}`,
      turnedOffAt: request.turnedOffAt,
      createdAt: request.createdAt,
      questions: request.questions.map((question) => ({
        id: question.id,
        text: question.text,
        createdAt: question.createdAt,
        recordings: question.recordings,
      })),
    };
  }
}
