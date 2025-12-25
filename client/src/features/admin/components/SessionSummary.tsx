import { useQuery } from "@tanstack/react-query";
import { adminOrdersApi } from "../../../lib/api";

interface OrderSummaryData {
  orderCount: number;
  totalRevenue: number;
}

export function SessionSummary() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "orders", "summary"],
    queryFn: () => adminOrdersApi.getOrderSummary(),
    refetchInterval: 60000, // Refresh every minute
    select: (response): OrderSummaryData => response.data,
  });

  if (isError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
        <p className="text-red-600 font-medium">Failed to load summary</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Session Summary
      </h3>

      <div className="grid grid-cols-2 gap-6">
        {/* Orders Today */}
        <div className="text-center">
          <p
            className="text-4xl font-bold"
            style={{ color: "#FFB800" }}
          >
            {isLoading ? (
              <span className="inline-block w-12 h-10 bg-gray-200 rounded animate-pulse" />
            ) : (
              data?.orderCount ?? 0
            )}
          </p>
          <p className="text-gray-600 mt-1">Orders Today</p>
        </div>

        {/* Total Revenue */}
        <div className="text-center">
          <p className="text-4xl font-bold text-green-600">
            {isLoading ? (
              <span className="inline-block w-24 h-10 bg-gray-200 rounded animate-pulse" />
            ) : (
              `$${(data?.totalRevenue ?? 0).toFixed(2)}`
            )}
          </p>
          <p className="text-gray-600 mt-1">Total Revenue</p>
        </div>
      </div>
    </div>
  );
}
