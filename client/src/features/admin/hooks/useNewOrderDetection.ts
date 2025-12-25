import { useEffect, useRef, useCallback } from "react";
import type { Order } from "types";

interface UseNewOrderDetectionOptions {
  /** Current list of orders from the query */
  orders: Order[] | undefined;
  /** Whether the query data has been fetched at least once */
  isInitialLoad: boolean;
  /** Callback when new orders are detected */
  onNewOrders: (newOrders: Order[]) => void;
}

/**
 * Custom hook to detect newly arriving orders.
 * Only triggers for orders that appear after the initial data load.
 * Uses order creation timestamps to distinguish new orders from existing ones.
 */
export function useNewOrderDetection({
  orders,
  isInitialLoad,
  onNewOrders,
}: UseNewOrderDetectionOptions) {
  // Track known order IDs to avoid re-triggering for same orders
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  // Track if we've completed initial load
  const hasInitializedRef = useRef(false);
  // Store the callback in a ref to avoid effect re-runs
  const onNewOrdersRef = useRef(onNewOrders);
  onNewOrdersRef.current = onNewOrders;

  const checkForNewOrders = useCallback(() => {
    if (!orders || orders.length === 0) return;

    // On initial load, just record all current order IDs without triggering notifications
    if (!hasInitializedRef.current) {
      orders.forEach((order) => knownOrderIdsRef.current.add(order.id));
      hasInitializedRef.current = true;
      return;
    }

    // Find orders we haven't seen before
    const newOrders = orders.filter(
      (order) => !knownOrderIdsRef.current.has(order.id)
    );

    // Add new orders to known set
    newOrders.forEach((order) => knownOrderIdsRef.current.add(order.id));

    // Trigger callback if there are new orders
    if (newOrders.length > 0) {
      onNewOrdersRef.current(newOrders);
    }
  }, [orders]);

  useEffect(() => {
    // Skip if still in initial loading state
    if (isInitialLoad) return;

    checkForNewOrders();
  }, [orders, isInitialLoad, checkForNewOrders]);

  // Clean up stale order IDs that are no longer in the list
  // (e.g., completed/cancelled orders that have been removed)
  useEffect(() => {
    if (!orders) return;

    const currentOrderIds = new Set(orders.map((o) => o.id));
    const idsToRemove: string[] = [];

    knownOrderIdsRef.current.forEach((id) => {
      if (!currentOrderIds.has(id)) {
        idsToRemove.push(id);
      }
    });

    idsToRemove.forEach((id) => knownOrderIdsRef.current.delete(id));
  }, [orders]);

  return {
    /** Reset the known orders (useful for testing or re-initialization) */
    reset: useCallback(() => {
      knownOrderIdsRef.current.clear();
      hasInitializedRef.current = false;
    }, []),
    /** Number of currently tracked order IDs */
    trackedOrderCount: knownOrderIdsRef.current.size,
  };
}
