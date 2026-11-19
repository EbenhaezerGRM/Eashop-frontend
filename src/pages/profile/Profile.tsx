import { Link, useNavigate } from "react-router";
import {
  ChevronRight,
  ClipboardList,
  Package,
  ReceiptText,
  Store,
  Ticket,
  Phone,
  MapPin,
  LogOut,
  Mail,
} from "lucide-react";
import { PAGE_ROUTE_PATH } from "../../../config";
import { formatPrice } from "../../utils/formatPrice";
import { useAuth } from "../../contexts/AuthContext";

interface Order {
  id: string;
  date: string;
  total: number;
}

const orders: Order[] = [
  {
    id: "ESH-20261018-001",
    date: "18 Oct 2026",
    total: 500000,
  },
  {
    id: "ESH-20261005-014",
    date: "5 Oct 2026",
    total: 80000,
  },
  {
    id: "ESH-20260921-007",
    date: "21 Sep 2026",
    total: 600000,
  },
];

const shopMenus = [
  {
    label: "Order",
    description: "Manage incoming orders",
    path: PAGE_ROUTE_PATH.PROFILE.INCOMING_ORDER_HISTORY,
    icon: ClipboardList,
  },
  {
    label: "Product",
    description: "Manage your products",
    path: PAGE_ROUTE_PATH.PROFILE.MANAGE_PRODUCT,
    icon: Package,
  },
  {
    label: "Voucher",
    description: "Manage your vouchers",
    path: PAGE_ROUTE_PATH.PROFILE.MANAGE_VOUCHER,
    icon: Ticket,
  },
];

function Profile() {
  const navigate = useNavigate();
  const { user, handleLogout } = useAuth();

  const defaultAddress =
    user?.addresses?.find((address) => address.isDefault) ??
    user?.addresses?.[0];

  const initial = user?.name?.trim().charAt(0).toUpperCase() || "?";
  const formattedAddress = defaultAddress
    ? [
        defaultAddress.street,
        defaultAddress.district,
        defaultAddress.city,
        defaultAddress.province,
        defaultAddress.postalCode,
      ]
        .filter(Boolean)
        .join(", ")
    : "No address available";

  const handleClickLogout = () => {
    handleLogout();

    navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, {
      replace: true,
    });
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
                {defaultAddress?.recipientName && (
                  <span className="block">{defaultAddress.recipientName}</span>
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
            Order History Dummy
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
              <div
                key={order.id}
                className="flex flex-col gap-3 rounded-2xl border border-button/60 bg-background p-4 transition-colors"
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
      </section>
    </div>
  );
}

export default Profile;
