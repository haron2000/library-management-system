import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // Create borrowing requests
  async createBorrowRequests(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: {
        id: {
          in: dto.bookIds,
        },
      },
      select: {
        id: true,
        title: true,
        author: true,
      },
    });

    if (books.length !== dto.bookIds.length) {
      throw new BadRequestException('One or more books do not exist.');
    }

    const requests = await this.prisma.$transaction(async (transaction) => {
      return Promise.all(
        books.map((book) =>
          transaction.borrowRequest.create({
            data: {
              userId,
              bookId: book.id,
              bookTitle: book.title,
              bookAuthor: book.author,
            },
          }),
        ),
      );
    });

    return {
      message: 'Borrowing requests created successfully.',
      data: requests,
    };
  }

  // Retrieve all borrowing requests
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: {
          select: {
            id: true,
            title: true,
            author: true,
          },
        },
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  // Retrieve borrowing requests belonging to the logged-in patron
  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: {
        userId,
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      // 1. Find the borrowing request
      const request = await transaction.borrowRequest.findUnique({
        where: { id },
      });

      if (!request) {
        throw new NotFoundException('Borrowing request not found.');
      }

      // 2. Validate the status transition
      const allowedTransitions: Record<string, string[]> = {
        REQUESTED: ['APPROVED', 'CANCELLED'],
        APPROVED: ['BORROWED', 'CANCELLED'],
        BORROWED: ['RETURNED'],
      };

      if (!allowedTransitions[request.status]?.includes(dto.status)) {
        throw new BadRequestException(
          `Cannot change status from ${request.status} to ${dto.status}.`,
        );
      }

      // 3. Prepare update data
      const updateData: {
        status: 'APPROVED' | 'BORROWED' | 'RETURNED' | 'CANCELLED';
        dueDate?: Date;
        returnDate?: Date;
        fineAmount?: number;
      } = {
        status: dto.status as
          'APPROVED' | 'BORROWED' | 'RETURNED' | 'CANCELLED',
      };

      // 4. Handle approval
      if (dto.status === 'APPROVED') {
        if (!dto.dueDate) {
          throw new BadRequestException(
            'A due date is required when approving a request.',
          );
        }

        const dueDate = new Date(dto.dueDate);

        if (dueDate <= new Date()) {
          throw new BadRequestException('Due date must be in the future.');
        }

        updateData.dueDate = dueDate;
      }

      // 5. Handle book issuance
      if (dto.status === 'BORROWED') {
        const stockUpdate = await transaction.book.updateMany({
          where: {
            id: request.bookId,
            availableCopies: {
              gt: 0,
            },
          },
          data: {
            availableCopies: {
              decrement: 1,
            },
          },
        });

        if (stockUpdate.count === 0) {
          throw new BadRequestException(
            'No copies of this book are currently available.',
          );
        }
      }

      // 6. Handle book return
      if (dto.status === 'RETURNED') {
        if (!request.dueDate) {
          throw new BadRequestException(
            'This borrowing request has no due date.',
          );
        }

        const returnDate = new Date();

        updateData.returnDate = returnDate;
        updateData.fineAmount = calculateFine(request.dueDate, returnDate);

        await transaction.book.update({
          where: {
            id: request.bookId,
          },
          data: {
            availableCopies: {
              increment: 1,
            },
          },
        });
      }

      // 7. Save the borrowing request
      return transaction.borrowRequest.update({
        where: { id },
        data: updateData,
      });
    });
  }
}
