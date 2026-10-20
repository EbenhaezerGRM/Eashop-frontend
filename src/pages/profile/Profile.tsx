import { Link } from "react-router";
import {
  ChevronRight,
  ClipboardList,
  Package,
  ReceiptText,
  Store,
  Ticket,
} from "lucide-react";
import { PAGE_ROUTE_PATH } from "../../../config";

// type OrderStatus = "Pending" | "Shipped" | "Completed" | "Cancelled";

interface Order {
  id: string;
  date: string;
  // status: OrderStatus;
  total: number;
}

const user = {
  name: "Ayu Lestari",
};

const orders: Order[] = [
  {
    id: "ESH-20261018-001",
    date: "18 Oct 2026",
    // status: "Shipped",
    total: 500000,
  },
  {
    id: "ESH-20261005-014",
    date: "5 Oct 2026",
    // status: "Completed",
    total: 80000,
  },
  {
    id: "ESH-20260921-007",
    date: "21 Sep 2026",
    // status: "Cancelled",
    total: 600000,
  },
];

const shopMenus = [
  {
    label: "Order",
    description: "Manage incoming orders",
    path: PAGE_ROUTE_PATH.SHOP_ORDER,
    icon: ClipboardList,
  },
  {
    label: "Product",
    description: "Manage your products",
    path: PAGE_ROUTE_PATH.SHOP_PRODUCT,
    icon: Package,
  },
  {
    label: "Voucher",
    description: "Manage your vouchers",
    path: PAGE_ROUTE_PATH.SHOP_VOUCHER,
    icon: Ticket,
  },
];

// const statusClass: Record<OrderStatus, string> = {
//   Pending: "bg-button text-primary-text",
//   Shipped: "border border-primary-text text-primary-text",
//   Completed: "bg-primary-text text-background",
//   Cancelled: "border border-red-500/40 text-red-500",
// };

function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")},00`;
}

function Profile() {
  const initial = user.name.trim().charAt(0).toUpperCase();

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <section className="flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-text text-2xl font-bold text-background">
          {initial}
        </div>

        <div className="min-w-0">
          <p className="text-xs text-primary-text/60">Account</p>
          <h1 className="truncate text-xl font-bold text-primary-text">
            {user.name}
          </h1>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Store className="h-5 w-5 text-primary-text" />
          <h2 className="text-lg font-semibold text-primary-text">Your Shop</h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {shopMenus.map((menu) => {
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
                  <span className="truncate text-xs text-primary-text/60">
                    {menu.description}
                  </span>
                </span>

                <ChevronRight className="h-4 w-4 shrink-0 text-primary-text/40 transition-transform group-hover:translate-x-0.5" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-5 w-5 text-primary-text" />
          <h2 className="text-lg font-semibold text-primary-text">
            Order History
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-button p-10 text-center">
            <p className="text-sm text-primary-text/60">
              You haven&apos;t placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {orders.map((order) => (
              <div className="flex flex-col gap-3 rounded-2xl border border-button/60 bg-background p-4 transition-colors hover:bg-button-hover/60">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-primary-text">
                      {order.id}
                    </span>
                    <span className="text-xs text-primary-text/60">
                      {order.date}
                    </span>
                  </div>

                  {/* <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${statusClass[order.status]}`}
                  >
                    {order.status}
                  </span> */}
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
      </section>
    </div>
  );
}

export default Profile;
