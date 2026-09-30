import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";

import { Button, StepperButton } from "../../components/custom";

interface Product {
  id: string;
  name: string;
  image: string;
  description: string;
  stock: number;
  price: number;
}

const mockProducts: Product[] = [
  {
    id: "pixiedust-barrier-skincare",
    name: "Pixiedust Barrier Skincare",
    image: "/images/products/pixiedust-barrier-skincare.jpg",
    description:
      "PixieDust Skin Barrier is a lightweight yet deeply nourishing skincare formula designed to help strengthen and protect your skin's natural barrier. Infused with hydrating and soothing ingredients, it helps reduce dryness, calm sensitive skin, and lock in long-lasting moisture for a healthier-looking complexion. Its fast-absorbing, non-sticky texture makes it perfect for daily use, leaving your skin feeling soft, balanced, and refreshed throughout the day. Suitable for dry, sensitive, and easily irritated skin, PixieDust Skin Barrier supports your skin's recovery while enhancing its natural glow.",
    stock: 12,
    price: 200000,
  },
];

function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")},00`;
}

function ProductDetail() {
  const { id } = useParams();

  const product =
    mockProducts.find((item) => item.id === id) ?? mockProducts[0];

  const [quantity, setQuantity] = useState(1);

  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  useEffect(() => {
    const checkClamped = () => {
      const el = descriptionRef.current;
      if (!el) return;

      setIsClamped(el.scrollHeight > el.clientHeight + 1);
    };

    checkClamped();
    window.addEventListener("resize", checkClamped);

    return () => window.removeEventListener("resize", checkClamped);
  }, [product.description]);

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-6xl py-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="self-start overflow-hidden rounded-2xl bg-button/20">
          <img
            src={product.image}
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
              {product.description}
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
              Quantity: {product.stock}
            </span>

            <div className="flex items-center gap-4">
              <StepperButton
                value={quantity}
                min={1}
                max={product.stock}
                onChange={setQuantity}
              />

              <Button variant="bold" fullWidth className="h-10">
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
