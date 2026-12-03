import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async createBooking(userId: number, dto: CreateBookingDto) {
    // 1. Validate booking time
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('End time must be later than start time.');
    }

    // 2. Check whether the space exists
    const space = await this.prisma.space.findUnique({
      where: {
        id: dto.spaceId,
      },
    });

    if (!space) {
      throw new NotFoundException('Booking space not found.');
    }

    // 3. Convert date and time strings into Date objects
    const date = new Date(`${dto.date}T00:00:00.000Z`);
    const startTime = new Date(`1970-01-01T${dto.startTime}:00.000Z`);
    const endTime = new Date(`1970-01-01T${dto.endTime}:00.000Z`);

    // 4. Check for overlapping bookings
    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date,
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
        startTime: {
          lt: endTime,
        },
        endTime: {
          gt: startTime,
        },
      },
    });

    if (existingBooking) {
      throw new ConflictException(
        'This space is already booked during the requested time.',
      );
    }

    // 5. Create the booking
    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date,
        startTime,
        endTime,
      },
    });
  }

  async findSpaces() {
    return this.prisma.space.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: [
        {
          date: 'desc',
        },
        {
          startTime: 'asc',
        },
      ],
    });
  }
  async updateStatus(id: number, status: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found.');
    }

    if (booking.status !== 'PENDING') {
      throw new BadRequestException(
        `Cannot update a booking with status ${booking.status}.`,
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: status as 'CONFIRMED' | 'CANCELLED' },
    });
  }
}
