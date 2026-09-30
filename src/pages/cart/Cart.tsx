import { useState } from "react";
import { Link } from "react-router";
import { ShoppingBag, Store, Trash2 } from "lucide-react";

import { Button, CheckButton, StepperButton } from "../../components/custom";
import { shopBag } from "../../assets";

interface CartItem {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  image: string;
  price: number;
  stock: number;
  quantity: number;
  checked: boolean;
}

const initialCartItems: CartItem[] = [
  {
    id: "pixiedust-barrier-skincare",
    storeId: "eashop-beauty",
    storeName: "Eashop Beauty Store",
    name: "Pixiedust Barrier Skincare",
    image: shopBag,
    price: 200000,
    stock: 12,
    quantity: 1,
    checked: true,
  },
  {
    id: "sandalwood-perfume",
    storeId: "eashop-beauty",
    storeName: "Eashop Beauty Store",
    name: "SandalWood Perfume",
    image: shopBag,
    price: 80000,
    stock: 2,
    quantity: 1,
    checked: false,
  },
  {
    id: "mary-jane-flatshoes",
    storeId: "eashop-fashion",
    storeName: "Eashop Fashion Store",
    name: "Mary Jane Flatshoes",
    image: shopBag,
    price: 150000,
    stock: 8,
    quantity: 2,
    checked: true,
  },
];

function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")},00`;
}

interface StoreGroup {
  storeId: string;
  storeName: string;
  items: CartItem[];
}

function groupItemsByStore(items: CartItem[]): StoreGroup[] {
  const groups = new Map<string, StoreGroup>();

  items.forEach((item) => {
    const existing = groups.get(item.storeId);

    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(item.storeId, {
        storeId: item.storeId,
        storeName: item.storeName,
        items: [item],
      });
    }
  });

  return Array.from(groups.values());
}

function Cart() {
  const [items, setItems] = useState<CartItem[]>(initialCartItems);

  const allChecked = items.length > 0 && items.every((item) => item.checked);
  const checkedItems = items.filter((item) => item.checked);
  const checkedCount = checkedItems.length;

  const total = checkedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const storeGroups = groupItemsByStore(items);

  const handleToggleAll = () => {
    setItems((prev) => prev.map((item) => ({ ...item, checked: !allChecked })));
  };

  const handleToggleStore = (storeId: string, nextChecked: boolean) => {
    setItems((prev) =>
      prev.map((item) =>
        item.storeId === storeId ? { ...item, checked: nextChecked } : item,
      ),
    );
  };

  const handleToggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  };

  const handleQuantityChange = (id: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item)),
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDeleteSelected = () => {
    setItems((prev) => prev.filter((item) => !item.checked));
  };

  const handleCheckout = () => {
    console.log("Checkout:", checkedItems);
  };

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

        <Link to="/product" className="mt-6">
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
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-button/60 bg-background px-4 py-3">
              <CheckButton
                id="select-all"
                label={`Select All (${items.length})`}
                checked={allChecked}
                onChange={handleToggleAll}
              />

              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-red-500 transition-colors hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    Delete ({checkedCount})
                  </span>
                </button>
              )}
            </div>

            <div className="flex flex-col gap-5">
              {storeGroups.map((group) => {
                const groupAllChecked =
                  group.items.length > 0 &&
                  group.items.every((item) => item.checked);

                return (
                  <section
                    key={group.storeId}
                    className="overflow-hidden rounded-2xl border border-button/60 bg-background shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-button/50 px-4 py-3 sm:px-5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CheckButton
                          id={`store-${group.storeId}`}
                          label=""
                          checked={groupAllChecked}
                          onChange={() =>
                            handleToggleStore(group.storeId, !groupAllChecked)
                          }
                          aria-label={`Select all items from ${group.storeName}`}
                        />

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
                          <div
                            key={item.id}
                            className={`p-4 transition-colors sm:p-5 ${
                              item.checked
                                ? "bg-background"
                                : "bg-primary-text/[0.015]"
                            }`}
                          >
                            <div className="flex gap-3 sm:gap-4">
                              <div className="flex shrink-0 items-start pt-1">
                                <CheckButton
                                  id={item.id}
                                  label=""
                                  checked={item.checked}
                                  onChange={() => handleToggleItem(item.id)}
                                  aria-label={`Select ${item.name}`}
                                />
                              </div>

                              <Link
                                to={`/products/${item.id}`}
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
                                    to={`/products/${item.id}`}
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
                                </div>

                                <div className="mt-3 flex items-center justify-end gap-2">
                                  <StepperButton
                                    value={item.quantity}
                                    min={1}
                                    max={item.stock}
                                    onChange={(value) =>
                                      handleQuantityChange(item.id, value)
                                    }
                                  />

                                  <button
                                    type="button"
                                    aria-label={`Remove ${item.name}`}
                                    onClick={() => handleDelete(item.id)}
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
                );
              })}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-button/60 bg-background p-5 shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-primary-text">
                  Order Summary
                </h2>

                <p className="mt-1 text-xs text-primary-text/50">
                  Your selected products
                </p>
              </div>

              <div className="mt-5 rounded-xl bg-[#EAE9E5]/50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-primary-text/60">Selected items</span>

                  <span className="font-semibold text-primary-text">
                    {checkedCount}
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
                disabled={checkedCount === 0}
                onClick={handleCheckout}
                className="mt-5"
              >
                Checkout
              </Button>

              {checkedCount === 0 && (
                <p className="mt-3 text-center text-xs text-primary-text/50">
                  Select at least one product to continue.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-button bg-background/95 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] backdrop-blur lg:hidden">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs text-primary-text/55">
              Total ({checkedCount} item
              {checkedCount !== 1 ? "s" : ""})
            </p>

            <p className="truncate text-lg font-bold text-primary-text">
              {formatPrice(total)}
            </p>
          </div>

          <Button
            variant="bold"
            disabled={checkedCount === 0}
            onClick={handleCheckout}
            className="shrink-0 px-7"
          >
            Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
