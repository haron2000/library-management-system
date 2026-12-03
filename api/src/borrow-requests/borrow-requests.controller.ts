import { Request as ExpressRequest } from 'express';
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Get } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}
@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(
    @Request() req: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.createBorrowRequests(
      req.user.userId,
      dto,
    );
  }
  @Get('admin/borrow-requests')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.borrowRequestsService.findAll();
  }
  @Patch('admin/borrow-requests/:id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  @Get('my-requests')
  findMyRequests(@Request() req: AuthenticatedRequest) {
    return this.borrowRequestsService.findMyRequests(req.user.userId);
  }
}
