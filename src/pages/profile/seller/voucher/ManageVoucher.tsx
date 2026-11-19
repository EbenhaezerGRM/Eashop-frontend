import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Ticket, Trash2, RefreshCw } from "lucide-react";

import { Button, ConfirmationModal } from "../../../../components/custom";
import { PAGE_ROUTE_PATH } from "../../../../../config";
import { formatPrice } from "../../../../utils/formatPrice";
import { useApi } from "../../../../api/useApi";

interface ShopVoucher {
  id: number;
  name: string;
  voucherType: string;
  stock: number;
  discountType: string;
  discountValue: number;
  minimumPurchase: number;
  maximumDiscount: number | null;
  isStackable: boolean;
  startsAt: string;
  endsAt: string;
}

interface SellerPromoConfig {
  id: number;
  name: string;
  source: string;
  sellerId: number;
  voucherType: string;
  stock: number;
  discountType: string;
  discountValue: number;
  minimumPurchase: number;
  maximumDiscount: number | null;
  shippingDiscountTiers: unknown;
  isStackable: boolean;
  startsAt: string;
  endsAt: string;
}

interface SellerPromoResponse {
  config: SellerPromoConfig;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDiscountLabel(voucher: ShopVoucher) {
  if (voucher.discountType === "PERCENTAGE") {
    return `${voucher.discountValue}% OFF`;
  }

  if (voucher.discountType === "FIXED") {
    return `${formatPrice(voucher.discountValue)} OFF`;
  }

  return voucher.discountValue.toString();
}

function ManageVoucher() {
  const navigate = useNavigate();
  const { request } = useApi();

  const [vouchers, setVouchers] = useState<ShopVoucher[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<ShopVoucher | null>(null);

  // =========================================================
  // GET Seller Vouchers
  // =========================================================
  const retrieveVouchers = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await request({
        method: "GET",
        endpoint: "/sellers/me/promos",
      });

      if (response?.success) {
        const responseData: SellerPromoResponse[] = response.data || [];

        const mappedVouchers: ShopVoucher[] = responseData.map((item) => ({
          id: item.config.id,
          name: item.config.name,
          voucherType: item.config.voucherType,
          stock: item.config.stock,
          discountType: item.config.discountType,
          discountValue: item.config.discountValue,
          minimumPurchase: item.config.minimumPurchase,
          maximumDiscount: item.config.maximumDiscount,
          isStackable: item.config.isStackable,
          startsAt: item.config.startsAt,
          endsAt: item.config.endsAt,
        }));

        setVouchers(mappedVouchers);
      } else {
        setErrorMessage(response?.message || "Failed to retrieve vouchers.");
      }
    } catch (error) {
      console.error("Failed to retrieve vouchers:", error);
      setErrorMessage("Failed to retrieve vouchers. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    retrieveVouchers();
  }, []);

  // =========================================================
  // DELETE Seller Voucher
  // =========================================================
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    setErrorMessage("");

    try {
      const response = await request({
        method: "DELETE",
        endpoint: "/sellers/me/promos",
        payload: {
          promoId: deleteTarget.id,
        },
      });

      if (response?.success) {
        setVouchers((prev) =>
          prev.filter((item) => item.id !== deleteTarget.id),
        );

        setDeleteTarget(null);
      } else {
        setErrorMessage(response?.message || "Failed to delete voucher.");
      }
    } catch (error) {
      console.error("Failed to delete voucher:", error);
      setErrorMessage("Failed to delete voucher. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // =========================================================
  // Render Vouchers
  // =========================================================
  const renderVouchers = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="h-6 w-6 animate-spin text-primary-text/50" />

          <p className="mt-3 text-sm text-primary-text/60">
            Loading vouchers...
          </p>
        </div>
      );
    }

    if (errorMessage && vouchers.length === 0) {
      return (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-button p-12 text-center">
          <p className="text-sm text-red-500">{errorMessage}</p>

          <Button variant="outline" className="mt-4" onClick={retrieveVouchers}>
            Try Again
          </Button>
        </div>
      );
    }

    if (vouchers.length === 0) {
      return (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-button p-12 text-center">
          <Ticket className="h-12 w-12 text-primary-text/30" />

          <p className="mt-3 text-sm text-primary-text/60">
            You don't have any vouchers yet.
          </p>

          <p className="mt-1 text-xs text-primary-text/40">
            Create vouchers to offer promotions to your customers.
          </p>
        </div>
      );
    }

    return (
      <div className="mt-6 flex flex-col gap-4">
        {vouchers.map((voucher) => (
          <div
            key={voucher.id}
            className="flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-4"
          >
            {/* Voucher Icon */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-accent">
              <Ticket className="h-8 w-8 text-primary-text/50" />
            </div>

            {/* Voucher Information */}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 className="truncate text-sm font-semibold text-primary-text">
                {voucher.name}
              </h2>

              <p className="text-sm font-semibold text-primary-text">
                {getDiscountLabel(voucher)}
              </p>

              <p className="text-xs text-primary-text/60">
                Stock: {voucher.stock.toLocaleString("id-ID")}
              </p>

              <p className="text-xs text-primary-text/60">
                Min. Purchase: {formatPrice(voucher.minimumPurchase)}
              </p>

              {voucher.maximumDiscount !== null && (
                <p className="text-xs text-primary-text/60">
                  Max. Discount: {formatPrice(voucher.maximumDiscount)}
                </p>
              )}

              <p className="text-xs text-primary-text/60">
                Valid: {formatDate(voucher.startsAt)} –{" "}
                {formatDate(voucher.endsAt)}
              </p>

              <p className="text-xs text-primary-text/60">
                {voucher.isStackable
                  ? "Can be combined with other promotions"
                  : "Cannot be combined with other promotions"}
              </p>
            </div>

            {/* Delete Button */}
            <button
              type="button"
              aria-label={`Delete ${voucher.name}`}
              disabled={isDeleting}
              onClick={() => setDeleteTarget(voucher)}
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
      {/* Back to Seller Dashboard */}
      <Link
        to={PAGE_ROUTE_PATH.SELLER.SELLER_DASHBOARD}
        className="inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Seller Dashboard
      </Link>

      {/* Header */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-text">
            Manage Vouchers
          </h1>

          <p className="mt-1 text-sm text-primary-text/60">
            Manage your store promotions and vouchers
          </p>
        </div>

        <button
          type="button"
          onClick={retrieveVouchers}
          disabled={isLoading}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary-text/60 transition-colors hover:bg-button-hover hover:text-primary-text disabled:opacity-50"
          aria-label="Refresh vouchers"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Error Message */}
      {errorMessage && vouchers.length > 0 && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {errorMessage}
        </div>
      )}

      {/* Voucher List */}
      {renderVouchers()}

      {/* Add Voucher */}
      <Button
        variant="bold"
        fullWidth
        className="mt-6"
        onClick={() => navigate(PAGE_ROUTE_PATH.SELLER.ADD_VOUCHER)}
      >
        Add Voucher
      </Button>

      {/* Delete Confirmation */}
      <ConfirmationModal
        open={deleteTarget !== null}
        title="Delete voucher?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action can't be undone.`
            : "Voucher will be removed from your vouchers. This action can't be undone."
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default ManageVoucher;
