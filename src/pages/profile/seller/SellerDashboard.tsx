import { Link } from "react-router";
import {
  Package,
  Ticket,
  ChevronRight,
  Store,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PAGE_ROUTE_PATH } from "../../../../config";
import { formatPrice } from "../../../utils/formatPrice";
import { useApi } from "../../../api/useApi";

const sellerMenus = [
  {
    label: "Manage Products",
    description: "Manage your products and inventory",
    path: PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT,
    icon: Package,
  },
  {
    label: "Manage Vouchers",
    description: "Create and manage store vouchers",
    path: PAGE_ROUTE_PATH.SELLER.MANAGE_VOUCHER,
    icon: Ticket,
  },
];

interface SellerProfile {
  sellerId: number;
  userId: number;
  storeName: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface SellerOrderItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  lineSubtotal: number;
}

interface SellerOrder {
  id: number;
  customerName: string;
  status: string;
  totalPayable: number;
  createdAt: string;
  items: SellerOrderItem[];
}

function SellerDashboard() {
  const { request } = useApi();

  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState("");

  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(
    null,
  );

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  const retrieveSellerProfile = async () => {
    setIsLoadingProfile(true);

    try {
      const response = await request({
        method: "GET",
        endpoint: "/sellers/me/profile",
      });

      if (response?.success) {
        setSellerProfile(response.data);
      }
    } catch (error) {
      console.error("Failed to retrieve seller profile:", error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Order History API Integration
  const retrieveOrderHistory = async () => {
    setIsLoadingOrders(true);
    setOrderError("");

    try {
      /*
       * TODO: Integrate Seller Order History API
       *
       * Example:
       *
       * const response = await request({
       *   method: "GET",
       *   endpoint: API_ACTION.SELLER.GET_ORDERS,
       * });
       *
       * if (response?.success) {
       *   setOrders(response.data || []);
       * }
       */

      // Temporary empty data until API is integrated
      setOrders([]);
    } catch (error) {
      console.error("Failed to retrieve seller orders:", error);
      setOrderError("Failed to load order history.");
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    retrieveSellerProfile();
    retrieveOrderHistory();
  }, []);

  // Order Status
  const getOrderStatus = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      PENDING: {
        label: "Pending",
        className: "bg-yellow-100 text-yellow-700",
      },
      PROCESSING: {
        label: "Processing",
        className: "bg-blue-100 text-blue-700",
      },
      PAID: {
        label: "Paid",
        className: "bg-green-100 text-green-700",
      },
      SHIPPED: {
        label: "Shipped",
        className: "bg-purple-100 text-purple-700",
      },
      COMPLETED: {
        label: "Completed",
        className: "bg-green-100 text-green-700",
      },
      CANCELLED: {
        label: "Cancelled",
        className: "bg-red-100 text-red-700",
      },
    };

    return (
      statusConfig[status] || {
        label: status,
        className: "bg-gray-100 text-gray-700",
      }
    );
  };

  // Render Order History
  const renderOrderHistory = () => {
    if (isLoadingOrders) {
      return (
        <div className="py-12 text-center text-sm text-primary-text/60">
          Loading orders...
        </div>
      );
    }

    if (orderError) {
      return (
        <div className="py-12 text-center">
          <p className="text-sm text-red-500">{orderError}</p>

          <button
            type="button"
            onClick={retrieveOrderHistory}
            className="mt-3 text-sm font-medium text-primary-text underline"
          >
            Try Again
          </button>
        </div>
      );
    }

    if (orders.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent">
            <ClipboardList className="h-6 w-6 text-primary-text/60" />
          </div>

          <p className="mt-4 font-medium text-primary-text">No orders yet</p>

          <p className="mt-1 text-sm text-primary-text/60">
            Orders from your customers will appear here.
          </p>
        </div>
      );
    }

    return (
      <div className="divide-y divide-button/40">
        {orders.map((order) => {
          const status = getOrderStatus(order.status);

          return (
            <div key={order.id} className="py-5 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-primary-text">
                    Order #{order.id}
                  </p>

                  <p className="mt-1 text-xs text-primary-text/60">
                    {new Date(order.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>

                  <p className="mt-1 text-sm text-primary-text">
                    Customer: {order.customerName}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {order.items.map((item, index) => (
                  <div
                    key={`${order.id}-${index}`}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-primary-text">{item.productName}</p>

                      <p className="text-xs text-primary-text/60">
                        {item.quantity} × {formatPrice(item.unitPrice)}
                      </p>
                    </div>

                    <p className="shrink-0 font-medium text-primary-text">
                      {formatPrice(item.lineSubtotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-button/40 pt-3">
                <span className="text-sm text-primary-text/60">
                  Order Total
                </span>

                <span className="font-semibold text-primary-text">
                  {formatPrice(order.totalPayable)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <Link
        to={PAGE_ROUTE_PATH.PROFILE.PROFILE}
        className="inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Profile
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary-text">
          <Store className="h-6 w-6" />
        </div>

        <div>
          <p className="text-sm text-primary-text/60">Seller Dashboard</p>
          <h1 className="text-xl font-bold text-primary-text">
            {isLoadingProfile
              ? "Loading store..."
              : sellerProfile?.storeName || "My Store"}
          </h1>
          {sellerProfile?.description && (
            <p className="mt-1 text-sm text-primary-text/60">
              {sellerProfile.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {sellerMenus.map((menu) => {
          const Icon = menu.icon;

          return (
            <Link
              key={menu.path}
              to={menu.path}
              className="group flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-4 transition-colors hover:bg-button-hover/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary-text">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold text-primary-text">
                  {menu.label}
                </span>
                <span className="mt-1 text-xs text-primary-text/60">
                  {menu.description}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-primary-text/40 transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>

      <section className="mt-10 rounded-2xl border border-button/60 bg-background p-5 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-primary-text">
              Order History
            </h2>
            <p className="mt-1 text-sm text-primary-text/60">
              Orders received from your customers
            </p>
          </div>

          <button
            type="button"
            onClick={retrieveOrderHistory}
            disabled={isLoadingOrders}
            className="text-sm font-medium text-primary-text/70 transition-colors hover:text-primary-text disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {renderOrderHistory()}
      </section>
    </div>
  );
}

export default SellerDashboard;
