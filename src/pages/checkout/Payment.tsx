import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { LoaderCircle, Lock, ReceiptText, ShieldCheck } from "lucide-react";
import {
  API_ACTION,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
} from "../../../config";
import { Button } from "../../components/custom";
import { useApi } from "../../api/useApi";
import { useModal } from "../../contexts/ModalContext";
import { formatPrice } from "../../utils/helper";

interface OrderItem {
  id: number;
  productId?: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
}

interface CheckoutOrder {
  id: number;
  userId?: number;
  addressId?: number;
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

interface PaymentMethodState {
  id: string;
  name: string;
  note: string;
}

interface PaymentLocationState {
  canAccessPayment?: boolean;
  order?: CheckoutOrder;
  paymentMethod?: PaymentMethodState;
}

function Payment() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();

  // Tangkap state awal sebelum history dibersihkan
  const initialStateRef = useRef<PaymentLocationState>(
    (location.state as PaymentLocationState) || {},
  );

  const [order, setOrder] = useState<CheckoutOrder | null>(
    initialStateRef.current.order ?? null,
  );

  const [isValidating, setIsValidating] = useState(true);
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    const canAccess = Boolean(initialStateRef.current.canAccessPayment);
    const numericOrderId = Number(orderId);

    // 1. Tolak jika URL ditembak langsung atau diakses ulang lewat tombol Back/Forward
    if (!canAccess || !numericOrderId) {
      navigate(PAGE_ROUTE_PATH.PROFILE.PROFILE, { replace: true });
      return;
    }

    // 2. Hapus state dari history entry agar tombol Back browser tidak bisa membuka halaman ini lagi
    window.history.replaceState({}, document.title);

    // 3. Validasi status PENDING langsung ke API berdasarkan :orderId
    const verifyPendingOrder = async () => {
      try {
        const response = await request({
          method: "GET",
          endpoint: API_ACTION.ORDERS.GET_MY_ORDERS,
          showModal: false,
        });

        const matchedOrder: CheckoutOrder | undefined = response?.data?.find(
          (item: CheckoutOrder) => item.id === numericOrderId,
        );

        // Jika order tidak ditemukan atau sudah bukan PENDING (PAID / CANCELLED), arahkan ke Profile
        if (!matchedOrder || matchedOrder.status !== "PENDING") {
          navigate(PAGE_ROUTE_PATH.PROFILE.PROFILE, { replace: true });
          return;
        }

        setOrder(matchedOrder);
      } catch {
        navigate(PAGE_ROUTE_PATH.PROFILE.PROFILE, { replace: true });
      } finally {
        setIsValidating(false);
      }
    };

    verifyPendingOrder();
  }, [orderId, navigate, request]);

  if (isValidating || !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle className="h-7 w-7 animate-spin text-primary-text/60" />
      </div>
    );
  }

  const handleConfirmPayment = async () => {
    setIsPaying(true);

    try {
      const response = await request({
        method: "POST",
        endpoint: API_ACTION.CHECKOUT.PAYMENT,
        payload: {
          orderId: order.id,
        },
        showModal: false,
      });

      if (!response?.success) {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.PAYMENT_FAILED,
        });
        return;
      }

      navigate(PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT_SUCCESS, {
        replace: true,
        state: {
          fromPayment: true,
          payment: response.data,
          order,
        },
      });
    } catch (error) {
      console.error("Failed to process payment:", error);
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-button/70 bg-accent px-3.5 py-1 text-xs font-semibold text-primary-text">
            <Lock className="h-3.5 w-3.5" />
            Payment Simulation
          </span>
          <h1 className="mt-3 text-2xl font-bold text-primary-text sm:text-3xl">
            Complete Your Payment
          </h1>
          <p className="mt-1.5 text-sm text-primary-text/60">
            Order #{order.id} has been created. Confirm below to simulate
            payment.
          </p>
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-button/60 bg-background shadow-sm">
          <div className="border-b border-button/40 bg-accent/60 px-5 py-6 text-center sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-text/60">
              Total Amount to Pay
            </p>
            <p className="mt-2 text-3xl font-bold text-primary-text sm:text-4xl">
              {formatPrice(order.totalPayable)}
            </p>
            <span className="mt-3 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
              Status: {order.status}
            </span>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-button/40 pb-4">
              <p className="text-xs text-primary-text/60">Shipping</p>
              <p className="text-sm font-medium text-primary-text">
                {order.shippingService}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-primary-text">
                <ReceiptText className="h-4 w-4" />
                <span>Order Summary ({order.items?.length || 0} items)</span>
              </div>

              <div className="mt-3 divide-y divide-button/40 rounded-xl border border-button/50 px-4">
                {order.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-primary-text">
                        {item.productName}
                      </p>
                      <p className="text-xs text-primary-text/60">
                        {formatPrice(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 font-medium text-primary-text">
                      {formatPrice(item.lineSubtotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-primary-text/60">
                  <span>Subtotal</span>
                  <span className="font-medium text-primary-text">
                    {formatPrice(order.subtotal)}
                  </span>
                </div>

                {order.productDiscount > 0 && (
                  <div className="flex justify-between text-primary-text/60">
                    <span>Product Discount</span>
                    <span className="font-medium text-emerald-700">
                      −{formatPrice(order.productDiscount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-primary-text/60">
                  <span>Shipping Cost</span>
                  <span className="font-medium text-primary-text">
                    {formatPrice(order.shippingCost)}
                  </span>
                </div>

                {order.shippingDiscount > 0 && (
                  <div className="flex justify-between text-primary-text/60">
                    <span>Shipping Discount</span>
                    <span className="font-medium text-emerald-700">
                      −{formatPrice(order.shippingDiscount)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="bold"
                fullWidth
                disabled={isPaying}
                onClick={handleConfirmPayment}
              >
                {isPaying ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Processing Payment...
                  </span>
                ) : (
                  `Pay ${formatPrice(order.totalPayable)}`
                )}
              </Button>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-primary-text/50">
                <ShieldCheck className="h-4 w-4" />
                <span>Simulated instant payment confirmation</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Payment;
