
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { vi } from 'vitest';

import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Study Space Bookings (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    space: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    booking: {
      findFirst: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  const sampleSpace = {
    id: 1,
    name: 'Main Library Study Room',
    capacity: 10,
  };

  const sampleBooking = {
    id: 5,
    userId: 1,
    spaceId: 1,
    date: new Date('2030-01-15T00:00:00.000Z'),
    startTime: new Date('1970-01-01T09:00:00.000Z'),
    endTime: new Date('1970-01-01T11:00:00.000Z'),
    status: 'PENDING',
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

    mockPrisma.space.findUnique.mockResolvedValue(sampleSpace);
    mockPrisma.space.findMany.mockResolvedValue([sampleSpace]);

    mockPrisma.booking.findFirst.mockResolvedValue(null);
    mockPrisma.booking.create.mockResolvedValue(sampleBooking);
    mockPrisma.booking.findMany.mockResolvedValue([sampleBooking]);
    mockPrisma.booking.findUnique.mockResolvedValue(sampleBooking);

    mockPrisma.booking.update.mockImplementation(
      ({ data }: { data: Record<string, unknown> }) =>
        Promise.resolve({ ...sampleBooking, ...data }),
    );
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

  it('should allow a patron to create a booking', async () => {
    const token = await getToken('PATRON', 1);

    const response = await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        spaceId: 1,
        date: '2030-01-15',
        startTime: '09:00',
        endTime: '11:00',
      })
      .expect(201);

    expect(response.body.id).toBe(5);

    expect(mockPrisma.booking.create).toHaveBeenCalledWith({
      data: {
        userId: 1,
        spaceId: 1,
        date: new Date('2030-01-15T00:00:00.000Z'),
        startTime: new Date('1970-01-01T09:00:00.000Z'),
        endTime: new Date('1970-01-01T11:00:00.000Z'),
      },
    });
  });

  it('should reject a booking when end time is before start time', async () => {
    const token = await getToken('PATRON', 1);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        spaceId: 1,
        date: '2030-01-15',
        startTime: '11:00',
        endTime: '09:00',
      })
      .expect(400);

    expect(mockPrisma.booking.create).not.toHaveBeenCalled();
  });

  it('should reject a booking for a nonexistent space', async () => {
    const token = await getToken('PATRON', 1);

    mockPrisma.space.findUnique.mockResolvedValue(null);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        spaceId: 999,
        date: '2030-01-15',
        startTime: '09:00',
        endTime: '11:00',
      })
      .expect(404);
  });

  it('should reject overlapping bookings', async () => {
    const token = await getToken('PATRON', 1);

    mockPrisma.booking.findFirst.mockResolvedValue(sampleBooking);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        spaceId: 1,
        date: '2030-01-15',
        startTime: '10:00',
        endTime: '12:00',
      })
      .expect(409);

    expect(mockPrisma.booking.create).not.toHaveBeenCalled();
  });

  it('should allow authenticated users to view available spaces', async () => {
    const token = await getToken('PATRON', 1);

    const response = await request(app.getHttpServer())
      .get('/bookings/spaces')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe('Main Library Study Room');
  });

  it('should allow librarians to view all bookings', async () => {
    const token = await getToken('LIBRARIAN', 2);

    await request(app.getHttpServer())
      .get('/bookings/admin/bookings')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(mockPrisma.booking.findMany).toHaveBeenCalled();
  });

  it('should prevent patrons from viewing all bookings', async () => {
    const token = await getToken('PATRON', 1);

    await request(app.getHttpServer())
      .get('/bookings/admin/bookings')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('should allow a librarian to confirm a pending booking', async () => {
    const token = await getToken('LIBRARIAN', 2);

    await request(app.getHttpServer())
      .patch('/bookings/admin/bookings/5')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'CONFIRMED' })
      .expect(200);

    expect(mockPrisma.booking.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { status: 'CONFIRMED' },
    });
  });

  it('should reject updating a booking that is not pending', async () => {
    const token = await getToken('LIBRARIAN', 2);

    mockPrisma.booking.findUnique.mockResolvedValue({
      ...sampleBooking,
      status: 'CONFIRMED',
    });

    await request(app.getHttpServer())
      .patch('/bookings/admin/bookings/5')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'CANCELLED' })
      .expect(400);

    expect(mockPrisma.booking.update).not.toHaveBeenCalled();
  });
});
