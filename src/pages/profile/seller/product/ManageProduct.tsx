import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  PackageOpen,
  Trash2,
  Package,
  RefreshCw,
} from "lucide-react";
import { Button, ConfirmationModal } from "../../../../components/custom";
import {
  API_ACTION,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
} from "../../../../../config";
import { formatPrice } from "../../../../utils/formatPrice";
import { useApi } from "../../../../api/useApi";
import { useModal } from "../../../../hooks/useModal";

interface ShopProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  sellerId: number;
}

function ManageProduct() {
  const navigate = useNavigate();
  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();

  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ShopProduct | null>(null);

  const retrieveProducts = async () => {
    setIsLoading(true);

    try {
      const response = await request({
        method: "GET",
        endpoint: API_ACTION.SELLER.GET_SELLER_PRODUCT,
        showModal: false,
      });

      if (response?.success) {
        setProducts(response?.data || []);
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    retrieveProducts();
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);

    const response = await request({
      method: "DELETE",
      endpoint: API_ACTION.SELLER.DELETE_SELLER_PRODUCT,
      payload: {
        productId: deleteTarget.id,
      },
      showModal: false,
    });

    if (response?.success) {
      setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);

      handleOpenModalAlert({
        title: MODAL_TITLE.SUCCESS,
        message: MESSAGE.DELETE_PRODUCT_SUCCESS,
      });
    } else {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.DELETE_PRODUCT_FAILED,
      });
    }
  };

  const renderProducts = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="h-6 w-6 animate-spin text-primary-text/50" />
          <p className="mt-3 text-sm text-primary-text/60">
            Loading products...
          </p>
        </div>
      );
    }

    if (products.length === 0) {
      return (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-button p-12 text-center">
          <PackageOpen className="h-12 w-12 text-primary-text/30" />
          <p className="mt-3 text-sm text-primary-text/60">
            You don't have any products yet.
          </p>
          <p className="mt-1 text-xs text-primary-text/40">
            Start adding products to your store.
          </p>
        </div>
      );
    }

    return (
      <div className="mt-6 flex flex-col gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-4"
          >
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-accent">
              <Package className="h-8 w-8 text-primary-text/40" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 className="truncate text-sm font-semibold text-primary-text">
                {product.name}
              </h2>
              <p className="text-sm font-semibold text-primary-text">
                {formatPrice(product.price)}
              </p>
              <p className="text-xs text-primary-text/60">
                Category: {product.category}
              </p>
              <p className="text-xs text-primary-text/60">
                Stock: {product.stock}
              </p>
            </div>

            <button
              type="button"
              aria-label={`Delete ${product.name}`}
              disabled={isDeleting}
              onClick={() => setDeleteTarget(product)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary-text/50 transition-colors hover:bg-button-hover hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <Link
        to={PAGE_ROUTE_PATH.SELLER.SELLER_DASHBOARD}
        className="inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Seller Dashboard
      </Link>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-text">
            Manage Products
          </h1>
          <p className="mt-1 text-sm text-primary-text/60">
            Manage your products and inventory
          </p>
        </div>

        <button
          type="button"
          onClick={retrieveProducts}
          disabled={isLoading}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary-text/60 transition-colors hover:bg-button-hover hover:text-primary-text disabled:opacity-50"
          aria-label="Refresh products"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {renderProducts()}

      <Button
        variant="bold"
        fullWidth
        className="mt-6"
        onClick={() => navigate(PAGE_ROUTE_PATH.SELLER.ADD_PRODUCT)}
      >
        Add Product
      </Button>

      <ConfirmationModal
        open={deleteTarget !== null}
        title={MODAL_TITLE.INFORMATION}
        message={MESSAGE.DELETE_PRODUCT_CONFIRMATION}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default ManageProduct;
