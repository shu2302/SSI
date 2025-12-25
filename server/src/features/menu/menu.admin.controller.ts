import type { Request, Response } from 'express';
import { z } from 'zod';
import { Category } from '@prisma/client';
import { menuService } from './menu.service';

// Zod Schemas for validation
export const CreateDishSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  description: z.string().min(1, 'Description is required').max(500, 'Description too long'),
  price: z.number().positive('Price must be positive'),
  category: z.enum([
    Category.NOODLES,
    Category.RICE,
    Category.APPETIZERS,
    Category.SOUPS,
    Category.DESSERTS,
    Category.DRINKS,
  ]),
  image: z.string().min(1, 'Image is required'),
  isAvailable: z.boolean().optional().default(true),
});

export const UpdateDishSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().min(1).max(500).optional(),
  price: z.number().positive('Price must be positive').optional(),
  category: z.enum([
    Category.NOODLES,
    Category.RICE,
    Category.APPETIZERS,
    Category.SOUPS,
    Category.DESSERTS,
    Category.DRINKS,
  ]).optional(),
  image: z.string().min(1).optional(),
  isAvailable: z.boolean().optional(),
});

export const AvailabilitySchema = z.object({
  isAvailable: z.boolean({
    required_error: 'isAvailable is required',
    invalid_type_error: 'isAvailable must be a boolean',
  }),
});

// UUID validation schema
const uuidSchema = z.string().uuid('Invalid dish ID format. Must be a valid UUID.');

export class MenuAdminController {
  async createDish(req: Request, res: Response): Promise<void> {
    try {
      const validationResult = CreateDishSchema.safeParse(req.body);

      if (!validationResult.success) {
        res.status(400).json({
          error: 'ValidationError',
          message: validationResult.error.errors[0].message,
          details: validationResult.error.errors,
          status: 400,
        });
        return;
      }

      const dish = await menuService.createDish(validationResult.data);

      res.status(201).json(dish);
    } catch (error) {
      console.error('Error creating dish:', error);
      res.status(500).json({
        error: 'InternalServerError',
        message: 'Failed to create dish',
        status: 500,
      });
    }
  }

  async updateDish(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Validate UUID format
      const uuidResult = uuidSchema.safeParse(id);
      if (!uuidResult.success) {
        res.status(400).json({
          error: 'ValidationError',
          message: uuidResult.error.errors[0].message,
          status: 400,
        });
        return;
      }

      // Validate body
      const bodyResult = UpdateDishSchema.safeParse(req.body);
      if (!bodyResult.success) {
        res.status(400).json({
          error: 'ValidationError',
          message: bodyResult.error.errors[0].message,
          details: bodyResult.error.errors,
          status: 400,
        });
        return;
      }

      const dish = await menuService.updateDish(id, bodyResult.data);

      res.json(dish);
    } catch (error: unknown) {
      const prismaError = error as { code?: string };
      if (prismaError.code === 'P2025') {
        res.status(404).json({
          error: 'NotFound',
          message: 'Dish not found',
          status: 404,
        });
        return;
      }

      console.error('Error updating dish:', error);
      res.status(500).json({
        error: 'InternalServerError',
        message: 'Failed to update dish',
        status: 500,
      });
    }
  }

  async deleteDish(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Validate UUID format
      const uuidResult = uuidSchema.safeParse(id);
      if (!uuidResult.success) {
        res.status(400).json({
          error: 'ValidationError',
          message: uuidResult.error.errors[0].message,
          status: 400,
        });
        return;
      }

      await menuService.deleteDish(id);

      res.json({ message: 'Dish deleted successfully' });
    } catch (error: unknown) {
      const prismaError = error as { code?: string };
      if (prismaError.code === 'P2025') {
        res.status(404).json({
          error: 'NotFound',
          message: 'Dish not found',
          status: 404,
        });
        return;
      }

      console.error('Error deleting dish:', error);
      res.status(500).json({
        error: 'InternalServerError',
        message: 'Failed to delete dish',
        status: 500,
      });
    }
  }

  async toggleAvailability(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Validate UUID format
      const uuidResult = uuidSchema.safeParse(id);
      if (!uuidResult.success) {
        res.status(400).json({
          error: 'ValidationError',
          message: uuidResult.error.errors[0].message,
          status: 400,
        });
        return;
      }

      // Validate body
      const bodyResult = AvailabilitySchema.safeParse(req.body);
      if (!bodyResult.success) {
        res.status(400).json({
          error: 'ValidationError',
          message: bodyResult.error.errors[0].message,
          details: bodyResult.error.errors,
          status: 400,
        });
        return;
      }

      const dish = await menuService.toggleAvailability(id, bodyResult.data.isAvailable);

      res.json(dish);
    } catch (error: unknown) {
      const prismaError = error as { code?: string };
      if (prismaError.code === 'P2025') {
        res.status(404).json({
          error: 'NotFound',
          message: 'Dish not found',
          status: 404,
        });
        return;
      }

      console.error('Error toggling dish availability:', error);
      res.status(500).json({
        error: 'InternalServerError',
        message: 'Failed to toggle dish availability',
        status: 500,
      });
    }
  }
}

export const menuAdminController = new MenuAdminController();
