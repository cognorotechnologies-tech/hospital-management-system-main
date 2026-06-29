import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserService } from '../services/userService';
import { AuthRequest } from '../middleware/auth';
import { LoginDto, AuthResponse } from '../models/User';

export class AuthController {
    static async login(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { email, password }: LoginDto = req.body;

            // Find user
            const user = await UserService.findUserByEmail(email);
            if (!user) {
                res.status(401).json({ error: 'Invalid email or password' });
                return;
            }

            // Verify password
            const isValid = await UserService.verifyPassword(user, password);
            if (!isValid) {
                res.status(401).json({ error: 'Invalid email or password' });
                return;
            }

            if (!user.is_active) {
                res.status(403).json({ error: 'Account is deactivated' });
                return;
            }

            // Generate JWT
            // Generate JWT
            const secret: jwt.Secret = process.env.JWT_SECRET || 'default_secret';
            const options: jwt.SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any };

            const token = jwt.sign(
                { userId: user.id, role: user.role },
                secret,
                options
            );

            // Remove password from response
            const { password_hash, ...userWithoutPassword } = user;

            const response: AuthResponse = {
                user: userWithoutPassword,
                token,
            };

            res.json(response);
        } catch (error: any) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Login failed' });
        }
    }

    static async getCurrentUser(req: AuthRequest, res: Response): Promise<void> {
        try {
            if (!req.userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            const user = await UserService.findUserById(req.userId);
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            res.json(user);
        } catch (error: any) {
            console.error('Get current user error:', error);
            res.status(500).json({ error: 'Failed to get user' });
        }
    }

    static async logout(req: AuthRequest, res: Response): Promise<void> {
        // For JWT, logout is handled client-side by removing the token
        // Here we just send a success response
        res.json({ message: 'Logged out successfully' });
    }
}
