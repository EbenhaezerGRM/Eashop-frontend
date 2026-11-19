import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  Store,
  TicketPercent,
} from "lucide-react";
import { API_ACTION, PAGE_ROUTE_PATH } from "../../../config";
import {
  Accordion,
  Button,
  CheckButton,
  Modal,
  RadioButton,
} from "../../components/custom";
import { shopBag } from "../../assets";
import { useApi } from "../../api/useApi";
import { useAuth } from "../../contexts/AuthContext";

interface CartItem {
  sellerId: number;
  productId: number;
  name: string;
  description: string;
  category: string;
  price: number;
  quantity: number;
  availableStock: number;
  remainingStock: number;
  subtotal: number;
  image: string;
}

interface Voucher {
  id: number;
  storeId?: number;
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
  shippingServiceType: "REGULAR" | "TRUCKING" | "INSTANT" | "SAME_DAY";
}

interface PaymentOption {
  id: string;
  name: string;
  note: string;
}

interface StoreGroup {
  storeId: number;
  storeName: string;
  sellerId: number;
  items: CartItem[];
  subtotal: number;
}

interface CheckoutPreview {
  subtotal: number;
  productDiscount: number;
  shippingCost: number;
  shippingDiscount: number;
  totalPayable: number;
}

interface CartResponse {
  cartId: number;
  userId: number;
  items: CartItem[];
  total: number;
}

// =====================================================
// DUMMY VOUCHERS
// ID voucher ini sementara.
// Nantinya diganti dengan ID promo dari API backend.
// =====================================================

const storeVouchers: Voucher[] = [
  {
    id: 1,
    storeId: 0,
    title: "Voucher Seller #0",
    description: "Voucher untuk produk Seller #0",
    type: "fixed",
    value: 25000,
    minSpend: 0,
  },
  {
    id: 2,
    storeId: 1,
    title: "10% Discount Seller #1",
    description: "Maks. potongan Rp50.000",
    type: "percent",
    value: 10,
    maxDiscount: 50000,
    minSpend: 0,
  },
  {
    id: 3,
    storeId: 1,
    title: "Rp25.000 Discount Seller #1",
    description: "Voucher Seller #1",
    type: "fixed",
    value: 25000,
    minSpend: 0,
  },
];

const platformVouchers: Voucher[] = [
  {
    id: 4,
    title: "10% Discount Platform",
    description: "Maks. discount Rp50.000",
    type: "percent",
    value: 10,
    maxDiscount: 50000,
    minSpend: 0,
  },
  {
    id: 5,
    title: "Rp30.000 Discount Platform",
    description: "Voucher dari Eashop",
    type: "fixed",
    value: 30000,
    minSpend: 0,
  },
  {
    id: 6,
    title: "Rp75.000 Discount Platform",
    description: "Voucher dari Eashop",
    type: "fixed",
    value: 75000,
    minSpend: 0,
  },
];

const deliveryOptions: DeliveryOption[] = [
  {
    id: "reg",
    name: "Reguler",
    estimate: "Tiba 3–5 hari",
    fee: 19000,
    shippingServiceType: "REGULAR",
  },
  {
    id: "trucking",
    name: "Trucking",
    estimate: "Pengiriman barang besar",
    fee: 25000,
    shippingServiceType: "TRUCKING",
  },
  {
    id: "same",
    name: "Same Day",
    estimate: "Tiba hari ini",
    fee: 60000,
    shippingServiceType: "SAME_DAY",
  },
  {
    id: "instant",
    name: "Instant",
    estimate: "Tiba dalam beberapa jam",
    fee: 90000,
    shippingServiceType: "INSTANT",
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

//Group items by store
const groupItemsByStore = (cartItems: CartItem[]): StoreGroup[] => {
  const groups: StoreGroup[] = [];

  cartItems.forEach((item) => {
    const sellerId = item.sellerId ?? 0;

    const existingStore = groups.find((group) => group.sellerId === sellerId);

    if (existingStore) {
      existingStore.items.push(item);
      existingStore.subtotal += item.subtotal;
      return;
    }

    groups.push({
      sellerId,
      storeId: sellerId,
      storeName: `Seller #${sellerId}`,
      items: [item],
      subtotal: item.subtotal,
    });
  });

  return groups;
};

function Checkout() {
  const navigate = useNavigate();
  const { request } = useApi();
  const { user, isAuthenticated } = useAuth();

  const address = user?.addresses?.[0];
  const formattedAddress = address
    ? [
        address.street,
        address.district,
        address.city,
        address.province,
        address.postalCode,
      ].join(", ")
    : "No address available";

  //Cart state
  const [cartId, setCartId] = useState<number | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(true);

  //Voucher State
  const [appliedStoreVoucherIds, setAppliedStoreVoucherIds] = useState<
    Record<number, number[]>
  >({});

  const [draftStoreVoucherIds, setDraftStoreVoucherIds] = useState<number[]>(
    [],
  );

  const [appliedPlatformVoucherIds, setAppliedPlatformVoucherIds] = useState<
    number[]
  >([]);

  const [draftPlatformVoucherIds, setDraftPlatformVoucherIds] = useState<
    number[]
  >([]);

  const [voucherModalOpen, setVoucherModalOpen] = useState(false);

  const [voucherTarget, setVoucherTarget] = useState<{
    type: "store" | "platform";
    storeId?: number;
  }>({
    type: "platform",
  });

  //Deliivery & payment state
  const [deliveryId, setDeliveryId] = useState("reg");
  const [paymentId, setPaymentId] = useState("");

  //Checkout preview state
  const [previewLoading, setPreviewLoading] = useState(false);
  const [paymentSummary, setPaymentSummary] = useState<CheckoutPreview>({
    subtotal: 0,
    productDiscount: 0,
    shippingCost: 0,
    shippingDiscount: 0,
    totalPayable: 0,
  });

  //Get cart
  const retrieveCart = useCallback(async () => {
    setCartLoading(true);

    try {
      const response = await request({
        method: "GET",
        endpoint: API_ACTION.CART.GET_MY_CART,
        showModal: false,
      });

      if (!response?.success) {
        setCartId(null);
        setItems([]);
        return;
      }

      const cartData: CartResponse = response.data;

      setCartId(cartData.cartId);

      const mappedItems: CartItem[] = (cartData.items || []).map((item) => ({
        ...item,
        sellerId: item.sellerId ?? 0,
        image: shopBag,
      }));

      setItems(mappedItems);
    } catch (error) {
      console.error("Failed to retrieve cart:", error);

      setCartId(null);
      setItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [request]);

  //Initialize checkout
  useEffect(() => {
    if (!isAuthenticated) {
      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN);
      return;
    }

    retrieveCart();
  }, [isAuthenticated, navigate, retrieveCart]);

  //Group products
  const storeGroups = useMemo(() => groupItemsByStore(items), [items]);

  //Total quantity
  const totalQuantity = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  //Cart subtotal
  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.subtotal, 0),
    [items],
  );

  //Get store subtotal
  const getStoreSubtotal = (storeId: number) => {
    const store = storeGroups.find((group) => group.storeId === storeId);

    return store?.subtotal ?? 0;
  };

  // Get promo Ids - Voucher toko + voucher platform
  const promoIds = useMemo(() => {
    const storePromoIds = Object.values(appliedStoreVoucherIds).flat();

    return [...new Set([...storePromoIds, ...appliedPlatformVoucherIds])];
  }, [appliedStoreVoucherIds, appliedPlatformVoucherIds]);

  //Selected delivery
  const selectedDelivery = useMemo(
    () => deliveryOptions.find((option) => option.id === deliveryId),
    [deliveryId],
  );

  //Checkout preview API
  const retrieveCheckoutPreview = useCallback(async () => {
    if (!cartId || !selectedDelivery) {
      return;
    }

    setPreviewLoading(true);

    try {
      const response = await request({
        method: "POST",
        endpoint: API_ACTION.CHECKOUT.GET_CHECKOUT_PREVIEW,
        payload: {
          cartId,
          promoIds,
          shippingServiceType: selectedDelivery.shippingServiceType,
        },
        showModal: false,
      });

      if (!response?.success) {
        return;
      }

      const data = response.data;

      setPaymentSummary({
        subtotal: data.subtotal ?? 0,
        productDiscount: data.productDiscount ?? 0,
        shippingCost: data.shipping?.shippingCost ?? 0,
        shippingDiscount: data.shippingDiscount ?? 0,
        totalPayable: data.totalPayable ?? 0,
      });
    } catch (error) {
      console.error("Failed to retrieve checkout preview:", error);
    } finally {
      setPreviewLoading(false);
    }
  }, [cartId, promoIds, selectedDelivery, request]);

  //Reload when promo or delivery changes
  useEffect(() => {
    if (!cartId || !selectedDelivery) {
      return;
    }

    retrieveCheckoutPreview();
  }, [cartId, promoIds, deliveryId, retrieveCheckoutPreview]);

  //Open store voucher modal
  const openStoreVoucherModal = (storeId: number) => {
    setVoucherTarget({
      type: "store",
      storeId,
    });

    setDraftStoreVoucherIds(appliedStoreVoucherIds[storeId] ?? []);
    setVoucherModalOpen(true);
  };

  // Open platform voucher modal
  const openPlatformVoucherModal = () => {
    setVoucherTarget({
      type: "platform",
    });

    setDraftPlatformVoucherIds(appliedPlatformVoucherIds);
    setVoucherModalOpen(true);
  };

  //Toggle voucher
  const toggleVoucher = (voucherId: number) => {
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

  //Apply voucher
  const applyVouchers = () => {
    if (voucherTarget.type === "store" && voucherTarget.storeId !== undefined) {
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

  // PAY NOW - Masih dummy
  const handlePayNow = () => {
    console.log({
      cartId,
      promoIds,
      shippingServiceType: selectedDelivery?.shippingServiceType,
      paymentId,
      paymentSummary,
    });

    navigate(PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT_SUCCESS);
  };

  // Voucher modal data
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
    voucherTarget.type === "store" && voucherTarget.storeId !== undefined
      ? getStoreSubtotal(voucherTarget.storeId)
      : subtotal;

  const currentStore = storeGroups.find(
    (store) => store.storeId === voucherTarget.storeId,
  );

  //Loading cart
  if (cartLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-primary-text/60">
              Memuat data checkout...
            </p>
          </div>
        </div>
      </div>
    );
  }

  //Empty cart
  if (!items.length) {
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

          <div className="mt-16 flex flex-col items-center justify-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
              <Store className="h-8 w-8 text-primary-text/50" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-primary-text">
              Keranjang kamu kosong
            </h2>
            <p className="mt-2 max-w-sm text-sm text-primary-text/60">
              Tidak ada produk yang dapat checkout. Silakan tambahkan produk
              terlebih dahulu.
            </p>
            <Button
              variant="bold"
              className="mt-6"
              onClick={() => navigate(PAGE_ROUTE_PATH.PRODUCT.SEARCH_PRODUCT)}
            >
              Mulai Belanja
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
                        {user?.name}
                      </p>
                      <span className="hidden text-primary-text/30 sm:block">
                        |
                      </span>
                      <p className="text-sm text-primary-text/60">
                        {user?.phone}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-primary-text/70">
                      {formattedAddress}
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
                  {totalQuantity} Produk
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-4">
                {storeGroups.map((store) => {
                  const appliedVoucherIds =
                    appliedStoreVoucherIds[store.storeId] ?? [];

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
                                ? `${appliedVoucherIds.length} Voucher Dipilih`
                                : "Pilih Voucher"}
                            </span>
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="divide-y divide-button/40">
                        {store.items.map((item) => (
                          <div key={item.productId} className="p-4 sm:p-5">
                            <div className="flex gap-3 sm:gap-4">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-20 w-20 rounded-xl object-cover sm:h-24 sm:w-24"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-primary-text">
                                  {item.name}
                                </p>
                                <p className="mt-1 text-sm font-semibold text-primary-text">
                                  {formatPrice(item.price)}
                                </p>
                                <div className="mt-3 flex items-end justify-between gap-4">
                                  <div className="text-xs text-primary-text/50">
                                    Qty: {item.quantity}
                                  </div>
                                  <p className="text-sm font-semibold text-primary-text">
                                    {formatPrice(item.subtotal)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-button/40 bg-background px-4 py-3 sm:px-5">
                        <div className="flex items-center justify-between gap-4 text-sm">
                          <span className="text-primary-text/60">Subtotal</span>

                          <p className="font-semibold text-primary-text">
                            {formatPrice(store.subtotal)}
                          </p>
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
                        dipilih
                      </p>

                      <p className="mt-0.5 text-xs text-primary-text/60">
                        Voucher akan divalidasi saat preview pembayaran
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
                    {formatPrice(paymentSummary.subtotal)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Potongan Harga</span>

                  <span className="text-right font-medium text-primary-text">
                    {paymentSummary.productDiscount > 0
                      ? `−${formatPrice(paymentSummary.productDiscount)}`
                      : formatPrice(0)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Ongkos kirim</span>

                  <span className="text-right font-medium text-primary-text">
                    {formatPrice(paymentSummary.shippingCost)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">
                    Potongan Ongkos Kirim
                  </span>

                  <span className="text-right font-medium text-primary-text">
                    {paymentSummary.shippingDiscount > 0
                      ? `−${formatPrice(paymentSummary.shippingDiscount)}`
                      : formatPrice(0)}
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
                      Sudah termasuk ongkir dan diskon
                    </p>
                  </div>

                  <p className="text-xl font-bold text-primary-text">
                    {formatPrice(paymentSummary.totalPayable)}
                  </p>
                </div>
              </div>

              {previewLoading && (
                <p className="mt-3 text-center text-xs text-primary-text/50">
                  Memperbarui ringkasan pembayaran...
                </p>
              )}

              <Button
                variant="bold"
                fullWidth
                className="mt-5"
                disabled={
                  !paymentId || !deliveryId || previewLoading || !cartId
                }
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

      {/* Modal Voucher */}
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
                ? currentStore?.storeName
                : "Voucher dari Eashop"}
            </p>

            <p className="mt-1 text-xs text-primary-text/60">
              Subtotal: {formatPrice(currentVoucherSubtotal)}
            </p>
          </div>

          {currentVouchers.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {currentVouchers.map((voucher) => (
                <li
                  key={voucher.id}
                  className="rounded-xl border border-button/60 px-4 py-3"
                >
                  <CheckButton
                    id={`voucher-${voucher.id}`}
                    label={voucher.title}
                    checked={currentDraftVoucherIds.includes(voucher.id)}
                    onChange={() => toggleVoucher(voucher.id)}
                  />

                  <p className="mt-1 pl-8 text-xs text-primary-text/60">
                    {voucher.description}
                  </p>
                </li>
              ))}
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
