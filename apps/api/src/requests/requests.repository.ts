import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, inArray, isNotNull } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { customers, questions, recordings, requests } from '../db/schema.js';

type NewRequest = {
  customerId: string;
  codeHash: string;
  codeEncrypted: string;
  question: string;
};

type Recording = Pick<
  typeof recordings.$inferSelect,
  'id' | 'length' | 'uploadedAt' | 'watchedAt'
>;

type Question = Pick<
  typeof questions.$inferSelect,
  'id' | 'text' | 'createdAt'
> & { recordings: Recording[] };

export type RequestDetails = Pick<
  typeof requests.$inferSelect,
  'id' | 'codeEncrypted' | 'turnedOffAt' | 'createdAt'
> & {
  customer: Pick<typeof customers.$inferSelect, 'id' | 'name' | 'company'>;
  questions: Question[];
};

@Injectable()
export class RequestsRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  // In a transaction, either both rows are saved or neither.
  create({ question: text, ...newRequest }: NewRequest) {
    return this.db.transaction(async (tx) => {
      const [request] = await tx
        .insert(requests)
        .values(newRequest)
        .returning();
      const [question] = await tx
        .insert(questions)
        .values({ requestId: request.id, text })
        .returning();
      return { request, question };
    });
  }

  async findByUser(userId: string): Promise<RequestDetails[]> {
    const foundRequests = await this.db
      .select({
        id: requests.id,
        codeEncrypted: requests.codeEncrypted,
        turnedOffAt: requests.turnedOffAt,
        createdAt: requests.createdAt,
        customer: {
          id: customers.id,
          name: customers.name,
          company: customers.company,
        },
      })
      .from(requests)
      .innerJoin(customers, eq(customers.id, requests.customerId))
      .where(eq(customers.userId, userId))
      .orderBy(desc(requests.createdAt));
    const questionsByRequest = await this.findQuestionsByRequest(userId);

    return foundRequests.map((request) => ({
      ...request,
      questions: questionsByRequest.get(request.id) ?? [],
    }));
  }

  async setTurnedOffAt(userId: string, id: string, turnedOffAt: Date | null) {
    const ownCustomers = this.db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.userId, userId));
    const [updated] = await this.db
      .update(requests)
      .set({ turnedOffAt })
      .where(
        and(eq(requests.id, id), inArray(requests.customerId, ownCustomers)),
      )
      .returning({ id: requests.id, turnedOffAt: requests.turnedOffAt });
    return updated ?? null;
  }

  private async findQuestionsByRequest(userId: string) {
    // One row per recording. A question without recordings still gets one row,
    // where recording is null.
    const rows = await this.db
      .select({
        requestId: questions.requestId,
        id: questions.id,
        text: questions.text,
        createdAt: questions.createdAt,
        recording: {
          id: recordings.id,
          length: recordings.length,
          uploadedAt: recordings.uploadedAt,
          watchedAt: recordings.watchedAt,
        },
      })
      .from(questions)
      .innerJoin(requests, eq(requests.id, questions.requestId))
      .innerJoin(customers, eq(customers.id, requests.customerId))
      .leftJoin(
        recordings,
        and(
          eq(recordings.questionId, questions.id),
          isNotNull(recordings.uploadedAt),
        ),
      )
      .where(eq(customers.userId, userId))
      .orderBy(
        asc(questions.createdAt),
        asc(questions.id),
        asc(recordings.uploadedAt),
      );

    const byRequest = new Map<string, Question[]>();
    for (const { requestId, recording, ...question } of rows) {
      const list = byRequest.get(requestId) ?? [];
      byRequest.set(requestId, list);
      // Rows of the same question come one after another.
      let current = list.at(-1);
      if (current?.id !== question.id) {
        current = { ...question, recordings: [] };
        list.push(current);
      }
      if (recording) current.recordings.push(recording);
    }
    return byRequest;
  }
}
