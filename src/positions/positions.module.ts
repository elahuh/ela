/**
    Positions Module
    ALL code related to managing positions is in the system
    The source code below if modified from the UsersModule to handle positions instead.

    usersmodule to positionsmodule 
 */


import { Module } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { PositionsController } from './positions.controller';
import { DatabaseService } from '../database/database.service';

@Module({

  controllers: [PositionsController],
  providers: [PositionsService, DatabaseService],
 
})
export class PositionsModule {}
