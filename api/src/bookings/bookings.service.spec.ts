import { vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('BookingsService', () => {
  let service: BookingsService;

  const mockPrismaService = {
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

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  describe('createBooking', () => {
    const userId = 1;

    const dto = {
      spaceId: 1,
      date: '2026-12-10',
      startTime: '10:00',
      endTime: '12:00',
    };

    it('should create a booking successfully', async () => {
      const space = {
        id: 1,
        name: 'Study Room A',
        capacity: 4,
      };

      const booking = {
        id: 1,
        userId,
        spaceId: 1,
        status: 'PENDING',
      };

      mockPrismaService.space.findUnique.mockResolvedValue(space);
      mockPrismaService.booking.findFirst.mockResolvedValue(null);
      mockPrismaService.booking.create.mockResolvedValue(booking);

      const result = await service.createBooking(userId, dto);

      expect(result).toEqual(booking);
      expect(mockPrismaService.booking.create).toHaveBeenCalled();
    });

    it('should reject an invalid time range', async () => {
      const invalidDto = {
        ...dto,
        startTime: '14:00',
        endTime: '12:00',
      };

      await expect(
        service.createBooking(userId, invalidDto),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrismaService.space.findUnique).not.toHaveBeenCalled();
    });

    it('should reject a booking when the space does not exist', async () => {
      mockPrismaService.space.findUnique.mockResolvedValue(null);

      await expect(
        service.createBooking(userId, dto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject overlapping bookings', async () => {
      mockPrismaService.space.findUnique.mockResolvedValue({
        id: 1,
        name: 'Study Room A',
        capacity: 4,
      });

      mockPrismaService.booking.findFirst.mockResolvedValue({
        id: 5,
        status: 'CONFIRMED',
      });

      await expect(
        service.createBooking(userId, dto),
      ).rejects.toThrow(ConflictException);

      expect(mockPrismaService.booking.create).not.toHaveBeenCalled();
    });
  });

  describe('findSpaces', () => {
    it('should return all study spaces', async () => {
      const spaces = [
        { id: 1, name: 'Study Room A', capacity: 4 },
        { id: 2, name: 'Study Room B', capacity: 8 },
      ];

      mockPrismaService.space.findMany.mockResolvedValue(spaces);

      const result = await service.findSpaces();

      expect(result).toEqual(spaces);
    });
  });

  describe('updateStatus', () => {
    it('should update a pending booking', async () => {
      mockPrismaService.booking.findUnique.mockResolvedValue({
        id: 1,
        status: 'PENDING',
      });

      mockPrismaService.booking.update.mockResolvedValue({
        id: 1,
        status: 'CONFIRMED',
      });

      const result = await service.updateStatus(1, 'CONFIRMED');

      expect(result.status).toBe('CONFIRMED');
    });

    it('should reject updating a booking that does not exist', async () => {
      mockPrismaService.booking.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus(99, 'CONFIRMED'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject updating a booking that is not pending', async () => {
      mockPrismaService.booking.findUnique.mockResolvedValue({
        id: 1,
        status: 'CONFIRMED',
      });

      await expect(
        service.updateStatus(1, 'CANCELLED'),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
