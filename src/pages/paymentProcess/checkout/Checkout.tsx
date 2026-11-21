import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { ChevronRight, MapPin, Store, TicketPercent } from "lucide-react";
import {
  API_ACTION,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
} from "../../../../config";
import {
  Accordion,
  BackLink,
  Button,
  RadioButton,
} from "../../../components/custom";
import { shopBag } from "../../../assets";
import { useApi } from "../../../api/useApi";
import { useAuth } from "../../../contexts/AuthContext";
import { useModal } from "../../../contexts/ModalContext";
import {
  formatPrice,
  groupItemsByStore,
  type CartItem,
} from "../../../utils/helper";
import VoucherModal, { type Voucher } from "./VoucherModal";

interface CartResponse {
  cartId: number;
  userId: number;
  items: CartItem[];
  total: number;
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

interface CheckoutPreview {
  subtotal: number;
  productDiscount: number;
  shippingCost: number;
  shippingDiscount: number;
  totalPayable: number;
}

interface PromoValidation {
  promoId: number;
  source: "SELLER" | "PLATFORM";
  voucherType: "DISCOUNT" | "FREE_SHIPPING";
  canSelect: boolean;
  reasonCode: string | null;
  reason: string | null;
  discountAmount: number;
}

interface SelectionError {
  promoId: number;
  reasonCode: string;
  reason: string;
}

const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: "reg",
    name: "Reguler",
    estimate: "Arrives in 3–5 days",
    fee: 19000,
    shippingServiceType: "REGULAR",
  },
  {
    id: "trucking",
    name: "Trucking",
    estimate: "Large item delivery",
    fee: 25000,
    shippingServiceType: "TRUCKING",
  },
  {
    id: "same",
    name: "Same Day",
    estimate: "Same Day",
    fee: 60000,
    shippingServiceType: "SAME_DAY",
  },
  {
    id: "instant",
    name: "Instant",
    estimate: "Arrive in a few hours",
    fee: 90000,
    shippingServiceType: "INSTANT",
  },
];

const PAYMENT_OPTIONS: PaymentOption[] = [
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
    note: "Scan from any bank app",
  },
  {
    id: "cod",
    name: "Cash On Delivery (COD)",
    note: "Pay cash to the courier",
  },
];

const INITIAL_PAYMENT_SUMMARY: CheckoutPreview = {
  subtotal: 0,
  productDiscount: 0,
  shippingCost: 0,
  shippingDiscount: 0,
  totalPayable: 0,
};

function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();
  const navigate = useNavigate();
  const location = useLocation();

  //Route guarding
  const isFromCart = Boolean(location.state?.fromCart);

  //Cart State
  const [cartId, setCartId] = useState<number | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(true);

  //Voucher & Validation State
  const [allVouchers, setAllVouchers] = useState<Voucher[]>([]);
  const [appliedPromoIds, setAppliedPromoIds] = useState<number[]>([]);
  const [draftPromoIds, setDraftPromoIds] = useState<number[]>([]);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [validationLoading, setValidationLoading] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [promoValidation, setPromoValidation] = useState<PromoValidation[]>([]);
  const [selectionValid, setSelectionValid] = useState(true);
  const [selectionError, setSelectionError] = useState<SelectionError | null>(
    null,
  );

  //Ref to prevent race condition when user quickly checks/unchecks voucher
  const validationRequestRef = useRef(0);

  //Delivery & Payment State
  const [deliveryId, setDeliveryId] = useState("reg");
  const [paymentId, setPaymentId] = useState("");

  //Checkout Summary State
  const [previewLoading, setPreviewLoading] = useState(false);
  const [paymentSummary, setPaymentSummary] = useState<CheckoutPreview>(
    INITIAL_PAYMENT_SUMMARY,
  );

  //Creating order
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  const formattedAddress = useMemo(() => {
    const address = user?.addresses?.[0];
    if (!address) return "No address available";

    return [
      address.street,
      address.district,
      address.city,
      address.province,
      address.postalCode,
    ]
      .filter(Boolean)
      .join(", ");
  }, [user]);

  const storeGroups = useMemo(() => groupItemsByStore(items), [items]);

  const totalQuantity = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const selectedDelivery = useMemo(
    () => DELIVERY_OPTIONS.find((option) => option.id === deliveryId),
    [deliveryId],
  );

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
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
        return;
      }

      const cartData: CartResponse = response.data;
      const mappedItems: CartItem[] = (cartData.items || []).map((item) => ({
        ...item,
        sellerId: item.sellerId ?? 0,
        image: shopBag,
      }));

      setCartId(cartData.cartId);
      setItems(mappedItems);
    } catch {
      setCartId(null);
      setItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [request, handleOpenModalAlert]);

  //Retrieves the entire list of available vouchers in parallel:
  //1. Platform (global) vouchers
  //2. Vouchers from each store (seller) in the cart
  const retrieveAllVouchers = useCallback(async (): Promise<Voucher[]> => {
    setVoucherLoading(true);
    setVoucherError("");

    try {
      const ownSellerId =
        user?.sellerId && user.sellerId > 0 ? user.sellerId : null;

      const uniqueSellerIds = [
        ...new Set(
          storeGroups
            .map((store) => store.sellerId)
            .filter((id) => id > 0 && id !== ownSellerId),
        ),
      ];

      const [platformResponse, ...sellerResponses] = await Promise.all([
        request({
          method: "GET",
          endpoint: API_ACTION.CHECKOUT.GET_PLATFORM_VOUCHER,
          showModal: false,
        }),
        ...uniqueSellerIds.map((sellerId) =>
          request({
            method: "POST",
            endpoint: API_ACTION.CHECKOUT.GET_SELLER_VOUCHER,
            payload: { sellerId },
            showModal: false,
          }),
        ),
      ]);

      const platformVouchers: Voucher[] = platformResponse?.success
        ? (platformResponse.data ?? [])
        : [];

      const sellerVouchers: Voucher[] = sellerResponses
        .flatMap((response) => (response?.success ? (response.data ?? []) : []))
        .filter((voucher: Voucher) =>
          ownSellerId ? voucher.sellerId !== ownSellerId : true,
        );

      const combinedVouchers = [...platformVouchers, ...sellerVouchers];
      setAllVouchers(combinedVouchers);

      return combinedVouchers;
    } catch (error) {
      console.error("Failed to retrieve vouchers:", error);
      setVoucherError("Failed to retrieve vouchers.");
      setAllVouchers([]);
      return [];
    } finally {
      setVoucherLoading(false);
    }
  }, [storeGroups, request, user?.sellerId]);

  //Validates the currently selected voucher combination (draft) against the rules
  //of the promotion and checks which other vouchers are still eligible for selection.
  const validatePromos = useCallback(
    async (selectedIds: number[], vouchers: Voucher[]) => {
      if (!cartId || !selectedDelivery) return;

      const requestId = ++validationRequestRef.current;
      const promoIdsToValidate = vouchers
        .filter((voucher) => !selectedIds.includes(voucher.id))
        .map((voucher) => voucher.id);

      setValidationLoading(true);

      try {
        const response = await request({
          method: "POST",
          endpoint: API_ACTION.CHECKOUT.VALIDATE_VOUCHER,
          payload: {
            cartId,
            selectedPromoIds: selectedIds,
            promoIdsToValidate,
            shippingServiceType: selectedDelivery.shippingServiceType,
          },
          showModal: false,
        });

        //Ignore response if there is already a newer validation request
        if (requestId !== validationRequestRef.current) return;

        if (!response?.success) {
          setPromoValidation([]);
          setSelectionValid(false);
          setSelectionError(null);
          return;
        }

        const data = response.data;
        setPromoValidation(data.promos ?? []);
        setSelectionValid(data.selectionValid ?? true);
        setSelectionError(data.selectionError ?? null);
      } catch (error) {
        if (requestId !== validationRequestRef.current) return;

        console.error("Failed to validate promos:", error);
        setPromoValidation([]);
        setSelectionValid(false);
        setSelectionError(null);
      } finally {
        if (requestId === validationRequestRef.current) {
          setValidationLoading(false);
        }
      }
    },
    [cartId, selectedDelivery, request],
  );

  //Recalculates the payment summary (subtotal, product discount, shipping,
  //shipping discount, and total payment) every time the voucher or courier changes.
  const retrieveCheckoutPreview = useCallback(async () => {
    if (!cartId || !selectedDelivery) return;

    setPreviewLoading(true);

    try {
      const response = await request({
        method: "POST",
        endpoint: API_ACTION.CHECKOUT.GET_CHECKOUT_PREVIEW,
        payload: {
          cartId,
          promoIds: appliedPromoIds,
          shippingServiceType: selectedDelivery.shippingServiceType,
        },
        showModal: false,
      });

      if (!response?.success) return;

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
  }, [cartId, appliedPromoIds, selectedDelivery, request]);

  //Redirect to login if not authenticated or not from cart page
  useEffect(() => {
    if (!isAuthenticated) {
      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, { replace: true });
      return;
    }

    // Blokir jika user langsung mengetik URL /Checkout tanpa lewat tombol di Cart
    if (!isFromCart) {
      navigate(PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART, { replace: true });
      return;
    }

    retrieveCart();
  }, [isAuthenticated, isFromCart, navigate, retrieveCart]);

  //Update payment summary when cart, courier, or voucher changes
  useEffect(() => {
    retrieveCheckoutPreview();
  }, [retrieveCheckoutPreview]);

  //Revalidate the voucher every time the draft selection in the modal changes.
  useEffect(() => {
    if (!voucherModalOpen || !allVouchers.length) return;

    validatePromos(draftPromoIds, allVouchers);
  }, [draftPromoIds, voucherModalOpen, allVouchers, validatePromos]);

  // Open the voucher capital by copying the active voucher to the draft state,
  //then reload the platform and seller voucher lists.
  const handleOpenVoucherModal = async () => {
    setDraftPromoIds(appliedPromoIds);
    setPromoValidation([]);
    setSelectionValid(true);
    setSelectionError(null);
    setVoucherError("");
    setVoucherModalOpen(true);

    await retrieveAllVouchers();
  };

  //Add or remove vouchers from the draft selection list.
  const handleToggleVoucher = (voucherId: number) => {
    setDraftPromoIds((prev) =>
      prev.includes(voucherId)
        ? prev.filter((id) => id !== voucherId)
        : [...prev, voucherId],
    );
  };

  //Applies the draft voucher to checkout if the validation result is valid.
  const handleApplyVouchers = () => {
    if (validationLoading || !selectionValid) return;

    setAppliedPromoIds(draftPromoIds);
    setVoucherModalOpen(false);
  };

  // Payment process
  const handlePayNow = async () => {
    const addressId = user?.addresses?.[0]?.id;

    if (!cartId || !selectedDelivery || !paymentId) {
      return;
    }

    if (!addressId) {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.GET_ADDRESS_FAILED,
      });
      return;
    }

    setIsCreatingOrder(true);

    try {
      const response = await request({
        method: "POST",
        endpoint: API_ACTION.CHECKOUT.CREATE_CHECKOUT,
        payload: {
          cartId,
          addressId,
          promoIds: appliedPromoIds,
          shippingServiceType: selectedDelivery.shippingServiceType,
        },
        showModal: false,
      });

      if (!response?.success) {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.CREATE_CHECKOUT_FAILED,
        });
        return;
      }

      const selectedPayment = PAYMENT_OPTIONS.find(
        (option) => option.id === paymentId,
      );

      navigate(
        PAGE_ROUTE_PATH.PAYMENT_PROCESS.GET_PAYMENT_URL(response.data.id),
        {
          replace: true,
          state: {
            canAccessPayment: true,
            order: response.data,
            paymentMethod: selectedPayment,
          },
        },
      );
    } catch (error) {
      console.error("Failed to create checkout order:", error);
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.DEFAULT_ERROR,
      });
    } finally {
      setIsCreatingOrder(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-primary-text/60">
              Loading checkout data...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="min-h-screen bg-background pb-10">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mt-16 flex flex-col items-center justify-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
              <Store className="h-8 w-8 text-primary-text/50" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-primary-text">
              Your cart is empty
            </h2>
            <p className="mt-2 max-w-sm text-sm text-primary-text/60">
              There are no products available for checkout. Please add a product
              first.
            </p>
            <Button
              variant="bold"
              className="mt-6"
              onClick={() => navigate(PAGE_ROUTE_PATH.PRODUCT.SEARCH_PRODUCT)}
            >
              Start Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-10">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <BackLink
          to={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART}
          label="Back to Cart"
        />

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
              <h2 className="text-base font-semibold text-primary-text">
                Address
              </h2>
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
                  {totalQuantity} Product
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-4">
                {storeGroups.map((store) => (
                  <div
                    key={store.storeId}
                    className="overflow-hidden rounded-2xl border border-button/60 bg-background"
                  >
                    <div className="border-b border-button/40 bg-accent/40 px-4 py-3 sm:px-5">
                      <div className="flex min-w-0 items-center gap-2">
                        <Store
                          size={18}
                          className="shrink-0 text-primary-text"
                        />
                        <span className="truncate text-sm font-semibold text-primary-text">
                          {store.storeName}
                        </span>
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
                                <span className="text-xs text-primary-text/50">
                                  Qty: {item.quantity}
                                </span>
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
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-base font-semibold text-primary-text">
                Voucher
              </h2>

              <button
                type="button"
                onClick={handleOpenVoucherModal}
                className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-button/60 bg-background p-4 text-left transition-colors hover:bg-button-hover sm:p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent">
                  <TicketPercent size={19} className="text-primary-text" />
                </div>

                <div className="min-w-0 flex-1">
                  {appliedPromoIds.length > 0 ? (
                    <>
                      <p className="text-sm font-semibold text-primary-text">
                        {appliedPromoIds.length} voucher selected
                      </p>
                      <p className="mt-0.5 text-xs text-primary-text/60">
                        Store and platform vouchers
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-primary-text">
                        Select voucher
                      </p>
                      <p className="mt-0.5 text-xs text-primary-text/60">
                        Use store vouchers or platform vouchers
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
              <Accordion title="Delivery" defaultOpen>
                <div className="flex flex-col gap-3 pt-2">
                  {DELIVERY_OPTIONS.map((option) => (
                    <div
                      key={option.id}
                      onClick={() => setDeliveryId(option.id)}
                      className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-colors ${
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
              <Accordion title="Payment methods" defaultOpen>
                <div className="flex flex-col gap-3 pt-2">
                  {PAYMENT_OPTIONS.map((option) => (
                    <div
                      key={option.id}
                      onClick={() => setPaymentId(option.id)}
                      className={`cursor-pointer rounded-xl border px-4 py-3 transition-colors ${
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
                Payment summary
              </h2>

              <div className="mt-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">
                    Total product price
                  </span>
                  <span className="text-right font-medium text-primary-text">
                    {formatPrice(paymentSummary.subtotal)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Discounts</span>
                  <span className="text-right font-medium text-primary-text">
                    {paymentSummary.productDiscount > 0
                      ? `−${formatPrice(paymentSummary.productDiscount)}`
                      : formatPrice(0)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">Shipping cost</span>
                  <span className="text-right font-medium text-primary-text">
                    {formatPrice(paymentSummary.shippingCost)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-primary-text/60">
                    Shipping Discount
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
                      Total payment
                    </p>
                    <p className="mt-1 text-xs text-primary-text/50">
                      Including shipping and discount
                    </p>
                  </div>

                  <p className="text-xl font-bold text-primary-text">
                    {formatPrice(paymentSummary.totalPayable)}
                  </p>
                </div>
              </div>

              {previewLoading && (
                <p className="mt-3 text-center text-xs text-primary-text/50">
                  Updating payment summary...
                </p>
              )}

              <Button
                variant="bold"
                fullWidth
                className="mt-5"
                disabled={
                  !paymentId ||
                  !deliveryId ||
                  previewLoading ||
                  !cartId ||
                  isCreatingOrder
                }
                onClick={handlePayNow}
              >
                Pay now
              </Button>

              {!paymentId && (
                <p className="mt-3 text-center text-xs text-primary-text/50">
                  Select the payment method first
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>

      <VoucherModal
        open={voucherModalOpen}
        vouchers={allVouchers}
        storeGroups={storeGroups}
        selectedVoucherIds={draftPromoIds}
        validation={promoValidation}
        selectionValid={selectionValid}
        selectionError={selectionError}
        loading={voucherLoading}
        validationLoading={validationLoading}
        error={voucherError}
        onClose={() => setVoucherModalOpen(false)}
        onToggle={handleToggleVoucher}
        onApply={handleApplyVouchers}
      />
    </div>
  );
}

export default Checkout;
