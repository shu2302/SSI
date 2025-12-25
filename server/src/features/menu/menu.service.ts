import prisma from '../../lib/prisma';
import type { Dish, Category } from '@prisma/client';

export interface GetDishesOptions {
  category?: Category;
}

export interface CreateDishData {
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  isAvailable?: boolean;
}

export interface UpdateDishData {
  name?: string;
  description?: string;
  price?: number;
  category?: Category;
  image?: string;
  isAvailable?: boolean;
}

export class MenuService {
  async getAllDishes(options?: GetDishesOptions): Promise<Dish[]> {
    // Chỉ lấy những món chưa bị xóa (Soft Delete)
    const where: any = { 
      isDeleted: false 
    };
    
    if (options?.category) {
      where.category = options.category;
    }

    return prisma.dish.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async getDishById(id: string): Promise<Dish | null> {
    const dish = await prisma.dish.findUnique({
      where: { id },
    });

    // Nếu món ăn đã bị soft delete, coi như không tồn tại
    if (dish?.isDeleted) {
      return null;
    }

    return dish;
  }

  async createDish(data: CreateDishData): Promise<Dish> {
    return prisma.dish.create({
      data,
    });
  }

  async updateDish(id: string, data: UpdateDishData): Promise<Dish> {
    return prisma.dish.update({
      where: { id },
      data,
    });
  }

  async deleteDish(id: string): Promise<Dish> {
    // SOFT DELETE: Không xóa khỏi DB, chỉ đánh dấu là đã xóa.
    // Dữ liệu vẫn còn để hiển thị trong lịch sử đơn hàng cũ.
    return prisma.dish.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async toggleAvailability(id: string, isAvailable: boolean): Promise<Dish> {
    return prisma.dish.update({
      where: { id },
      data: { isAvailable },
    });
  }
}

export const menuService = new MenuService();