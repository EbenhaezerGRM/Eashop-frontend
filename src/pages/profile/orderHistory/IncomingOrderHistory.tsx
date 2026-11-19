import { ArrowLeft, ReceiptText } from "lucide-react";
import { Link } from "react-router";
import { PAGE_ROUTE_PATH } from "../../../../config";

interface IncomingOrder {
  id: string;
  date: string;
  total: number;
}

// TODO: replace with the shop's real incoming orders (from context/store/API).
const orders: IncomingOrder[] = [
  {
    id: "ESH-20261018-001",
    date: "18 Oct 2026",
    total: 500000,
  },
  {
    id: "ESH-20261012-009",
    date: "12 Oct 2026",
    total: 200000,
  },
  {
    id: "ESH-20261005-014",
    date: "5 Oct 2026",
    total: 80000,
  },
];

function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")},00`;
}

function IncomingOrderHistory() {
  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <Link
        to={PAGE_ROUTE_PATH.PROFILE.PROFILE}
        className="inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Profile
      </Link>
      <div className="flex items-center gap-2">
        <ReceiptText className="h-5 w-5 text-primary-text" />
        <h1 className="text-lg font-semibold text-primary-text">
          Incoming Order History
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-button p-10 text-center">
          <p className="text-sm text-primary-text/60">
            You don&apos;t have any incoming orders yet.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col gap-3 rounded-2xl border border-button/60 bg-background p-4"
            >
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-primary-text">
                  {order.id}
                </span>
                <span className="text-xs text-primary-text/60">
                  {order.date}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-button/40 pt-3">
                <span className="text-xs text-primary-text/60">Total</span>
                <span className="text-sm font-bold text-primary-text">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default IncomingOrderHistory;
