import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
    statusCode?: number;
    errors?: any;
}

export const errorHandler = (
    err: ApiError,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    console.error(`[ERROR] ${statusCode} - ${message}`);
    console.error(err.stack);

    res.status(statusCode).json({
        error: message,
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack,
            errors: err.errors
        }),
    });
};

export const notFoundHandler = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    res.status(404).json({
        error: 'Route not found',
        path: req.path,
        method: req.method,
    });
};

export class ValidationError extends Error {
    statusCode = 400;
    errors: any;

    constructor(message: string, errors?: any) {
        super(message);
        this.name = 'ValidationError';
        this.errors = errors;
    }
}

export class NotFoundError extends Error {
    statusCode = 404;

    constructor(message: string = 'Resource not found') {
        super(message);
        this.name = 'NotFoundError';
    }
}

export class UnauthorizedError extends Error {
    statusCode = 401;

    constructor(message: string = 'Unauthorized access') {
        super(message);
        this.name = 'UnauthorizedError';
    }
}

export class ForbiddenError extends Error {
    statusCode = 403;

    constructor(message: string = 'Access forbidden') {
        super(message);
        this.name = 'ForbiddenError';
    }
}
