/**
    Positions Service
    ALL code related to managing positions is in the system
    Everything in here will affect how positions are created, updated, deleted, etc.
    The source code below if modified from the UsersService to handle positions instead.

    Other modifications are stated in the code comments below.
 */


import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class PositionsService {
  constructor(private db: DatabaseService) {}

  // use a function so we get the pool after DatabaseService has initialized it
  private pool = () => this.db.getPool();

  // async getAll() defines a function to get all positions from the database.
  // this.pool().execute(...) runs a SQL SELECT query to get all records from the positions table.
  // id AS user_id means it renames the column id to user_id in the results.
  async getAll() {
    const [rows] = await this.pool().execute(
      `SELECT position_id, position_code, position_name, id AS user_id, created_at, updated_at FROM positions`,
    );

    //This defines the data structure (type) of what will be returned. It returns an array of objects, each with the columns from the query.

    return rows as Array<{
      position_id: number;
      position_code: string;
      position_name: string;
      id: number;
      created_at: string | null;
      updated_at: string | null;
    }>;
  }

  async findByUsername(username: string) {
    // not applicable for positions - keep a method to find positions by user id instead
    return null;
  }

  // This method finds a position by its ID.
  // (rows as any[])[0] → gets the first result (since SELECT returns an array of rows).
  async findById(id: number) {
    const [rows] = await this.pool().execute(
      'SELECT position_id, position_code, position_name, id AS user_id, created_at, updated_at FROM positions WHERE position_id = ?',
      [id],
    );
    return (rows as any[])[0];
  }

  // This method creates a new position in the database.
async createPosition(userId: number, position_code: string, position_name: string) {
  const [result] = await this.pool().execute(
    'INSERT INTO positions (position_code, position_name, id) VALUES (?, ?, ?)',
    [position_code, position_name, userId],
  );
  return {
    message: 'The position has been created',
  };
}

  // This method updates an existing position in the database.
  async updatePosition(id: number, data: any) {
    const fields: string[] = [];
    const values: any[] = [];
    if (data.position_code) { fields.push('position_code = ?'); values.push(data.position_code); }
    if (data.position_name) { fields.push('position_name = ?'); values.push(data.position_name); }
    if (!fields.length) return this.findById(id);
    values.push(id);
    const sql = `UPDATE positions SET ${fields.join(', ')} WHERE position_id = ?`;
    await this.pool().execute(sql, values);
    return {
      message: 'The position has been updated',
     
    };
  }


  // This method deletes a position from the database.
  async deletePosition(id: number) {
  await this.pool().execute('DELETE FROM positions WHERE position_id = ?', [id]);
    return { message: `Position with id ${id} was deleted` };
  }

  // Not really applicable for positions, but keeping for structure consistency
  async setRefreshToken(position_id: number, refreshToken: string | null) {
    await this.pool().execute(
      'UPDATE positions SET refresh_token = ? WHERE id = ?',
      [refreshToken, position_id],
    );
  }
}
