import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, PackageOpen, Trash2 } from "lucide-react";
import { Button, ConfirmationModal } from "../../../components/custom";
import { PAGE_ROUTE_PATH } from "../../../../config";

interface ShopProduct {
  id: string;
  title: string;
  image: string;
  price: number;
  stock: number;
}

const initialProducts: ShopProduct[] = [
  {
    id: "pixiedust-barrier-skincare",
    title: "Pixiedust Barrier Skincare",
    image: "/images/products/pixiedust-barrier-skincare.jpg",
    price: 200000,
    stock: 12,
  },
  {
    id: "sandalwood-perfume",
    title: "SandalWood Perfume",
    image: "/images/products/sandalwood-perfume.jpg",
    price: 80000,
    stock: 20,
  },
  {
    id: "golden-ring",
    title: "Golden Ring",
    image: "/images/products/golden-ring.jpg",
    price: 600000,
    stock: 5,
  },
];

function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")},00`;
}

function ManageProduct() {
  const navigate = useNavigate();

  const [products, setProducts] = useState<ShopProduct[]>(initialProducts);
  const [deleteTarget, setDeleteTarget] = useState<ShopProduct | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <Link
        to={PAGE_ROUTE_PATH.PROFILE.PROFILE}
        className="inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Profile
      </Link>
      <h1 className="text-2xl font-bold text-primary-text">Manage Products</h1>

      {products.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-button p-12 text-center">
          <PackageOpen className="h-12 w-12 text-primary-text/30" />

          <p className="mt-3 text-sm text-primary-text/60">
            You don&apos;t have any products yet.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-4"
            >
              <img
                src={product.image}
                alt={product.title}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h2 className="truncate text-sm font-semibold text-primary-text">
                  {product.title}
                </h2>

                <p className="text-sm font-semibold text-primary-text">
                  {formatPrice(product.price)}
                </p>

                <p className="text-xs text-primary-text/60">
                  Stock: {product.stock}
                </p>
              </div>

              <button
                type="button"
                aria-label={`Delete ${product.title}`}
                onClick={() => setDeleteTarget(product)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary-text/50 transition-colors hover:bg-button-hover hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Button
        variant="bold"
        fullWidth
        className="mt-6"
        onClick={() => navigate(PAGE_ROUTE_PATH.PROFILE.ADD_PRODUCT)}
      >
        Add Product
      </Button>

      <ConfirmationModal
        open={deleteTarget !== null}
        title="Delete product?"
        message={
          "Item will be removed from your products. This action can't be undone."
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default ManageProduct;
