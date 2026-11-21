import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ChevronRight,
  Store,
  Phone,
  MapPin,
  LogOut,
  Mail,
  ReceiptText,
  Package,
  CalendarDays,
  Plus,
  LoaderCircle,
} from "lucide-react";
import {
  PAGE_ROUTE_PATH,
  API_ACTION,
  MODAL_TITLE,
  MESSAGE,
} from "../../../config";
import { formatDate, formatPrice } from "../../utils/helper";
import { useAuth } from "../../contexts/AuthContext";
import { useApi } from "../../api/useApi";
import SellerRegisterModal from "./SellerRegisterModal";
import { useModal } from "../../contexts/ModalContext";
import { ConfirmationModal } from "../../components/custom";

interface OrderItem {
  productName: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
}

interface Order {
  id: number;
  status: string;
  subtotal: number;
  productDiscount: number;
  shippingService: string;
  shippingCost: number;
  shippingDiscount: number;
  totalPayable: number;
  createdAt: string;
  items: OrderItem[];
}

function Profile() {
  const { user, handleLogout } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();
  const { handleOpenModalAlert } = useModal();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isSellerModalOpen, setIsSellerModalOpen] = useState(false);

  const [orderToCancel, setOrderToCancel] = useState<number | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(
    null,
  );

  const initial = user?.name?.trim().charAt(0).toUpperCase() || "?";
  const address = user?.addresses?.[0];
  const formattedAddress = address
    ? [
        address.street,
        address.district,
        address.city,
        address.province,
        address.postalCode,
      ]
        .filter(Boolean)
        .join(", ")
    : "No address available";

  // Order history
  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoadingOrders(true);

      try {
        const response = await request({
          method: "GET",
          endpoint: API_ACTION.ORDERS.GET_MY_ORDERS,
          payload: {},
          showModal: false,
        });

        if (response?.success) {
          setOrders(response.data || []);
        } else {
          setOrders([]);
          handleOpenModalAlert({
            title: MODAL_TITLE.FAILED,
            message: MESSAGE.RETREVE_DATA_FAILED,
          });
        }
      } finally {
        setIsLoadingOrders(false);
      }
    };

    fetchOrders();
  }, []);

  // Logout
  const handleClickLogout = () => {
    handleLogout();

    navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, {
      replace: true,
    });
  };

  // Seller button
  const handleClickSellerPage = () => {
    navigate(PAGE_ROUTE_PATH.SELLER.SELLER_DASHBOARD);
  };

  // Order status
  const getOrderStatus = (status: string) => {
    const statusMap: Record<
      string,
      {
        label: string;
        className: string;
      }
    > = {
      PENDING: {
        label: "Pending",
        className: "bg-yellow-100 text-yellow-700",
      },
      PAID: {
        label: "Paid",
        className: "bg-green-100 text-green-700",
      },
      CANCELLED: {
        label: "Cancelled",
        className: "bg-red-100 text-red-700",
      },
    };

    return (
      statusMap[status] || {
        label: status,
        className: "bg-gray-100 text-gray-700",
      }
    );
  };

  const handleConfirmCancelOrder = async () => {
    if (!orderToCancel || cancellingOrderId !== null) return;

    const targetId = orderToCancel;
    setCancellingOrderId(targetId);
    setOrderToCancel(null);

    try {
      const response = await request({
        method: "PATCH",
        endpoint: API_ACTION.ORDERS.CANCEL_ORDER(targetId),
        showModal: false,
      });

      if (!response?.success) {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.CANCEL_ORDER_FAILED,
        });
        return;
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === targetId
            ? { ...order, status: response.data?.status ?? "CANCELLED" }
            : order,
        ),
      );

      handleOpenModalAlert({
        title: MODAL_TITLE.SUCCESS,
        message: MESSAGE.CANCEL_ORDER_SUCCESS,
      });
    } catch (error) {
      console.error("Failed to cancel order:", error);
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.DEFAULT_ERROR,
      });
    } finally {
      setCancellingOrderId(null);
    }
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <section className="rounded-2xl border border-button/60 bg-background p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-text text-2xl font-bold text-background">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-primary-text/60">Account</p>
              <h1 className="truncate text-xl font-bold text-primary-text">
                {user?.name || "User"}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClickLogout}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-red-500/40 px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        <div className="mt-6 space-y-4 border-t border-button/40 pt-5">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary-text/60" />
            <div className="min-w-0">
              <p className="text-xs text-primary-text/60">Email</p>
              <p className="break-all text-sm font-medium text-primary-text">
                {user?.email || "-"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary-text/60" />
            <div className="min-w-0">
              <p className="text-xs text-primary-text/60">Phone Number</p>
              <p className="text-sm font-medium text-primary-text">
                {user?.phone || "-"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-text/60" />
            <div className="min-w-0">
              <p className="text-xs text-primary-text/60">Address</p>
              <p className="text-sm font-medium leading-relaxed text-primary-text">
                {address?.recipientName && (
                  <span className="block">{address.recipientName}</span>
                )}
                {formattedAddress}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Store className="h-5 w-5 text-primary-text" />
          <h2 className="text-lg font-semibold text-primary-text">
            Dashboard Seller
          </h2>
        </div>

        <div className="mt-4 rounded-2xl border border-button/60 bg-background p-5">
          {user && user.sellerId === 0 ? (
            <button
              type="button"
              onClick={() => setIsSellerModalOpen(true)}
              className="group mt-4 flex w-full flex-col gap-4 rounded-2xl border border-button/60 bg-background p-5 text-left transition-colors hover:bg-button-hover/60 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>
                <span className="block font-semibold text-primary-text">
                  Become a Seller
                </span>
                <span className="mt-1 block text-sm text-primary-text/60">
                  Create your own store and start selling products on Eashop.
                </span>
              </span>

              <span className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-text px-4 py-3 text-sm font-semibold text-background transition-opacity group-hover:opacity-90">
                <Plus className="h-4 w-4" />
                Create Seller Account
              </span>
            </button>
          ) : user && user.sellerId !== 0 ? (
            <button
              type="button"
              onClick={handleClickSellerPage}
              className="group mt-4 flex w-full items-center gap-4 rounded-2xl border border-button/60 bg-background p-5 text-left transition-colors hover:bg-button-hover/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary-text">
                <Store className="h-5 w-5" />
              </span>

              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold text-primary-text">
                  Manage your store
                </span>
                <span className="text-xs text-primary-text/60">
                  Order History, Manage Product & Manage Voucher
                </span>
              </span>

              <ChevronRight className="h-4 w-4 shrink-0 text-primary-text/40 transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : null}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-5 w-5 text-primary-text" />
          <h2 className="text-lg font-semibold text-primary-text">
            Order History
          </h2>
        </div>

        {isLoadingOrders ? (
          <div className="mt-4 flex items-center justify-center rounded-2xl border border-button/60 p-10">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary-text/60" />
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-button p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-primary-text/30" />

            <p className="mt-3 text-sm text-primary-text/60">
              You haven&apos;t placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {orders.map((order) => {
              const status = getOrderStatus(order.status);
              const isCancelling = cancellingOrderId === order.id;

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-button/60 bg-background p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-primary-text">
                        Order #{order.id}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-primary-text/60">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(order.createdAt)}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-button/40 pt-4">
                    {order.items?.map((item, index) => (
                      <div
                        key={`${order.id}-${index}`}
                        className="flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-primary-text">
                            {item.productName}
                          </p>
                          <p className="mt-1 text-xs text-primary-text/60">
                            {formatPrice(item.unitPrice)} × {item.quantity}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-medium text-primary-text">
                          {formatPrice(item.lineSubtotal)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-button/40 pt-3">
                    <div>
                      <span className="block text-xs text-primary-text/60">
                        Total Pembayaran
                      </span>
                      <span className="text-base font-bold text-primary-text">
                        {formatPrice(order.totalPayable)}
                      </span>
                    </div>

                    {order.status === "PENDING" && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={() => setOrderToCancel(order.id)}
                          className="rounded-xl border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isCancelling ? "Cancelling..." : "Cancel Order"}
                        </button>

                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={() =>
                            navigate(
                              PAGE_ROUTE_PATH.PAYMENT_PROCESS.GET_PAYMENT_URL(
                                order.id,
                              ),
                              {
                                state: {
                                  canAccessPayment: true,
                                  order,
                                },
                              },
                            )
                          }
                          className="rounded-xl bg-primary-text px-4 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Pay Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {orderToCancel !== null && (
        <ConfirmationModal
          open={orderToCancel !== null}
          title={`Cancel Order #${orderToCancel ?? ""}`}
          message={MESSAGE.CANCEL_ORDER_CONFIRMATION}
          onConfirm={handleConfirmCancelOrder}
          onCancel={() => setOrderToCancel(null)}
        />
      )}

      <SellerRegisterModal
        open={isSellerModalOpen}
        onClose={() => setIsSellerModalOpen(false)}
      />
    </div>
  );
}

export default Profile;
