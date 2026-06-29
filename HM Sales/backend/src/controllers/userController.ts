import { Response } from 'express';
import { UserService } from '../services/userService';
import { AuthRequest } from '../middleware/auth';
import { CreateUserDto, UpdateUserDto } from '../models/User';

export class UserController {
    static async createUser(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userData: CreateUserDto = req.body;
            const user = await UserService.createUser(userData);
            res.status(201).json(user);
        } catch (error: any) {
            console.error('Create user error:', error);
            if (error.message.includes('already exists')) {
                res.status(409).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to create user' });
            }
        }
    }

    static async getAllUsers(req: AuthRequest, res: Response): Promise<void> {
        try {
            const users = await UserService.getAllUsers();
            res.json(users);
        } catch (error: any) {
            console.error('Get all users error:', error);
            res.status(500).json({ error: 'Failed to get users' });
        }
    }

    static async getUserById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const user = await UserService.findUserById(id);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            res.json(user);
        } catch (error: any) {
            console.error('Get user by ID error:', error);
            res.status(500).json({ error: 'Failed to get user' });
        }
    }

    static async updateUser(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const updateData: UpdateUserDto = req.body;

            const user = await UserService.updateUser(id, updateData);
            res.json(user);
        } catch (error: any) {
            console.error('Update user error:', error);
            if (error.message === 'User not found') {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update user' });
            }
        }
    }

    static async deleteUser(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await UserService.deleteUser(id);
            res.json({ message: 'User deleted successfully' });
        } catch (error: any) {
            console.error('Delete user error:', error);
            if (error.message === 'User not found') {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to delete user' });
            }
        }
    }
}
