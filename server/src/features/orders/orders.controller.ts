import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { orderService } from './orders.service';

interface PrismaError extends Error {
  code?: string;
}

export class OrdersController {
  async getOrderById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderById(id);

      if (!order) {
        res.status(404).json({
          success: false,
          error: 'NotFoundError',
          message: 'Order not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      console.error('Error fetching order:', error);
      res.status(500).json({
        success: false,
        error: 'InternalServerError',
        message: 'Failed to fetch order',
      });
    }
  }

  async getActiveOrders(req: Request, res: Response): Promise<void> {
    try {
      const orders = await orderService.getActiveOrders();

      res.status(200).json({
        success: true,
        data: orders,
      });
    } catch (error) {
      console.error('Error fetching active orders:', error);
      res.status(500).json({
        success: false,
        error: 'InternalServerError',
        message: 'Failed to fetch active orders',
      });
    }
  }

  async createOrder(req: Request, res: Response): Promise<void> {
    try {
      const order = await orderService.createOrder(req.body);

      res.status(201).json({
        success: true,
        data: order,
        message: 'Order created successfully',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          error: 'ValidationError',
          message: error.errors.map((e) => e.message).join(', '),
          details: error.errors,
        });
        return;
      }

      console.error('Error creating order:', error);
      res.status(500).json({
        success: false,
        error: 'InternalServerError',
        message: 'Failed to create order',
      });
    }
  }

  async updateOrderStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const order = await orderService.updateOrderStatus(id, status);

      res.status(200).json({
        success: true,
        data: order,
        message: 'Order status updated successfully',
      });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          error: 'ValidationError',
          message: error.errors.map((e) => e.message).join(', '),
          details: error.errors,
        });
        return;
      }

      // Handle Prisma "record not found" error
      if ((error as PrismaError).code === 'P2025') {
        res.status(404).json({
          success: false,
          error: 'NotFoundError',
          message: 'Order not found',
        });
        return;
      }

      console.error('Error updating order status:', error);
      res.status(500).json({
        success: false,
        error: 'InternalServerError',
        message: 'Failed to update order status',
      });
    }
  }

  async getOrderSummary(req: Request, res: Response): Promise<void> {
    try {
      const { date } = req.query;
      const summary = await orderService.getOrderSummary(date as string | undefined);

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      console.error('Error fetching order summary:', error);
      res.status(500).json({
        success: false,
        error: 'InternalServerError',
        message: 'Failed to fetch order summary',
      });
    }
  }

  async getOrderHistory(req: Request, res: Response): Promise<void> {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

      const result = await orderService.getOrderHistory({ page, limit });

      res.status(200).json({
        success: true,
        data: result.orders,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error('Error fetching order history:', error);
      res.status(500).json({
        success: false,
        error: 'InternalServerError',
        message: 'Failed to fetch order history',
      });
    }
  }
}

export const ordersController = new OrdersController();
