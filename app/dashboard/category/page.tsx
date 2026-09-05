"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

import CategoryTable from "@/components/category/CategoryTable";
import CategoryModal from "@/components/category/CategoryModal";
import DeleteModal from "@/components/category/DeleteModal";

import { Category } from "@/types/category";
import { CategoryFormData } from "@/schemas/categorySchema";

import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "@/services/categoryService";

export default function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState<Category | null>(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const data = await getCategories();

      if (data.success) {
        setCategories(data.data);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add Category
  const handleAdd = () => {
    setSelectedCategory(null);
    setModalOpen(true);
  };

  // Edit Category
  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setModalOpen(true);
  };

  // Delete Category
  const handleDelete = (category: Category) => {
    setSelectedCategory(category);
    setDeleteOpen(true);
  };

  // Save (Add / Edit)
  const handleSave = async (data: CategoryFormData) => {
    try {
      setSaving(true);

      let response;

      if (selectedCategory) {
        response = await updateCategory(selectedCategory.id, data);
      } else {
        response = await addCategory({
          name: data.name,
        });
      }

      if (response.success) {
        toast.success(response.message);

        setModalOpen(false);

        await fetchCategories();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Confirm Delete
  const confirmDelete = async () => {
    if (!selectedCategory) return;

    try {
      setDeleting(true);

      const response = await deleteCategory(selectedCategory.id);

      if (response.success) {
        toast.success(response.message);

        setDeleteOpen(false);

        await fetchCategories();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />

      <div className="bg-white rounded-xl shadow-sm p-6">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h1 className="text-2xl font-bold text-gray-800">
              Category Management
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage all categories used in the application.
            </p>

          </div>

          <button
            onClick={handleAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
          >
            <Plus size={18} />

            Add Category

          </button>

        </div>

        <CategoryTable
          categories={categories}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

      </div>

      <CategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        category={selectedCategory}
        loading={saving}
      />

      <DeleteModal
        open={deleteOpen}
        loading={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
      />
    </>
  );
}