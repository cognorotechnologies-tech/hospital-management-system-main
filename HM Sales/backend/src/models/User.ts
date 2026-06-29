export type UserRole = 'admin' | 'sales_manager' | 'sales_person';

export interface User {
    id: string;
    email: string;
    password_hash: string;
    first_name: string;
    last_name: string;
    role: UserRole;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface UserWithoutPassword extends Omit<User, 'password_hash'> { }

export interface CreateUserDto {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: UserRole;
}

export interface UpdateUserDto {
    first_name?: string;
    last_name?: string;
    email?: string;
    role?: UserRole;
    is_active?: boolean;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: UserWithoutPassword;
    token: string;
}
