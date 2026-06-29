import pool from '../config/database';
import bcrypt from 'bcrypt';
import { User, UserWithoutPassword, CreateUserDto, UpdateUserDto } from '../models/User';

const SALT_ROUNDS = 12;

export class UserService {
    static async createUser(data: CreateUserDto): Promise<UserWithoutPassword> {
        const { email, password, first_name, last_name, role } = data;

        // Check if user already exists
        const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            throw new Error('User with this email already exists');
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

        const result = await pool.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, first_name, last_name, role, is_active, created_at, updated_at`,
            [email, password_hash, first_name, last_name, role]
        );

        return result.rows[0];
    }

    static async findUserByEmail(email: string): Promise<User | null> {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        return result.rows[0] || null;
    }

    static async findUserById(id: string): Promise<UserWithoutPassword | null> {
        const result = await pool.query(
            `SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at
       FROM users WHERE id = $1`,
            [id]
        );
        return result.rows[0] || null;
    }

    static async getAllUsers(): Promise<UserWithoutPassword[]> {
        const result = await pool.query(
            `SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
        );
        return result.rows;
    }

    static async updateUser(id: string, data: UpdateUserDto): Promise<UserWithoutPassword> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (data.first_name !== undefined) {
            fields.push(`first_name = $${paramCount++}`);
            values.push(data.first_name);
        }
        if (data.last_name !== undefined) {
            fields.push(`last_name = $${paramCount++}`);
            values.push(data.last_name);
        }
        if (data.email !== undefined) {
            fields.push(`email = $${paramCount++}`);
            values.push(data.email);
        }
        if (data.role !== undefined) {
            fields.push(`role = $${paramCount++}`);
            values.push(data.role);
        }
        if (data.is_active !== undefined) {
            fields.push(`is_active = $${paramCount++}`);
            values.push(data.is_active);
        }

        if (fields.length === 0) {
            throw new Error('No fields to update');
        }

        values.push(id);
        const result = await pool.query(
            `UPDATE users SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING id, email, first_name, last_name, role, is_active, created_at, updated_at`,
            values
        );

        if (result.rows.length === 0) {
            throw new Error('User not found');
        }

        return result.rows[0];
    }

    static async deleteUser(id: string): Promise<void> {
        const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            throw new Error('User not found');
        }
    }

    static async verifyPassword(user: User, password: string): Promise<boolean> {
        return bcrypt.compare(password, user.password_hash);
    }
}
