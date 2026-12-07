import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodEffects, ZodError } from 'zod';
import { AppError } from '../utils/errors';

export function validateBody(schema: AnyZodObject | ZodEffects<AnyZodObject>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          new AppError(
            err.errors.map((e) => `${e.path.join('.') || 'field'}: ${e.message}`).join('; '),
            422,
            'VALIDATION_ERROR',
            err.flatten()
          )
        );
      }
      next(err);
    }
  };
}
