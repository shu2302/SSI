import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { useAuthStore } from "../../stores/authStore";
import { adminOrdersApi } from "../../lib/api";
import { NotificationManager } from "../../features/admin/components/NotificationManager";
import { SessionSummary } from "../../features/admin/components/SessionSummary";
import { OrderHistory } from "../../features/admin/components/OrderHistory";
import type { Order, OrderStatus } from "types";

type TabType = "active" | "history";

// Polling interval in milliseconds (30 seconds)
const POLLING_INTERVAL = 30000;

interface OrderWithItems extends Order {
  items: {
    id: string;
    orderId: string;
    dishId: string;
    quantity: number;
    price: number;
    note: string | null;
    dish: {
      id: string;
      name: string;
      image: string;
    };
  }[];
}

const statusColors: Record<OrderStatus, { bg: string; text: string }> = {
  PENDING: { bg: "bg-amber-100", text: "text-amber-800" },
  ACCEPTED: { bg: "bg-blue-100", text: "text-blue-800" },
  COMPLETED: { bg: "bg-green-100", text: "text-green-800" },
  CANCELLED: { bg: "bg-red-100", text: "text-red-800" },
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

function OrderRow({
  order,
  onUpdateStatus,
  isUpdating,
  isHighlighted,
}: {
  order: OrderWithItems;
  onUpdateStatus: (
    orderId: string,
    status: "ACCEPTED" | "COMPLETED" | "CANCELLED"
  ) => void;
  isUpdating: boolean;
  isHighlighted?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const shortId = `#${order.id.substring(0, 8)}`;

  // Auto-expand when highlighted
  useEffect(() => {
    if (isHighlighted) {
      setIsExpanded(true);
    }
  }, [isHighlighted]);
  // Convert totalPrice to Number to handle string/decimal types from API
  const totalPrice = Number(order.totalPrice);
  const timeAgo = formatDistanceToNow(new Date(order.createdAt), {
    addSuffix: true,
  });
  const statusStyle = statusColors[order.status as OrderStatus];
  const statusLabel = statusLabels[order.status as OrderStatus];

  const handleRowClick = () => {
    setIsExpanded(!isExpanded);
  };

  const handleAcceptOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStatus(order.id, "ACCEPTED");
  };

  const handleCompleteOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStatus(order.id, "COMPLETED");
  };

  const handleCancelOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStatus(order.id, "CANCELLED");
  };

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden ${
        isHighlighted
          ? "ring-2 ring-yellow-400 ring-offset-2 animate-pulse"
          : ""
      }`}
    >
      {/* Collapsed Row - Clickable */}
      <div
        className="p-4 md:p-6 cursor-pointer"
        onClick={handleRowClick}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleRowClick();
          }
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Order ID and Time */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  isExpanded ? "rotate-90" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <div>
                <p className="font-mono text-sm text-gray-500">{shortId}</p>
                <p className="text-xs text-gray-400">{timeAgo}</p>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="flex-1 md:text-center">
            <p className="font-medium text-gray-900">{order.customerName}</p>
            <p className="text-sm text-gray-500">{order.customerPhone}</p>
          </div>

          {/* Total Price */}
          <div className="md:text-right">
            <p className="text-lg font-bold text-gray-900">
              ${totalPrice.toFixed(2)}
            </p>
          </div>

          {/* Status Badge */}
          <div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusStyle.bg} ${statusStyle.text}`}
            >
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Panel */}
      {isExpanded && (
        <div className="bg-gray-50 border-t border-gray-100 p-4 md:p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Order Items */}
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">Order Items</h4>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-white rounded-lg p-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.dish.image}
                        alt={item.dish.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {item.dish.name}
                        </p>
                        {item.note && (
                          <p className="text-xs text-gray-500 italic">
                            Note: {item.note}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        x{item.quantity}
                      </p>
                      <p className="text-sm text-gray-500">
                        ${Number(item.price).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Info */}
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">
                Delivery Details
              </h4>
              <div className="bg-white rounded-lg p-4 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Customer
                  </p>
                  <p className="font-medium text-gray-900">
                    {order.customerName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Phone
                  </p>
                  <p className="font-medium text-gray-900">
                    {order.customerPhone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Address
                  </p>
                  <p className="font-medium text-gray-900">
                    {order.deliveryAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap gap-3 justify-end">
            {order.status === "PENDING" && (
              <button
                onClick={handleAcceptOrder}
                disabled={isUpdating}
                className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[120px]"
              >
                {isUpdating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Updating...
                  </span>
                ) : (
                  "Accept"
                )}
              </button>
            )}

            {order.status === "ACCEPTED" && (
              <button
                onClick={handleCompleteOrder}
                disabled={isUpdating}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[120px]"
              >
                {isUpdating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Updating...
                  </span>
                ) : (
                  "Complete"
                )}
              </button>
            )}

            {(order.status === "PENDING" || order.status === "ACCEPTED") && (
              <button
                onClick={handleCancelOrder}
                disabled={isUpdating}
                className="px-6 py-3 border border-red-300 text-red-600 hover:bg-red-50 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[120px]"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">🍜</div>
      <h3 className="text-xl font-semibold text-gray-700 mb-2">
        Kitchen is all caught up!
      </h3>
      <p className="text-gray-500">
        No active orders at the moment. New orders will appear here
        automatically.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-white rounded-2xl shadow-sm p-6 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-20 bg-gray-200 rounded" />
              <div className="h-3 w-16 bg-gray-200 rounded" />
            </div>
            <div className="h-4 w-32 bg-gray-200 rounded" />
            <div className="h-6 w-16 bg-gray-200 rounded" />
            <div className="h-6 w-20 bg-gray-200 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("active");
  const orderRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  // Clear highlight after animation
  useEffect(() => {
    if (highlightedOrderId) {
      const timer = setTimeout(() => {
        setHighlightedOrderId(null);
      }, 3000); // Clear highlight after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [highlightedOrderId]);

  // Handle clicking on a notification to scroll to and highlight the order
  const handleOrderNotificationClick = useCallback((orderId: string) => {
    setHighlightedOrderId(orderId);
    const orderElement = orderRefs.current.get(orderId);
    if (orderElement) {
      orderElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const { data, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: adminOrdersApi.getActiveOrders,
    refetchInterval: POLLING_INTERVAL,
    select: (response) => {
      // Sort by createdAt descending (newest first)
      const orders = response.data || [];
      return orders.sort(
        (a: OrderWithItems, b: OrderWithItems) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
  });

  // Mutation for updating order status with optimistic updates
  const updateStatusMutation = useMutation({
    mutationFn: ({
      orderId,
      status,
    }: {
      orderId: string;
      status: "ACCEPTED" | "COMPLETED" | "CANCELLED";
    }) => adminOrdersApi.updateOrderStatus(orderId, status),
    onMutate: async ({ orderId, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["admin", "orders"] });

      // Snapshot the previous value
      const previousOrders = queryClient.getQueryData(["admin", "orders"]);

      // Optimistically update the order status
      queryClient.setQueryData(
        ["admin", "orders"],
        (old: { data: OrderWithItems[] } | undefined) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((order: OrderWithItems) =>
              order.id === orderId ? { ...order, status } : order
            ),
          };
        }
      );

      return { previousOrders };
    },
    onError: (_err, _variables, context) => {
      // Rollback on error
      if (context?.previousOrders) {
        queryClient.setQueryData(["admin", "orders"], context.previousOrders);
      }
    },
    onSettled: () => {
      // Refetch after mutation settles
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    },
  });

  const handleUpdateStatus = (
    orderId: string,
    status: "ACCEPTED" | "COMPLETED" | "CANCELLED"
  ) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  const orders = data || [];
  const lastPolled = dataUpdatedAt
    ? formatDistanceToNow(new Date(dataUpdatedAt), { addSuffix: true })
    : null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#FEF9EF]">
      {/* Notification Manager for new order alerts */}
      <NotificationManager
        orders={orders}
        isLoading={isLoading}
        onOrderClick={handleOrderNotificationClick}
      />

      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "#FFB800" }}>
              Admin Dashboard
            </h1>
            <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-3xl border border-gray-300 hover:bg-gray-100 transition-all"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            <Link
              to="/admin/dashboard"
              className="px-3 py-4 text-sm font-medium text-yellow-600 border-b-2 border-yellow-500"
            >
              Orders
            </Link>
            <Link
              to="/admin/menu"
              className="px-3 py-4 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent hover:border-gray-300 transition-colors"
            >
              Menu
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Session Summary */}
        <div className="mb-8">
          <SessionSummary />
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("active")}
              className={`px-6 py-3 font-medium text-sm transition-colors ${
                activeTab === "active"
                  ? "border-b-2 border-yellow-500 text-yellow-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Active Orders
              {orders.length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                  {orders.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-6 py-3 font-medium text-sm transition-colors ${
                activeTab === "history"
                  ? "border-b-2 border-yellow-500 text-yellow-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              History
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "active" ? (
          <>
            {/* Order Queue Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Order Queue</h2>
              {lastPolled && (
                <p className="text-sm text-gray-500">Last updated: {lastPolled}</p>
              )}
            </div>

            {/* Order List */}
            <div className="space-y-4">
              {isLoading ? (
                <LoadingState />
              ) : orders.length === 0 ? (
                <EmptyState />
              ) : (
                orders.map((order: OrderWithItems) => (
                  <div
                    key={order.id}
                    ref={(el) => {
                      if (el) {
                        orderRefs.current.set(order.id, el);
                      }
                    }}
                  >
                    <OrderRow
                      order={order}
                      onUpdateStatus={handleUpdateStatus}
                      isUpdating={updateStatusMutation.isPending}
                      isHighlighted={highlightedOrderId === order.id}
                    />
                  </div>
                ))
              )}
            </div>

            {/* Stats Summary */}
            {orders.length > 0 && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
                  <p className="text-3xl font-bold" style={{ color: "#FFB800" }}>
                    {
                      orders.filter((o: OrderWithItems) => o.status === "PENDING")
                        .length
                    }
                  </p>
                  <p className="text-gray-600">Pending Orders</p>
                </div>
                <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
                  <p className="text-3xl font-bold text-blue-600">
                    {
                      orders.filter((o: OrderWithItems) => o.status === "ACCEPTED")
                        .length
                    }
                  </p>
                  <p className="text-gray-600">In Progress</p>
                </div>
                <div className="bg-white rounded-2xl p-6 text-center shadow-sm">
                  <p className="text-3xl font-bold text-green-600">
                    {orders.length}
                  </p>
                  <p className="text-gray-600">Total Active</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <OrderHistory />
        )}
      </main>
    </div>
  );
}
