import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}

  // use a function so we get the pool after DatabaseService has initialized it
  private pool = () => this.db.getPool();

  async getAll() {
    const [rows] = await this.pool().execute(
      'SELECT id, username, role FROM users',
    );
    return rows as Array<{ id: number; username: string; role: string }>;
  }

  // This method finds a user by their username. This is used in AuthService for validating credentials.
  async findByUsername(username: string) {
    const [rows] = await this.pool().execute(
      'SELECT id, username, password, role, refresh_token FROM users WHERE username = ?',
      [username],
    );
    return (rows as any[])[0];
  }

  // This method finds a user by their ID. This is used in AuthService for validating tokens.
  async findById(id: number) {
    const [rows] = await this.pool().execute(
      'SELECT id, username, role, created_at, refresh_token FROM users WHERE id = ?',
      [id],
    );
    return (rows as any[])[0];
  }

  // Create a new user with hashed password, default role is 'user'
  async createUser(username: string, password: string, role: string = 'user') 
  {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await this.pool().execute(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, role],
    );
    return {
      message: 'The user has been added to our system',
    };
  }

  // Update user details, WITH password hashing if password is changed, with flexible data input.
  async updateUser(id: number, data: any) {
    const fields: string[] = [];
    const values: any[] = [];
    if (data.username) {
      fields.push('username = ?');
      values.push(data.username);
    }
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
      fields.push('password = ?');
      values.push(data.password);
    }
    if (data.role) {
      fields.push('role = ?');
      values.push(data.role);
    }
    if (!fields.length) {
      return {
        message: "User's credential Modification Complete",
      };
    }
    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await this.pool().execute(sql, values);
    return {
      message: "User's credential Modification Complete",
    };
  }

  // Delete a user by ID
  async deleteUser(id: number) {
    await this.pool().execute('DELETE FROM users WHERE id = ?', [id]);
    return { message: `User with id ${id} deleted` };
  }

  // Store or clear refresh token for a user
  async setRefreshToken(userId: number, refreshToken: string | null) {
    await this.pool().execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [refreshToken, userId],
    );
  }
}
