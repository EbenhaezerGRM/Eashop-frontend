import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  Store,
  TicketPercent,
} from "lucide-react";
import { PAGE_ROUTE_PATH } from "../../../config";
import {
  Accordion,
  Button,
  CheckButton,
  Modal,
  RadioButton,
} from "../../components/custom";
import { shopBag } from "../../assets";

interface CartItem {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

interface Voucher {
  id: string;
  storeId?: string;
  title: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  maxDiscount?: number;
  minSpend: number;
}

interface DeliveryOption {
  id: string;
  name: string;
  estimate: string;
  fee: number;
}

interface PaymentOption {
  id: string;
  name: string;
  note: string;
}

interface StoreGroup {
  storeId: string;
  storeName: string;
  items: CartItem[];
}

const address = {
  name: "Budi Santoso",
  phone: "0812-3456-7890",
  detail:
    "Jl. Kemang Pratama Raya No. 12, Bekasi Selatan, Kota Bekasi, Jawa Barat 17148",
};

const items: CartItem[] = [
  {
    id: "p1",
    storeId: "store-beauty",
    storeName: "Eashop Beauty Store",
    name: "Kaos Oversize Cotton",
    image: shopBag,
    quantity: 2,
    price: 149000,
  },
  {
    id: "p2",
    storeId: "store-beauty",
    storeName: "Eashop Beauty Store",
    name: "Celana Chino Slim Fit",
    image: shopBag,
    quantity: 1,
    price: 289000,
  },
  {
    id: "p3",
    storeId: "store-fashion",
    storeName: "Eashop Fashion Store",
    name: "Tote Bag Canvas",
    image: shopBag,
    quantity: 1,
    price: 99000,
  },
];

const storeVouchers: Voucher[] = [
  {
    id: "store-v1",
    storeId: "store-beauty",
    title: "10% Discount Beauty Store",
    description: "Maks. potongan Rp50.000 • Min. belanja Rp200.000",
    type: "percent",
    value: 10,
    maxDiscount: 50000,
    minSpend: 200000,
  },
  {
    id: "store-v2",
    storeId: "store-beauty",
    title: "Rp25.000 Discount",
    description: "Min. belanja Rp300.000",
    type: "fixed",
    value: 25000,
    minSpend: 300000,
  },
  {
    id: "store-v3",
    storeId: "store-fashion",
    title: "Rp15.000 Discount Fashion",
    description: "Min. belanja Rp100.000",
    type: "fixed",
    value: 15000,
    minSpend: 100000,
  },
];

const platformVouchers: Voucher[] = [
  {
    id: "platform-v1",
    title: "10% Discount Platform",
    description: "Max. discount Rp. 50,000 • Min. spend Rp. 200,000",
    type: "percent",
    value: 10,
    maxDiscount: 50000,
    minSpend: 200000,
  },
  {
    id: "platform-v2",
    title: "Rp30.000 Discount Platform",
    description: "Min. spend Rp. 300,000",
    type: "fixed",
    value: 30000,
    minSpend: 300000,
  },
  {
    id: "platform-v3",
    title: "Rp75.000 Discount Platform",
    description: "Min. spend Rp. 1,000,000",
    type: "fixed",
    value: 75000,
    minSpend: 1000000,
  },
];

const deliveryOptions: DeliveryOption[] = [
  {
    id: "reg",
    name: "Reguler",
    estimate: "Tiba 3–5 hari",
    fee: 15000,
  },
  {
    id: "exp",
    name: "Express",
    estimate: "Tiba 1–2 hari",
    fee: 30000,
  },
  {
    id: "same",
    name: "Same Day",
    estimate: "Tiba hari ini",
    fee: 45000,
  },
];

const paymentOptions: PaymentOption[] = [
  {
    id: "va",
    name: "Virtual Account",
    note: "BCA, Mandiri, BNI, BRI",
  },
  {
    id: "ewallet",
    name: "E-Wallet",
    note: "GoPay, OVO, DANA, ShopeePay",
  },
  {
    id: "qris",
    name: "QRIS",
    note: "Scan dari aplikasi apa pun",
  },
  {
    id: "cod",
    name: "Bayar di tempat (COD)",
    note: "Bayar tunai ke kurir",
  },
];

const formatPrice = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const calcVoucherDiscount = (voucher: Voucher, subtotal: number) => {
  if (subtotal < voucher.minSpend) {
    return 0;
  }

  if (voucher.type === "fixed") {
    return voucher.value;
  }

  const percentValue = (subtotal * voucher.value) / 100;

  return Math.min(percentValue, voucher.maxDiscount ?? percentValue);
};

const groupItemsByStore = (cartItems: CartItem[]): StoreGroup[] => {
  const groups: StoreGroup[] = [];

  cartItems.forEach((item) => {
    const existingStore = groups.find(
      (group) => group.storeId === item.storeId,
    );

    if (existingStore) {
      existingStore.items.push(item);
      return;
    }

    groups.push({
      storeId: item.storeId,
      storeName: item.storeName,
      items: [item],
    });
  });

  return groups;
};

function Checkout() {
  const navigate = useNavigate();

  const [appliedStoreVoucherIds, setAppliedStoreVoucherIds] = useState<
    Record<string, string[]>
  >({});

  const [draftStoreVoucherIds, setDraftStoreVoucherIds] = useState<string[]>(
    [],
  );

  const [appliedPlatformVoucherIds, setAppliedPlatformVoucherIds] = useState<
    string[]
  >([]);

  const [draftPlatformVoucherIds, setDraftPlatformVoucherIds] = useState<
    string[]
  >([]);

  const [voucherModalOpen, setVoucherModalOpen] = useState(false);

  const [voucherTarget, setVoucherTarget] = useState<{
    type: "store" | "platform";
    storeId?: string;
  }>({
    type: "platform",
  });

  const [deliveryId, setDeliveryId] = useState("reg");

  const [paymentId, setPaymentId] = useState("");

  const storeGroups = useMemo(() => groupItemsByStore(items), []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [],
  );

  const getStoreSubtotal = (storeId: string) => {
    const store = storeGroups.find((group) => group.storeId === storeId);

    if (!store) {
      return 0;
    }

    return store.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
  };

  const storeDiscount = useMemo(() => {
    return Object.entries(appliedStoreVoucherIds).reduce(
      (total, [storeId, voucherIds]) => {
        const storeSubtotal = getStoreSubtotal(storeId);

        const discount = storeVouchers
          .filter((voucher) => voucherIds.includes(voucher.id))
          .reduce(
            (sum, voucher) => sum + calcVoucherDiscount(voucher, storeSubtotal),
            0,
          );

        return total + discount;
      },
      0,
    );
  }, [appliedStoreVoucherIds, storeGroups]);

  const platformDiscount = useMemo(() => {
    const discount = platformVouchers
      .filter((voucher) => appliedPlatformVoucherIds.includes(voucher.id))
      .reduce(
        (sum, voucher) => sum + calcVoucherDiscount(voucher, subtotal),
        0,
      );

    return Math.min(discount, subtotal);
  }, [appliedPlatformVoucherIds, subtotal]);

  const totalDiscount = Math.min(storeDiscount + platformDiscount, subtotal);

  const shippingFee =
    deliveryOptions.find((option) => option.id === deliveryId)?.fee ?? 0;

  const grandTotal = subtotal - totalDiscount + shippingFee;

  const openStoreVoucherModal = (storeId: string) => {
    setVoucherTarget({
      type: "store",
      storeId,
    });

    setDraftStoreVoucherIds(appliedStoreVoucherIds[storeId] ?? []);

    setVoucherModalOpen(true);
  };

  const openPlatformVoucherModal = () => {
    setVoucherTarget({
      type: "platform",
    });

    setDraftPlatformVoucherIds(appliedPlatformVoucherIds);

    setVoucherModalOpen(true);
  };

  const toggleVoucher = (voucherId: string) => {
    if (voucherTarget.type === "store") {
      setDraftStoreVoucherIds((prev) =>
        prev.includes(voucherId)
          ? prev.filter((id) => id !== voucherId)
          : [...prev, voucherId],
      );

      return;
    }

    setDraftPlatformVoucherIds((prev) =>
      prev.includes(voucherId)
        ? prev.filter((id) => id !== voucherId)
        : [...prev, voucherId],
    );
  };

  const applyVouchers = () => {
    if (voucherTarget.type === "store" && voucherTarget.storeId) {
      setAppliedStoreVoucherIds((prev) => ({
        ...prev,
        [voucherTarget.storeId!]: draftStoreVoucherIds,
      }));
    }

    if (voucherTarget.type === "platform") {
      setAppliedPlatformVoucherIds(draftPlatformVoucherIds);
    }

    setVoucherModalOpen(false);
  };

  const handlePayNow = () => {
    console.log({
      address,
      items,
      storeVouchers: appliedStoreVoucherIds,
      platformVouchers: appliedPlatformVoucherIds,
      deliveryId,
      paymentId,
      subtotal,
      storeDiscount,
      platformDiscount,
      totalDiscount,
      shippingFee,
      grandTotal,
    });

    navigate(PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT_SUCCESS);
  };

  const currentVouchers =
    voucherTarget.type === "store"
      ? storeVouchers.filter(
          (voucher) => voucher.storeId === voucherTarget.storeId,
        )
      : platformVouchers;

  const currentDraftVoucherIds =
    voucherTarget.type === "store"
      ? draftStoreVoucherIds
      : draftPlatformVoucherIds;

  const currentVoucherSubtotal =
    voucherTarget.type === "store" && voucherTarget.storeId
      ? getStoreSubtotal(voucherTarget.storeId)
      : subtotal;

  return (
    <div className="min-h-screen bg-background pb-10">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Link
          to={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART}
          className="inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-primary-text sm:text-3xl">
            Checkout
          </h1>

          <p className="mt-1 text-sm text-primary-text/60">
            Check your order before making a payment
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-primary-text">
                  Address
                </h2>
              </div>

              <div className="mt-3 rounded-2xl border border-button/60 bg-background p-4 sm:p-5">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent">
                    <MapPin size={18} className="text-primary-text" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                      <p className="text-sm font-semibold text-primary-text">
                        {address.name}
                      </p>

                      <span className="hidden text-primary-text/30 sm:block">
                        |
                      </span>

                      <p className="text-sm text-primary-text/60">
                        {address.phone}
                      </p>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-primary-text/70">
                      {address.detail}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-primary-text">
                  Product
                </h2>

                <span className="text-sm text-primary-text/50">
                  {items.length} Product
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-4">
                {storeGroups.map((store) => {
                  const storeSubtotal = getStoreSubtotal(store.storeId);

                  const appliedVoucherIds =
                    appliedStoreVoucherIds[store.storeId] ?? [];

                  const storeVouchersDiscount = storeVouchers
                    .filter((voucher) => appliedVoucherIds.includes(voucher.id))
                    .reduce(
                      (sum, voucher) =>
                        sum + calcVoucherDiscount(voucher, storeSubtotal),
                      0,
                    );

                  return (
                    <div
                      key={store.storeId}
                      className="overflow-hidden rounded-2xl border border-button/60 bg-background"
                    >
                      <div className="border-b border-button/40 bg-accent/40 px-4 py-3 sm:px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-2">
                            <Store
                              size={18}
                              className="shrink-0 text-primary-text"
                            />

                            <span className="truncate text-sm font-semibold text-primary-text">
                              {store.storeName}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => openStoreVoucherModal(store.storeId)}
                            className="flex shrink-0 items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-semibold text-primary-text transition-colors hover:bg-button-hover sm:self-auto"
                          >
                            <TicketPercent size={17} />

                            <span>
                              {appliedVoucherIds.length > 0
                                ? `${appliedVoucherIds.length} Applied Voucher`
                                : "Choose Voucher"}
                            </span>

                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="divide-y divide-button/40">
                        {store.items.map((item) => (
                          <div key={item.id} className="p-4 sm:p-5">
                            <div className="flex gap-3 sm:gap-4">
                              <Link
                                to={`/products/${item.id}`}
                                className="shrink-0"
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-20 w-20 rounded-xl object-cover sm:h-24 sm:w-24"
                                />
                              </Link>

                              <div className="min-w-0 flex-1">
                                <Link
                                  to={`/products/${item.id}`}
                                  className="line-clamp-2 text-sm font-medium text-primary-text hover:underline"
                                >
                                  {item.name}
                                </Link>

                                <p className="mt-1 text-sm font-semibold text-primary-text">
                                  {formatPrice(item.price)}
                                </p>

                                <div className="mt-3 flex items-end justify-between gap-4">
                                  <div className="text-xs text-primary-text/50">
                                    Qty: {item.quantity}
                                  </div>

                                  <p className="text-sm font-semibold text-primary-text">
                                    {formatPrice(item.price * item.quantity)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-button/40 bg-background px-4 py-3 sm:px-5">
                        <div className="flex items-center justify-between gap-4 text-sm">
                          <span className="text-primary-text/60">
                            Total produk toko
                          </span>

                          <div className="text-right">
                            {storeVouchersDiscount > 0 && (
                              <p className="text-xs text-primary-text/50">
                                Voucher toko −{" "}
                                {formatPrice(storeVouchersDiscount)}
                              </p>
                            )}

                            <p className="font-semibold text-primary-text">
                              {formatPrice(
                                Math.max(
                                  storeSubtotal - storeVouchersDiscount,
                                  0,
                                ),
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-base font-semibold text-primary-text">
                Voucher Platform
              </h2>

              <button
                type="button"
                onClick={openPlatformVoucherModal}
                className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-button/60 bg-background p-4 text-left transition-colors hover:bg-button-hover sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent">
                  <TicketPercent size={19} className="text-primary-text" />
                </div>

                <div className="min-w-0 flex-1">
                  {appliedPlatformVoucherIds.length > 0 ? (
                    <>
                      <p className="text-sm font-semibold text-primary-text">
                        {appliedPlatformVoucherIds.length} voucher platform
                        dipakai
                      </p>

                      <p className="mt-0.5 text-xs text-primary-text/60">
                        Hemat {formatPrice(platformDiscount)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-primary-text">
                        Pilih voucher platform
                      </p>

                      <p className="mt-0.5 text-xs text-primary-text/60">
                        Gunakan voucher dari Eashop
                      </p>
                    </>
                  )}
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-primary-text"
                />
              </button>
            </section>

            <section className="mt-8">
              <Accordion title="Pengiriman" defaultOpen>
                <div className="flex flex-col gap-3 pt-2">
                  {deliveryOptions.map((option) => (
                    <div
                      key={option.id}
                      className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-colors ${
                        deliveryId === option.id
                          ? "border-primary-text bg-accent/40"
                          : "border-button/60 hover:bg-button-hover"
                      }`}
                    >
                      <RadioButton
                        id={`delivery-${option.id}`}
                        name="delivery"
                        value={option.id}
                        checked={deliveryId === option.id}
                        onChange={() => setDeliveryId(option.id)}
                        label={option.name}
                      />

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold text-primary-text">
                          {formatPrice(option.fee)}
                        </p>

                        <p className="text-xs text-primary-text/50">
                          {option.estimate}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Accordion>
            </section>

            <section className="mt-4">
              <Accordion title="Metode pembayaran" defaultOpen>
                <div className="flex flex-col gap-3 pt-2">
                  {paymentOptions.map((option) => (
                    <div
                      key={option.id}
                      className={`rounded-xl border px-4 py-3 transition-colors ${
                        paymentId === option.id
                          ? "border-primary-text bg-accent/40"
                          : "border-button/60 hover:bg-button-hover"
                      }`}
                    >
                      <RadioButton
                        id={`payment-${option.id}`}
                        name="payment"
                        value={option.id}
                        checked={paymentId === option.id}
                        onChange={() => setPaymentId(option.id)}
                        label={option.name}
                      />

                      <p className="mt-1 pl-8 text-xs text-primary-text/60">
                        {option.note}
                      </p>
                    </div>
                  ))}
                </div>
              </Accordion>
            </section>
          </div>

          <aside className="lg:sticky lg:top-8 lg:self-start">
            <section className="rounded-2xl border border-button/60 bg-background p-5">
              <h2 className="text-base font-semibold text-primary-text">
                Ringkasan pembayaran
              </h2>

              <div className="mt-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">
                    Total harga produk
                  </span>

                  <span className="text-right font-medium text-primary-text">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Voucher toko</span>

                  <span className="text-right font-medium text-primary-text">
                    {storeDiscount > 0
                      ? `−${formatPrice(storeDiscount)}`
                      : formatPrice(0)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Voucher platform</span>

                  <span className="text-right font-medium text-primary-text">
                    {platformDiscount > 0
                      ? `−${formatPrice(platformDiscount)}`
                      : formatPrice(0)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Ongkos kirim</span>

                  <span className="text-right font-medium text-primary-text">
                    {formatPrice(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="mt-5 border-t border-button pt-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-primary-text">
                      Total pembayaran
                    </p>

                    <p className="mt-1 text-xs text-primary-text/50">
                      Sudah termasuk ongkir
                    </p>
                  </div>

                  <p className="text-xl font-bold text-primary-text">
                    {formatPrice(grandTotal)}
                  </p>
                </div>
              </div>

              <Button
                variant="bold"
                fullWidth
                className="mt-5"
                disabled={!paymentId || !deliveryId}
                onClick={handlePayNow}
              >
                Pay now
              </Button>

              {!paymentId && (
                <p className="mt-3 text-center text-xs text-primary-text/50">
                  Pilih metode pembayaran terlebih dahulu
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>

      <Modal
        open={voucherModalOpen}
        title={
          voucherTarget.type === "store" ? "Voucher Toko" : "Voucher Platform"
        }
        onClose={() => setVoucherModalOpen(false)}
      >
        <div className="max-h-[60vh] overflow-y-auto pr-1">
          <div className="mb-4 rounded-xl bg-accent/50 p-3">
            <p className="text-sm font-medium text-primary-text">
              {voucherTarget.type === "store"
                ? storeGroups.find(
                    (store) => store.storeId === voucherTarget.storeId,
                  )?.storeName
                : "Voucher dari Eashop"}
            </p>

            <p className="mt-1 text-xs text-primary-text/60">
              Subtotal: {formatPrice(currentVoucherSubtotal)}
            </p>
          </div>

          {currentVouchers.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {currentVouchers.map((voucher) => {
                const eligible = currentVoucherSubtotal >= voucher.minSpend;

                return (
                  <li
                    key={voucher.id}
                    className={`rounded-xl border px-4 py-3 transition-colors ${
                      eligible
                        ? "border-button/60"
                        : "border-button/40 opacity-50"
                    }`}
                  >
                    <CheckButton
                      id={`voucher-${voucher.id}`}
                      label={voucher.title}
                      checked={currentDraftVoucherIds.includes(voucher.id)}
                      disabled={!eligible}
                      onChange={() => toggleVoucher(voucher.id)}
                    />

                    <p className="mt-1 pl-8 text-xs text-primary-text/60">
                      {voucher.description}
                    </p>

                    {!eligible && (
                      <p className="mt-1 pl-8 text-xs font-medium text-red-500">
                        Belanja belum mencapai minimum voucher
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-button p-6 text-center">
              <TicketPercent
                size={28}
                className="mx-auto text-primary-text/30"
              />

              <p className="mt-2 text-sm font-medium text-primary-text">
                Belum ada voucher
              </p>

              <p className="mt-1 text-xs text-primary-text/50">
                Tidak ada voucher yang tersedia untuk pesanan ini.
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            variant="outline"
            fullWidth
            onClick={() => setVoucherModalOpen(false)}
          >
            Cancel
          </Button>

          <Button variant="bold" fullWidth onClick={applyVouchers}>
            Apply voucher
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default Checkout;
