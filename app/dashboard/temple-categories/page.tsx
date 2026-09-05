"use client";

import { useEffect, useState } from "react";

import {
  getTempleCategories,
  createTempleCategory,
  updateTempleCategory,
  deleteTempleCategory,
  toggleTempleCategoryStatus,
} from "@/services/templeCategoryService";

import { API_URL } from "@/lib/config";

interface TempleCategory {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  displayOrder: number;
  status: boolean;
  createdAt?: string;
}

interface CategoryForm {
  name: string;
  description: string;
  image: string;
  displayOrder: number;
}

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  image: "",
  displayOrder: 0,
};

export default function TempleCategoriesPage() {
  const [categories, setCategories] = useState<TempleCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState<CategoryForm>(emptyForm);

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // FETCH CATEGORIES
  // =====================================================

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTempleCategories();

      if (!response.success) {
        throw new Error(
          response.message || "Failed to fetch temple categories"
        );
      }

      setCategories(response.data || []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch temple categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // =====================================================
  // OPEN ADD MODAL
  // =====================================================

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // =====================================================
  // OPEN EDIT MODAL
  // =====================================================

  const openEditModal = (category: TempleCategory) => {
    setEditingId(category.id);

    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      displayOrder: category.displayOrder ?? 0,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const closeModal = () => {
    if (saving || uploadingImage) return;

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "displayOrder"
          ? Number(value)
          : value,
    }));
  };

  // =====================================================
  // IMAGE UPLOAD
  // =====================================================

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setUploadingImage(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const formData = new FormData();

      formData.append("image", file);

      const response = await fetch(
        `${API_URL}/api/upload/image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Image upload failed"
        );
      }

      /*
       * Backend response:
       *
       * {
       *   success: true,
       *   data: {
       *     filename,
       *     path,
       *     url
       *   }
       * }
       */

      const imagePath =
        data.data?.path || data.data?.url;

      if (!imagePath) {
        throw new Error(
          "Image uploaded but path was not returned"
        );
      }

      setForm((prev) => ({
        ...prev,
        image: imagePath,
      }));

      setSuccess("Image uploaded successfully");

      setTimeout(() => {
        setSuccess("");
      }, 2000);
    } catch (err: any) {
      setError(
        err.message || "Image upload failed"
      );
    } finally {
      setUploadingImage(false);

      // Allow selecting same file again
      e.target.value = "";
    }
  };

  // =====================================================
  // SAVE CATEGORY
  // =====================================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Category name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let response;

      const payload = {
        name: form.name.trim(),
        description:
          form.description.trim(),
        image: form.image || "",
        displayOrder:
          Number(form.displayOrder) || 0,
      };

      if (editingId) {
        response = await updateTempleCategory(
          editingId,
          payload
        );
      } else {
        response = await createTempleCategory(
          payload
        );
      }

      if (!response.success) {
        throw new Error(
          response.message ||
            "Failed to save category"
        );
      }

      setSuccess(
        editingId
          ? "Temple category updated successfully"
          : "Temple category created successfully"
      );

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadCategories();

      setTimeout(() => {
        setSuccess("");
      }, 2500);
    } catch (err: any) {
      setError(
        err.message || "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // DELETE CATEGORY
  // =====================================================

  const handleDelete = async (
    category: TempleCategory
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response =
        await deleteTempleCategory(category.id);

      if (!response.success) {
        throw new Error(
          response.message ||
            "Failed to delete category"
        );
      }

      setSuccess(
        "Temple category deleted successfully"
      );

      await loadCategories();

      setTimeout(() => {
        setSuccess("");
      }, 2500);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to delete category"
      );
    }
  };

  // =====================================================
  // TOGGLE STATUS
  // =====================================================

  const handleToggleStatus = async (
    category: TempleCategory
  ) => {
    try {
      setError("");
      setSuccess("");

      const response =
        await toggleTempleCategoryStatus(
          category.id
        );

      if (!response.success) {
        throw new Error(
          response.message ||
            "Failed to update status"
        );
      }

      setCategories((prev) =>
        prev.map((item) =>
          item.id === category.id
            ? {
                ...item,
                status:
                  response.data?.status ??
                  !item.status,
              }
            : item
        )
      );

      setSuccess(
        `Category ${
          !category.status
            ? "activated"
            : "deactivated"
        } successfully`
      );

      setTimeout(() => {
        setSuccess("");
      }, 2000);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to update category status"
      );
    }
  };

  // =====================================================
  // IMAGE URL
  // =====================================================

  const getImageUrl = (
    image: string | null
  ) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    /*
     * API_URL may be:
     * http://localhost:5000/api
     *
     * We need:
     * http://localhost:5000/uploads/...
     */

    const baseUrl = API_URL.replace(
      /\/api\/?$/,
      ""
    );

    return `${baseUrl}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="p-6">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="flex items-center justify-between mb-6">

        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Temple Categories
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage categories used for temples
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800 transition"
        >
          + Add Category
        </button>

      </div>

      {/* ================================================= */}
      {/* SUCCESS MESSAGE */}
      {/* ================================================= */}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* ================================================= */}
      {/* ERROR MESSAGE */}
      {/* ================================================= */}

      {error && !showModal && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================================================= */}
      {/* TABLE */}
      {/* ================================================= */}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading temple categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center">

            <div className="text-gray-400 text-4xl mb-3">
              📂
            </div>

            <h3 className="text-lg font-medium text-gray-800">
              No temple categories
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Create your first temple category.
            </p>

            <button
              onClick={openAddModal}
              className="mt-4 px-4 py-2 rounded-lg bg-black text-white text-sm"
            >
              + Add Category
            </button>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full">

              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">

                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Image
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Category
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Description
                  </th>

                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase">
                    Order
                  </th>

                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody>

                {categories.map((category) => (

                  <tr
                    key={category.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >

                    {/* IMAGE */}

                    <td className="px-5 py-4">

                      {category.image ? (
                        <img
                          src={getImageUrl(
                            category.image
                          )}
                          alt={category.name}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                          No image
                        </div>
                      )}

                    </td>

                    {/* NAME */}

                    <td className="px-5 py-4">

                      <div className="font-medium text-gray-900">
                        {category.name}
                      </div>

                    </td>

                    {/* DESCRIPTION */}

                    <td className="px-5 py-4">

                      <div className="max-w-xs text-sm text-gray-500 truncate">
                        {category.description ||
                          "—"}
                      </div>

                    </td>

                    {/* ORDER */}

                    <td className="px-5 py-4 text-center text-sm text-gray-700">
                      {category.displayOrder}
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4 text-center">

                      <button
                        onClick={() =>
                          handleToggleStatus(
                            category
                          )
                        }
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          category.status
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {category.status
                          ? "Active"
                          : "Inactive"}
                      </button>

                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">

                      <div className="flex justify-end gap-2">

                        <button
                          onClick={() =>
                            openEditModal(
                              category
                            )
                          }
                          className="px-3 py-1.5 rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(
                              category
                            )
                          }
                          className="px-3 py-1.5 rounded-md border border-red-200 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* ================================================= */}
      {/* ADD / EDIT MODAL */}
      {/* ================================================= */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg bg-white rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId
                    ? "Edit Temple Category"
                    : "Add Temple Category"}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  {editingId
                    ? "Update category details"
                    : "Create a new temple category"}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={
                  saving || uploadingImage
                }
                className="text-gray-400 hover:text-gray-700 text-xl disabled:opacity-50"
              >
                ×
              </button>

            </div>

            {/* MODAL BODY */}

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5"
            >

              {/* ERROR */}

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* NAME */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Shiva Temples"
                  disabled={saving}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-black/10 focus:border-gray-500"
                />

              </div>

              {/* DESCRIPTION */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter category description"
                  rows={3}
                  disabled={saving}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none resize-none focus:ring-2 focus:ring-black/10 focus:border-gray-500"
                />

              </div>

              {/* IMAGE */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Image
                </label>

                <div className="flex items-start gap-4">

                  {/* PREVIEW */}

                  {form.image ? (
                    <img
                      src={getImageUrl(
                        form.image
                      )}
                      alt="Preview"
                      className="w-24 h-24 rounded-lg object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400">
                      No image
                    </div>
                  )}

                  <div className="flex-1">

                    <label className="inline-flex cursor-pointer px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">

                      {uploadingImage
                        ? "Uploading..."
                        : "Upload Image"}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={
                          handleImageUpload
                        }
                        disabled={
                          uploadingImage ||
                          saving
                        }
                        className="hidden"
                      />

                    </label>

                    <p className="text-xs text-gray-400 mt-2">
                      JPG, PNG, WEBP
                    </p>

                  </div>

                </div>

              </div>

              {/* DISPLAY ORDER */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Display Order
                </label>

                <input
                  type="number"
                  name="displayOrder"
                  value={form.displayOrder}
                  onChange={handleChange}
                  min={0}
                  disabled={saving}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-black/10 focus:border-gray-500"
                />

                <p className="text-xs text-gray-400 mt-1">
                  Lower numbers appear first.
                </p>

              </div>

              {/* ACTIONS */}

              <div className="flex justify-end gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={
                    saving || uploadingImage
                  }
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    uploadingImage ||
                    !form.name.trim()
                  }
                  className="px-5 py-2.5 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Create Category"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}