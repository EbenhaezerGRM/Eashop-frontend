import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  ShoppingCart,
  Truck,
} from "lucide-react";
import {
  API_ACTION,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
} from "../../../config";
import { formatPrice } from "../../utils/helper";
import { Button, StepperButton } from "../../components/custom";
import { useApi } from "../../api/useApi";
import { useAuth } from "../../contexts/AuthContext";
import { useModal } from "../../hooks/useModal";

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  stock: number;
  price: number;
  sellerId: number | null;
}

interface CartItem {
  productId: number;
  name: string;
  description: string;
  price: number;
  category: string;
  quantity: number;
  availableStock: number;
  remainingStock: number;
  subtotal: number;
}

function ProductDetail() {
  const { user, isAuthenticated, isAuthLoading } = useAuth();
  const { request } = useApi();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { handleOpenModalAlert } = useModal();

  const [product, setProduct] = useState<Product | null>(null);
  const [cartItem, setCartItem] = useState<CartItem | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [isProductLoading, setIsProductLoading] = useState(true);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  const isOwnProduct = Boolean(
    product &&
    user?.sellerId &&
    product.sellerId !== null &&
    product.sellerId === user.sellerId,
  );

  useEffect(() => {
    let isActive = true;

    const retrieveProductDetail = async () => {
      if (!id) {
        setProduct(null);
        setIsProductLoading(false);
        return;
      }

      setIsProductLoading(true);

      const response = await request({
        method: "GET",
        endpoint: `${API_ACTION.PRODUCT.SEARCH_PRODUCT}?query=${encodeURIComponent(id)}`,
        payload: {},
        showModal: false,
      });

      if (!isActive) return;

      if (response) {
        const productData = Array.isArray(response.data)
          ? response.data.find(
              (item: Product) => String(item.id) === String(id),
            )
          : response.data;

        setProduct(productData || null);
        setQuantity(1);
      } else {
        setProduct(null);

        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
      }

      setIsProductLoading(false);
    };

    retrieveProductDetail();

    return () => {
      isActive = false;
    };
  }, [id, request]);

  useEffect(() => {
    let isActive = true;

    const retrieveMyCart = async () => {
      if (isAuthLoading) return;

      if (!isAuthenticated) {
        setCartItem(null);
        setIsCartLoading(false);
        return;
      }

      setIsCartLoading(true);

      const response = await request({
        method: "GET",
        endpoint: API_ACTION.CART.GET_MY_CART,
        payload: {},
        showModal: false,
      });

      if (!isActive) return;

      if (response?.success || response?.statusCode === 404) {
        const items: CartItem[] = response?.data?.items || [];

        const existingItem = items.find(
          (item) => String(item.productId) === String(id),
        );

        setCartItem(existingItem || null);
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
      }

      setIsCartLoading(false);
    };

    retrieveMyCart();

    return () => {
      isActive = false;
    };
  }, [id, isAuthenticated, isAuthLoading, request]);

  const remainingStock = product
    ? Math.max(0, cartItem ? cartItem.remainingStock : product.stock)
    : 0;

  useEffect(() => {
    if (remainingStock > 0) {
      setQuantity((prev) => Math.min(prev, remainingStock));
    } else {
      setQuantity(1);
    }
  }, [remainingStock]);

  useEffect(() => {
    const checkClamped = () => {
      const el = descriptionRef.current;
      if (!el) return;
      setIsClamped(el.scrollHeight > el.clientHeight + 1);
    };

    checkClamped();
    window.addEventListener("resize", checkClamped);

    return () => {
      window.removeEventListener("resize", checkClamped);
    };
  }, [product?.description, isExpanded]);

  const handleAddToCart = async () => {
    if (!product || isAddingToCart) return;

    if (!isAuthenticated) {
      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, {
        state: {
          from: location,
        },
      });

      return;
    }

    if (isOwnProduct) {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.ADD_OWN_PRODUCT_FAILED,
      });

      return;
    }

    if (remainingStock <= 0 || quantity > remainingStock) {
      handleOpenModalAlert({
        title: MODAL_TITLE.STOCK_LIMIT_REACHED,
        message: MESSAGE.STOCK_LIMIT_REACHED,
      });

      return;
    }

    setIsAddingToCart(true);

    try {
      const response = await request({
        method: "POST",
        endpoint: API_ACTION.CART.ADD_ITEM,
        payload: {
          productId: product.id,
          quantity,
        },
      });

      if (!response) return;

      const updatedItems: CartItem[] = response.data?.items || [];

      const updatedItem = updatedItems.find(
        (item) => String(item.productId) === String(product.id),
      );

      setCartItem(updatedItem || null);
      setQuantity(1);

      handleOpenModalAlert({
        title: MODAL_TITLE.SUCCESS,
        message: response.message || MESSAGE.ADD_PRODUCT_SUCCESS,
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  if (isProductLoading || isAuthLoading) {
    return (
      <div className="mx-auto w-[calc(100%-32px)] max-w-6xl py-10">
        <div className="grid animate-pulse grid-cols-1 gap-8 md:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-button/30" />

          <div className="flex flex-col gap-5 py-4">
            <div className="h-5 w-24 rounded bg-button/30" />
            <div className="h-9 w-3/4 rounded bg-button/30" />
            <div className="h-5 w-1/2 rounded bg-button/30" />
            <div className="mt-6 h-24 rounded bg-button/30" />
            <div className="mt-auto h-16 rounded bg-button/30" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[50vh] w-[calc(100%-32px)] max-w-6xl flex-col items-center justify-center gap-4 py-10">
        <Package className="h-14 w-14 text-primary-text/30" />
        <h2 className="text-xl font-semibold text-primary-text">
          Product Not Found
        </h2>
        <p className="text-sm text-primary-text/60">
          Sorry, this product is unavailable.
        </p>
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 inline h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  const isOutOfStock = remainingStock <= 0;
  const selectedSubtotal = product.price * quantity;

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    description:
      product.description ||
      `Buy ${product.name} for ${formatPrice(product.price)} only on Eashop.`,
    sku: String(product.id),
    category: product.category,
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: product.price,
      availability:
        remainingStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-6xl py-8 md:py-12">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-sm text-primary-text/60 transition-colors hover:text-primary-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-12">
        <div className="md:sticky md:top-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#F5F4F1]">
            <img
              src="https://placehold.co/800x800?text=Product"
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-xl bg-[#F7F6F3] p-4">
              <Truck className="h-5 w-5 shrink-0 text-primary-text/60" />
              <div>
                <p className="text-xs font-semibold text-primary-text">
                  Ready to Ship
                </p>
                <p className="mt-0.5 text-[11px] text-primary-text/50">
                  Order your product
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#F7F6F3] p-4">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-primary-text/60" />
              <div>
                <p className="text-xs font-semibold text-primary-text">
                  Secure Shopping
                </p>
                <p className="mt-0.5 text-[11px] text-primary-text/50">
                  Easy and convenient
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary-text">
                {product.category}
              </span>
              {isOutOfStock ? (
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
                  Out of Stock
                </span>
              ) : (
                <span className="rounded-full bg-[#EDF5ED] px-3 py-1 text-xs font-medium text-[#426C45]">
                  In Stock
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold leading-tight text-primary-text md:text-3xl lg:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-3xl font-bold tracking-tight text-primary-text">
              {formatPrice(product.price)}
            </p>
          </div>

          <div className="mt-7 border-t border-button/40 pt-6">
            <h2 className="mb-3 text-sm font-semibold text-primary-text">
              Product Description
            </h2>
            <p
              ref={descriptionRef}
              className={`whitespace-pre-line text-sm leading-7 text-primary-text/70 ${
                isExpanded ? "" : "line-clamp-6"
              }`}
            >
              {product.description || "No description available."}
            </p>
            {isClamped && (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="mt-2 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
              >
                {isExpanded ? "Read Less" : "Read More"}
              </button>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-button/60 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold text-primary-text">
                Purchase Details
              </h2>
              <span className="text-xs text-primary-text/50">
                Product ID #{product.id}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm text-primary-text/60">
                Available Stock
              </span>
              <span
                className={`text-sm font-semibold ${
                  isOutOfStock ? "text-red-500" : "text-primary-text"
                }`}
              >
                {remainingStock} items
              </span>
            </div>

            {cartItem && (
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-primary-text/60">
                  Already in Cart
                </span>
                <span className="text-sm font-semibold text-primary-text">
                  {cartItem.quantity} items
                </span>
              </div>
            )}

            <div className="my-5 border-t border-dashed border-button/60" />

            {!isOwnProduct && (
              <>
                <div className="my-5 border-t border-dashed border-button/60" />

                {isOutOfStock ? (
                  <div className="rounded-xl bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-600">
                      Maximum quantity reached
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-red-500/80">
                      {cartItem
                        ? "You have already added all available stock to your cart."
                        : "This product is currently out of stock."}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-primary-text">
                          Quantity
                        </p>
                        <p className="mt-1 text-xs text-primary-text/50">
                          Select your quantity
                        </p>
                      </div>
                      <StepperButton
                        value={quantity}
                        min={1}
                        max={remainingStock}
                        onChange={setQuantity}
                      />
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-button/40 pt-4">
                      <span className="text-sm text-primary-text/60">
                        Subtotal
                      </span>
                      <span className="text-lg font-bold text-primary-text">
                        {formatPrice(selectedSubtotal)}
                      </span>
                    </div>
                  </>
                )}
                <Button
                  variant="bold"
                  fullWidth
                  className="mt-5 h-12"
                  disabled={
                    isOwnProduct ||
                    isOutOfStock ||
                    isCartLoading ||
                    isAddingToCart ||
                    quantity > remainingStock
                  }
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 inline h-5 w-5" />
                  {isAddingToCart
                    ? "Adding to Cart..."
                    : isCartLoading
                      ? "Checking Cart..."
                      : "Add To Cart"}
                </Button>
              </>
            )}

            {!isAuthenticated && (
              <p className="mt-3 text-center text-xs text-primary-text/50">
                You need to sign in before adding products to your cart.
              </p>
            )}
          </div>
        </div>
      </div>
      {product && (
        <>
          <title>{`${product.name} | Eashop`}</title>
          <meta
            name="description"
            content={
              product.description ||
              `Buy ${product.name} harga ${formatPrice(product.price)} only on Eashop.`
            }
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
          />
        </>
      )}
    </div>
  );
}

export default ProductDetail;
