import { Logger } from './Logger';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}

export class ErrorHandler {
  public static handle(error: Error): { statusCode: number; message: string; isOperational: boolean } {
    const logger = Logger.getInstance();
    
    if (error instanceof AppError) {
      logger.warn(`Operational error: ${error.message}`, {
        statusCode: error.statusCode,
        stack: error.stack
      });
      
      return {
        statusCode: error.statusCode,
        message: error.message,
        isOperational: error.isOperational
      };
    }

    // Error no esperado
    logger.error(`Unexpected error: ${error.message}`, {
      stack: error.stack
    });

    return {
      statusCode: 500,
      message: 'Internal server error',
      isOperational: false
    };
  }
}