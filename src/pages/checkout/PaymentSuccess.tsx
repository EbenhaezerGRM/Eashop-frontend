import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { PAGE_ROUTE_PATH } from "../../../config";
import { Button } from "../../components/custom";
import { formatDate, formatPrice, formatTime } from "../../utils/helper";

interface PaymentData {
  id: number;
  orderId: number;
  provider: string;
  status: string;
  amount: number;
  transactionId: string;
  paidAt: string;
}

interface OrderSummary {
  id: number;
  shippingService?: string;
  totalPayable: number;
  items?: {
    id: number;
    productName: string;
    quantity: number;
    lineSubtotal: number;
  }[];
}

interface PaymentSuccessLocationState {
  fromPayment?: boolean;
  payment?: PaymentData;
  order?: OrderSummary;
}

function PaymentSuccess() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialState = (location.state as PaymentSuccessLocationState) || {};

  // Tangkap izin akses & data transaksi sekali saja saat mount
  const [hasValidAccess] = useState(() =>
    Boolean(initialState.fromPayment && initialState.payment),
  );
  const [payment] = useState<PaymentData | undefined>(initialState.payment);
  const [order] = useState<OrderSummary | undefined>(initialState.order);

  useEffect(() => {
    if (!hasValidAccess || !payment) {
      navigate(PAGE_ROUTE_PATH.HOME, { replace: true });
      return;
    }

    if (location.state?.fromPayment) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [hasValidAccess, payment, location.pathname, location.state, navigate]);

  if (!hasValidAccess || !payment) {
    return null;
  }

  const formattedPaidAt = payment.paidAt
    ? `${formatDate(payment.paidAt)}, ${formatTime(payment.paidAt)}`
    : "-";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center py-8 text-center">
        <CheckCircle2
          className="h-20 w-20 text-primary-text"
          strokeWidth={1.5}
        />

        <p className="mt-6 text-base text-primary-text">
          We have received your payment, your goods will be sent immediately.
        </p>
        <p className="mt-2 text-xl font-bold text-primary-text">Thank You!</p>

        <div className="mt-6 w-full rounded-2xl border border-button/60 bg-accent/30 p-5 text-left">
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-primary-text/60">Order ID</span>
              <span className="font-semibold text-primary-text">
                #{payment.orderId}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <span className="shrink-0 text-primary-text/60">
                Transaction ID
              </span>
              <span className="break-all text-right font-mono text-xs font-medium text-primary-text">
                {payment.transactionId}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-primary-text/60">Date & Time</span>
              <span className="font-medium text-primary-text">
                {formattedPaidAt}
              </span>
            </div>

            {order?.shippingService && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-primary-text/60">Shipping</span>
                <span className="font-medium text-primary-text">
                  {order.shippingService}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <span className="text-primary-text/60">Status</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {payment.status}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-button/50 pt-3.5">
            <span className="text-sm font-semibold text-primary-text">
              Total Paid
            </span>
            <span className="text-base font-bold text-primary-text">
              {formatPrice(payment.amount ?? order?.totalPayable ?? 0)}
            </span>
          </div>
        </div>

        <Button
          variant="bold"
          className="mt-8 w-full max-w-xs"
          onClick={() => navigate(PAGE_ROUTE_PATH.HOME, { replace: true })}
        >
          OK
        </Button>
      </div>
    </div>
  );
}

export default PaymentSuccess;
