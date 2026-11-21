import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router";
import { ShoppingBag, Store, Trash2 } from "lucide-react";
import {
  API_ACTION,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
} from "../../../config";
import { formatPrice } from "../../utils/helper";
import { Button, StepperButton } from "../../components/custom";
import { shopBag } from "../../assets";
import { useAuth } from "../../contexts/AuthContext";
import { useModal } from "../../hooks/useModal";
import { useApi } from "../../api/useApi";

interface CartItem {
  sellerId: number;
  productId: number;
  name: string;
  description: string;
  price: number;
  category: string;
  quantity: number;
  availableStock: number;
  remainingStock: number;
  subtotal: number;
  storeId: string;
  storeName: string;
  image: string;
}

interface CartData {
  cartId: number;
  userId: number;
  items: CartItem[];
  total: number;
}

interface StoreGroup {
  storeId: string;
  storeName: string;
  sellerId: number;
  items: CartItem[];
}

function groupItemsByStore(items: CartItem[]): StoreGroup[] {
  const groups = new Map<string, StoreGroup>();

  items.forEach((item) => {
    const sellerId = item.sellerId ?? 0;
    const storeId = `seller-${sellerId}`;
    const storeName = `Seller #${sellerId}`;
    const existing = groups.get(storeId);

    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(storeId, {
        storeId,
        storeName,
        sellerId,
        items: [item],
      });
    }
  });

  return Array.from(groups.values());
}

function Cart() {
  const { isAuthenticated } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();
  const { handleOpenModalAlert } = useModal();

  const [cartId, setCartId] = useState<number | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const retrieveCart = useCallback(async () => {
    const response = await request({
      method: "GET",
      endpoint: API_ACTION.CART.GET_MY_CART,
      payload: {},
      showModal: false,
    });

    if (response?.statusCode === 404) {
      setCartId(null);
      setItems([]);
      return;
    }

    if (!response?.success || !response?.data) {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.RETREVE_DATA_FAILED,
      });
      return;
    }

    const cartData: CartData = response.data;

    setCartId(cartData.cartId);
    setItems(
      (cartData.items || []).map((item: CartItem) => {
        const sellerId = item.sellerId ?? 0;

        return {
          ...item,
          sellerId,
          storeId: `seller-${sellerId}`,
          storeName: `Seller #${sellerId}`,
          image: shopBag,
        };
      }),
    );
  }, [request, handleOpenModalAlert]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN);
      return;
    }

    const fetchCart = async () => {
      setIsLoading(true);
      await retrieveCart();
      setIsLoading(false);
    };

    fetchCart();
  }, [isAuthenticated, navigate, retrieveCart]);

  const storeGroups = useMemo(() => {
    return groupItemsByStore(items);
  }, [items]);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleQuantityChange = async (productId: number, quantity: number) => {
    if (cartId === null) return;

    const currentItem = items.find((item) => item.productId === productId);
    if (!currentItem) return;

    if (quantity < 1) return;

    if (quantity > currentItem.availableStock) {
      handleOpenModalAlert({
        title: MODAL_TITLE.STOCK_LIMIT_REACHED,
        message: MESSAGE.STOCK_LIMIT_REACHED,
      });

      return;
    }

    const previousItems = items;

    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity,
              subtotal: item.price * quantity,
              remainingStock: item.availableStock - quantity,
            }
          : item,
      ),
    );

    const response = await request({
      method: "PATCH",
      endpoint: API_ACTION.CART.UPDATE_ITEM,
      payload: {
        cartId,
        productId,
        quantity,
      },
      showModal: false,
    });

    if (!response?.success) {
      setItems(previousItems);

      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: response.message || MESSAGE.UPDATE_PRODUCT_FAILED,
      });

      return;
    }

    if (response.data?.items) {
      setItems((prevItems) =>
        response.data.items.map((updatedItem: CartItem) => {
          const previousItem = prevItems.find(
            (item) => item.productId === updatedItem.productId,
          );

          const sellerId = updatedItem.sellerId ?? previousItem?.sellerId ?? 0;

          return {
            ...updatedItem,
            sellerId,
            storeId: `seller-${sellerId}`,
            storeName: `Seller #${sellerId}`,
            image: previousItem?.image ?? shopBag,
          };
        }),
      );
    }
  };

  const handleDelete = async (productId: number) => {
    if (cartId === null) return;

    const response = await request({
      method: "DELETE",
      endpoint: `${API_ACTION.CART.DELETE_ITEM}/${cartId}/${productId}`,
      payload: {},
      showModal: false,
    });

    if (!response?.success) {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: response.message || MESSAGE.DELETE_PRODUCT_FAILED,
      });

      return;
    }

    setItems((prev) => prev.filter((item) => item.productId !== productId));

    handleOpenModalAlert({
      title: MODAL_TITLE.SUCCESS,
      message: response.message || MESSAGE.DELETE_PRODUCT_SUCCESS,
    });
  };

  const handleCheckout = () => {
    if (items.length === 0) return;

    navigate(PAGE_ROUTE_PATH.PAYMENT_PROCESS.CHECKOUT, {
      state: { fromCart: true },
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-primary-text/60">Loading cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex w-[calc(100%-32px)] max-w-4xl flex-col items-center justify-center py-24 text-center">
        <ShoppingBag className="h-16 w-16 text-primary-text/30" />
        <h1 className="mt-4 text-lg font-semibold text-primary-text">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-primary-text/60">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>
        <Link to={PAGE_ROUTE_PATH.HOME} className="mt-6">
          <Button variant="bold" className="px-8">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary-text">My Cart</h1>
              <p className="mt-1 text-sm text-primary-text/60">
                Review the products you want to purchase.
              </p>
            </div>
            <span className="text-sm text-primary-text/50">
              {items.length} product{items.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <div className="flex flex-col gap-5">
              {storeGroups.map((group) => (
                <section
                  key={group.storeId}
                  className="overflow-hidden rounded-2xl border border-button/60 bg-background shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-button/50 px-4 py-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAE9E5]">
                        <Store className="h-4 w-4 text-primary-text" />
                      </div>
                      <span className="truncate text-sm font-semibold text-primary-text">
                        {group.storeName}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-primary-text/50">
                      {group.items.length} item
                      {group.items.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="divide-y divide-button/40">
                    {group.items.map((item) => {
                      const itemTotal = item.price * item.quantity;

                      return (
                        <div key={item.productId} className="p-4 sm:p-5">
                          <div className="flex gap-3 sm:gap-4">
                            <Link
                              to={PAGE_ROUTE_PATH.PRODUCT.PRODUCT_DETAIL.replace(
                                ":id",
                                String(item.productId),
                              )}
                              className="shrink-0"
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-20 w-20 rounded-xl object-cover transition-transform duration-200 hover:scale-[1.02] sm:h-24 sm:w-24"
                              />
                            </Link>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-col gap-1">
                                <Link
                                  to={PAGE_ROUTE_PATH.PRODUCT.PRODUCT_DETAIL.replace(
                                    ":id",
                                    String(item.productId),
                                  )}
                                  className="line-clamp-2 text-sm font-semibold leading-5 text-primary-text hover:underline sm:text-base"
                                >
                                  {item.name}
                                </Link>
                                <p className="text-xs text-primary-text/55 sm:text-sm">
                                  {formatPrice(item.price)} / item
                                </p>
                                <p className="mt-1 text-sm font-bold text-primary-text sm:text-base">
                                  {formatPrice(itemTotal)}
                                </p>
                                <p className="text-xs text-primary-text/50">
                                  Stock: {item.availableStock}
                                </p>
                              </div>

                              <div className="mt-3 flex items-center justify-end gap-2">
                                <StepperButton
                                  value={item.quantity}
                                  min={1}
                                  max={item.availableStock}
                                  onChange={(value) =>
                                    handleQuantityChange(item.productId, value)
                                  }
                                />
                                <button
                                  type="button"
                                  aria-label={`Remove ${item.name}`}
                                  onClick={() => handleDelete(item.productId)}
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary-text/45 transition-colors hover:bg-button-hover hover:text-red-500"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-button/60 bg-background p-5 shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-primary-text">
                  Order Summary
                </h2>
                <p className="mt-1 text-xs text-primary-text/50">
                  Your cart products
                </p>
              </div>

              <div className="mt-5 rounded-xl bg-[#EAE9E5]/50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-primary-text/60">Products</span>

                  <span className="font-semibold text-primary-text">
                    {items.length}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-primary-text/60">Total quantity</span>

                  <span className="font-semibold text-primary-text">
                    {totalQuantity}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-primary-text/60">Subtotal</span>

                  <span className="font-medium text-primary-text">
                    {formatPrice(total)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-primary-text/60">Shipping</span>

                  <span className="text-xs text-primary-text/50">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-button/60" />
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-primary-text">
                    Total
                  </p>
                  <p className="mt-1 text-xs text-primary-text/50">
                    Before shipping
                  </p>
                </div>
                <p className="text-xl font-bold text-primary-text">
                  {formatPrice(total)}
                </p>
              </div>

              <Button
                variant="bold"
                fullWidth
                disabled={items.length === 0}
                onClick={handleCheckout}
                className="mt-5"
              >
                Checkout
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Cart;
