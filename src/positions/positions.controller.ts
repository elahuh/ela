/**
    Positions Controller
    ALL code related to managing positions is in the system
    Everything in here will affect how positions are created, updated, deleted, etc.
    The source code below if modified from the UsersController to handle positions instead.

    userscontroller to positionscontroller
    other modifications are stated in the code comments below.
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { PositionsService } from './positions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('positions')
export class PositionsController {
  constructor(private positionService: PositionsService) {}

  // Get all users (protected)
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll() {
    return this.positionService.getAll();
  }

  // Get single user by id (protected)
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.positionService.findById(+id);
  }

  // Create position (authenticated)
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Req() req: any,
    @Body() body: { position_code: string; position_name: string },
  ) {
    const userId = req.user?.id;
    return this.positionService.createPosition(userId, body.position_code, body.position_name);
  }

  // Update user (protected)
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.positionService.updatePosition(+id, body);
  }

  // Delete user (protected)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.positionService.deletePosition(+id);
  }
}
