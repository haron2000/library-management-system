
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { vi } from 'vitest';

import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Authentication and Role Access (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let passwordHash: string;

  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    borrowRequest: {
      findMany: vi.fn(),
    },
  };

  const testUser = {
    id: 1,
    name: 'Test Patron',
    email: 'patron@test.com',
    password: '',
    role: 'PATRON',
  };

  beforeAll(async () => {
    // Use a test secret, not the production secret.
    process.env.JWT_SECRET = 'test-secret-for-e2e-only';

    passwordHash = await bcrypt.hash('Password123!', 10);
    testUser.password = passwordHash;

    mockPrisma.user.findUnique.mockResolvedValue(testUser);
    mockPrisma.borrowRequest.findMany.mockResolvedValue([]);

    // Import after setting the test environment variable.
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

  afterAll(async () => {
    await app.close();
  });

  it('should log in with valid credentials', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'patron@test.com',
        password: 'Password123!',
      })
      .expect(201);

    expect(response.body.access_token).toBeDefined();
    expect(response.body.user.email).toBe('patron@test.com');
    expect(response.body.user.role).toBe('PATRON');
  });

  it('should reject invalid login credentials', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'unknown@test.com',
        password: 'wrongpassword',
      })
      .expect(401);
  });

  it('should reject access to librarian routes without a token', async () => {
    await request(app.getHttpServer())
      .get('/borrow-requests/admin/borrow-requests')
      .expect(401);
  });

  it('should reject patrons accessing librarian routes', async () => {
    const token = await jwtService.signAsync({
      sub: 1,
      email: 'patron@test.com',
      role: 'PATRON',
    });

    await request(app.getHttpServer())
      .get('/borrow-requests/admin/borrow-requests')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('should allow librarians to access librarian routes', async () => {
    const token = await jwtService.signAsync({
      sub: 2,
      email: 'librarian@test.com',
      role: 'LIBRARIAN',
    });

    await request(app.getHttpServer())
      .get('/borrow-requests/admin/borrow-requests')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});
