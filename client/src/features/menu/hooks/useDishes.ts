import { useQuery } from '@tanstack/react-query';
import { dishesApi } from '../../../lib/api';
import type { Dish, Category } from '../types';

export type CategoryFilter = Category | 'ALL';

export function useDishes(category: CategoryFilter = 'ALL') {
  return useQuery<Dish[]>({
    queryKey: ['dishes', category],
    queryFn: () => dishesApi.getAll(category),
    placeholderData: (previousData) => previousData,
  });
}
