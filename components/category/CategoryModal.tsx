"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import Button from "@/components/ui/Button";
import { categorySchema, CategoryFormData } from "@/schemas/categorySchema";

type Category = {
  id: number;
  name: string;
  status: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  category?: Category | null;
  loading?: boolean;
};

export default function CategoryModal({
  open,
  onClose,
  onSubmit,
  category,
  loading = false,
}: Props) {

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      status: true,
    },
  });

  useEffect(() => {

    if (category) {

      reset({
        name: category.name,
        status: category.status,
      });

    } else {

      reset({
        name: "",
        status: true,
      });

    }

  }, [category, reset]);

  if (!open) return null;

  const submitHandler = async (data: CategoryFormData) => {

    try {

      await onSubmit(data);

      reset();

      onClose();

    } catch (error: any) {

      toast.error(error?.message || "Something went wrong");

    }

  };

  return (

    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">

        <div className="flex items-center justify-between border-b px-6 py-4">

          <h2 className="text-xl font-semibold">

            {category ? "Edit Category" : "Add Category"}

          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 transition"
          >
            <X size={22} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit(submitHandler)}
          className="p-6"
        >

          <div className="mb-5">

            <label className="block text-sm font-medium mb-2">

              Category Name

            </label>

            <input
              {...register("name")}
              placeholder="Enter category name"
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {errors.name && (

              <p className="text-red-500 text-sm mt-1">

                {errors.name.message}

              </p>

            )}

          </div>

          <div className="mb-6">

            <label className="flex items-center gap-3">

              <input
                type="checkbox"
                {...register("status")}
              />

              <span className="text-sm">

                Active

              </span>

            </label>

          </div>

          <div className="flex justify-end gap-3">

            <Button
              variant="secondary"
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : category
                ? "Update"
                : "Save"}
            </Button>

          </div>

        </form>

      </div>

    </div>

  );

}