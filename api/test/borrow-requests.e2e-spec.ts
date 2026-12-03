
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { vi } from 'vitest';

import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Borrow Requests (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const transaction = {
    borrowRequest: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    book: {
      updateMany: vi.fn(),
      update: vi.fn(),
    },
  };

  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    book: {
      findMany: vi.fn(),
    },
    borrowRequest: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const patronRequest = {
    id: 7,
    userId: 1,
    bookId: 10,
    bookTitle: 'Clean Code',
    bookAuthor: 'Robert Martin',
    status: 'REQUESTED',
    dueDate: null,
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret-for-e2e-only';

    const { AppModule } = await import('../src/app.module.js');

    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(PrismaService)
        .useValue(mockPrisma)
        .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = app.get(JwtService);
  });

  beforeEach(() => {
    vi.clearAllMocks();

    mockPrisma.book.findMany.mockResolvedValue([
      {
        id: 10,
        title: 'Clean Code',
        author: 'Robert Martin',
      },
    ]);

    mockPrisma.borrowRequest.findMany.mockResolvedValue([]);

    mockPrisma.$transaction.mockImplementation(
      async (callback: (tx: typeof transaction) => unknown) =>
        callback(transaction),
    );

    transaction.borrowRequest.create.mockResolvedValue(patronRequest);

    transaction.borrowRequest.findUnique.mockResolvedValue(patronRequest);

    transaction.borrowRequest.update.mockImplementation(
      ({ data }: { data: Record<string, unknown> }) =>
        Promise.resolve({ ...patronRequest, ...data }),
    );

    transaction.book.updateMany.mockResolvedValue({ count: 1 });
    transaction.book.update.mockResolvedValue({ id: 10 });
  });

  afterAll(async () => {
    await app.close();
  });

  async function getToken(role: 'PATRON' | 'LIBRARIAN', userId: number) {
    return jwtService.signAsync({
      sub: userId,
      email: `${role.toLowerCase()}@test.com`,
      role,
    });
  }

  it('should allow a patron to create a borrowing request', async () => {
    const token = await getToken('PATRON', 1);

    const response = await request(app.getHttpServer())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookIds: [10] })
      .expect(201);

    expect(response.body.message).toContain('successfully');

    expect(transaction.borrowRequest.create).toHaveBeenCalledWith({
      data: {
        userId: 1,
        bookId: 10,
        bookTitle: 'Clean Code',
        bookAuthor: 'Robert Martin',
      },
    });
  });

  it('should reject a borrowing request for a nonexistent book', async () => {
    const token = await getToken('PATRON', 1);

    mockPrisma.book.findMany.mockResolvedValue([]);

    await request(app.getHttpServer())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookIds: [999] })
      .expect(400);
  });

  it('should allow patrons to view their own borrowing requests', async () => {
    const token = await getToken('PATRON', 1);

    mockPrisma.borrowRequest.findMany.mockResolvedValue([
      patronRequest,
    ]);

    await request(app.getHttpServer())
      .get('/borrow-requests/my-requests')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(mockPrisma.borrowRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 1 },
      }),
    );
  });

  it('should allow librarians to view all borrowing requests', async () => {
    const token = await getToken('LIBRARIAN', 2);

    await request(app.getHttpServer())
      .get('/borrow-requests/admin/borrow-requests')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(mockPrisma.borrowRequest.findMany).toHaveBeenCalled();
  });

  it('should allow a librarian to approve a borrowing request', async () => {
    const token = await getToken('LIBRARIAN', 2);

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    await request(app.getHttpServer())
      .patch('/borrow-requests/admin/borrow-requests/7')
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'APPROVED',
        dueDate: dueDate.toISOString(),
      })
      .expect(200);

    expect(transaction.borrowRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 7 },
        data: expect.objectContaining({
          status: 'APPROVED',
          dueDate: expect.any(Date),
        }),
      }),
    );
  });

  it('should reduce available book copies when a book is issued', async () => {
    const token = await getToken('LIBRARIAN', 2);

    transaction.borrowRequest.findUnique.mockResolvedValue({
      ...patronRequest,
      status: 'APPROVED',
    });

    await request(app.getHttpServer())
      .patch('/borrow-requests/admin/borrow-requests/7')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'BORROWED' })
      .expect(200);

    expect(transaction.book.updateMany).toHaveBeenCalledWith({
      where: {
        id: 10,
        availableCopies: { gt: 0 },
      },
      data: {
        availableCopies: { decrement: 1 },
      },
    });
  });

  it('should restore book copies when a book is returned', async () => {
    const token = await getToken('LIBRARIAN', 2);

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    transaction.borrowRequest.findUnique.mockResolvedValue({
      ...patronRequest,
      status: 'BORROWED',
      dueDate,
    });

    await request(app.getHttpServer())
      .patch('/borrow-requests/admin/borrow-requests/7')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'RETURNED' })
      .expect(200);

    expect(transaction.book.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: {
        availableCopies: { increment: 1 },
      },
    });

    expect(transaction.borrowRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'RETURNED',
          returnDate: expect.any(Date),
          fineAmount: expect.any(Number),
        }),
      }),
    );
  });

  it('should reject an invalid borrowing status transition', async () => {
    const token = await getToken('LIBRARIAN', 2);

    transaction.borrowRequest.findUnique.mockResolvedValue({
      ...patronRequest,
      status: 'REQUESTED',
    });

    await request(app.getHttpServer())
      .patch('/borrow-requests/admin/borrow-requests/7')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'RETURNED' })
      .expect(400);

    expect(transaction.borrowRequest.update).not.toHaveBeenCalled();
  });
});
