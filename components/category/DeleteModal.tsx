"use client";

import { Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";

type Props = {
  open: boolean;
  loading?: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function DeleteModal({
  open,
  loading = false,
  title = "Delete Category",
  message = "Are you sure you want to delete this category? This action cannot be undone.",
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">

        <div className="flex flex-col items-center px-6 pt-6">

          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">

            <Trash2 className="h-8 w-8 text-red-600" />

          </div>

          <h2 className="mt-4 text-xl font-semibold text-gray-800">
            {title}
          </h2>

          <p className="mt-2 text-center text-sm text-gray-500">
            {message}
          </p>

        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-5 mt-6">

          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>

        </div>

      </div>

    </div>
  );
}