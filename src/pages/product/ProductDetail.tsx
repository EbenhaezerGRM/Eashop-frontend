import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";

import { API_ACTION } from "../../../config";
import { formatPrice } from "../../utils/formatPrice";
import { Button, StepperButton } from "../../components/custom";
import { useApi } from "../../api/useApi";

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  stock: number;
  price: number;
  sellerId: number | null;
}

function ProductDetail() {
  const { id } = useParams();

  const { request } = useApi();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);

  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  // Retrieve product detail
  useEffect(() => {
    let isActive = true;

    const retrieveProductDetail = async () => {
      if (!id) return;

      const response = await request({
        method: "GET",
        endpoint: `${API_ACTION.PRODUCT.SEARCH_PRODUCT}?query=${encodeURIComponent(id)}`,
        payload: {},
      });

      if (!isActive) return;

      if (response) {
        const productData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;

        setProduct(productData || null);
        setQuantity(1);
      }
    };

    retrieveProductDetail();

    return () => {
      isActive = false;
    };
  }, [id, request]);

  // Check description clamp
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

  // Product not found
  if (!product) {
    return (
      <div className="mx-auto flex min-h-[50vh] w-[calc(100%-32px)] max-w-6xl items-center justify-center py-10">
        <p className="text-sm text-primary-text/60">Product not found.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-6xl py-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="self-start overflow-hidden rounded-2xl bg-button/20">
          <img
            src="https://placehold.co/600x600?text=Product"
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>

        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-primary-text md:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4">
            <p
              ref={descriptionRef}
              className={`whitespace-pre-line text-sm leading-relaxed text-primary-text/80 ${
                isExpanded ? "" : "line-clamp-6"
              }`}
            >
              {product.description || "No description available."}
            </p>

            {isClamped && (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="mt-2 text-sm font-semibold text-primary-text underline-offset-2 hover:underline"
              >
                {isExpanded ? "Read Less" : "Read More"}
              </button>
            )}
          </div>

          <div className="mt-auto flex items-center justify-end pt-8">
            <p className="text-2xl font-bold text-primary-text">
              {formatPrice(product.price)}
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <span className="text-sm font-medium text-primary-text/70">
              Stock: {product.stock}
            </span>

            <div className="flex items-center gap-4">
              <StepperButton
                value={quantity}
                min={1}
                max={product.stock}
                onChange={setQuantity}
              />

              <Button
                variant="bold"
                fullWidth
                className="h-10"
                disabled={product.stock <= 0}
              >
                Add To Cart
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
