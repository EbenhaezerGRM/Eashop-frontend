import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Ticket, Trash2 } from "lucide-react";
import { Button, ConfirmationModal } from "../../../components/custom";
import { PAGE_ROUTE_PATH } from "../../../../config";

interface ShopVoucher {
  id: string;
  name: string;
  code: string;
  stock: number; // sisa voucher yang masih tersedia
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

// TODO:
// Ganti data dummy ini dengan data dari API Get Vouchers.
const initialVouchers: ShopVoucher[] = [
  {
    id: "gajian25",
    name: "Diskon Gajian 25%",
    code: "GAJIAN25",
    stock: 32,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
  {
    id: "hemat20k",
    name: "Potongan Rp 20.000",
    code: "HEMAT20K",
    stock: 4,
    startDate: "2026-11-05",
    endDate: "2026-12-05",
  },
  {
    id: "akhirtahun",
    name: "Promo Akhir Tahun",
    code: "AKHIRTAHUN",
    stock: 0,
    startDate: "2026-12-20",
    endDate: "2027-01-05",
  },
];

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ManageVoucher() {
  const navigate = useNavigate();

  const [vouchers, setVouchers] = useState<ShopVoucher[]>(initialVouchers);
  const [deleteTarget, setDeleteTarget] = useState<ShopVoucher | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    // TODO:
    // API Delete Voucher akan ditambahkan di sini.
    setVouchers((prev) => prev.filter((item) => item.id !== deleteTarget.id));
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
      <h1 className="text-2xl font-bold text-primary-text">Manage Vouchers</h1>

      {vouchers.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-button p-12 text-center">
          <Ticket className="h-12 w-12 text-primary-text/30" />

          <p className="mt-3 text-sm text-primary-text/60">
            You don&apos;t have any vouchers yet.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {vouchers.map((voucher) => (
            <div
              key={voucher.id}
              className="flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-4"
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-accent">
                <Ticket className="h-8 w-8 text-primary-text/50" />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h2 className="truncate text-sm font-semibold text-primary-text">
                  {voucher.name}
                </h2>

                <p className="text-sm font-semibold tracking-wide text-primary-text">
                  {voucher.code}
                </p>

                <p className="text-xs text-primary-text/60">
                  Stock: {voucher.stock.toLocaleString("id-ID")}
                </p>

                <p className="text-xs text-primary-text/60">
                  Valid: {formatDate(voucher.startDate)} –{" "}
                  {formatDate(voucher.endDate)}
                </p>
              </div>

              <button
                type="button"
                aria-label={`Delete ${voucher.name}`}
                onClick={() => setDeleteTarget(voucher)}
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
        onClick={() => navigate(PAGE_ROUTE_PATH.PROFILE.ADD_VOUCHER)}
      >
        Add Voucher
      </Button>

      <ConfirmationModal
        open={deleteTarget !== null}
        title="Delete voucher?"
        message={
          "Voucher will be removed from your vouchers. This action can't be undone."
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default ManageVoucher;
