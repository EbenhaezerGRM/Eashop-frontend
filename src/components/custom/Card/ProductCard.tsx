import { Link, useNavigate } from "react-router";
import { Info, ShoppingCart } from "lucide-react";
import { Button } from "../index";
import { formatPrice } from "../../../utils/helper";
import { PAGE_ROUTE_PATH } from "../../../../config";

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  description?: string;
  stock?: number;
  sellerId?: number | null;
}

interface ProductCardProps {
  product: Product;
  to?: string;
  showAddToCart?: boolean;
  onAddToCart?: (product: Product) => void;
  isOwnProduct?: boolean;
}

function ProductCard({
  product,
  to = PAGE_ROUTE_PATH.PRODUCT.PRODUCT_DETAIL.replace(
    ":id",
    String(product.id),
  ),
  showAddToCart = false,
  onAddToCart,
  isOwnProduct = false,
}: ProductCardProps) {
  const navigate = useNavigate();

  const handleActionClick = () => {
    if (isOwnProduct) {
      navigate(to);
      return;
    }

    onAddToCart?.(product);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-button/60 bg-background transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link to={to} className="relative block overflow-hidden bg-accent">
        <span className="absolute right-3 top-3 z-10 rounded-md bg-background/90 px-2.5 py-1 text-[10px] font-medium text-primary-text shadow-sm backdrop-blur">
          {product.category}
        </span>
        <img
          src="https://placehold.co/600x600?text=Product"
          alt={product.name}
          className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-52"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={to} className="text-sm font-medium text-primary-text">
          {product.name}
        </Link>

        <div className={`mt-auto ${showAddToCart ? "pt-3" : "pt-2"}`}>
          <p className="text-base font-bold text-primary-text">
            {formatPrice(product.price)}
          </p>

          {showAddToCart && (
            <Button
              variant={isOwnProduct ? "outline" : "bold"}
              fullWidth
              className="mt-3 gap-2"
              onClick={handleActionClick}
            >
              {!isOwnProduct ? (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  <span>Add to cart</span>
                </>
              ) : (
                <>
                  <Info className="h-4 w-4" />
                  <span>Product detail</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
