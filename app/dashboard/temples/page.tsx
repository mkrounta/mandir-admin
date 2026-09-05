"use client";

import { useEffect, useState } from "react";

import TempleTable, {
  Temple,
} from "@/components/temple/TempleTable";

import TempleModal, {
  TempleFormData,
} from "@/components/temple/TempleModal";

import {
  getTemples,
  createTemple,
  updateTemple,
  toggleTempleStatus,
  deleteTemple,
} from "@/services/templeService";

import { getTempleCategories } from "@/services/templeCategoryService";

interface TempleCategory {
  id: number;
  name: string;
  description?: string | null;
  image?: string | null;
  status?: boolean;
}

export default function TemplesPage() {
  const [temples, setTemples] = useState<Temple[]>([]);
  const [categories, setCategories] = useState<TempleCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [editingTemple, setEditingTemple] =
    useState<Temple | null>(null);

  // =====================================================
  // LOAD TEMPLES
  // =====================================================

  const loadTemples = async () => {
    try {
      setLoading(true);

      const response = await getTemples();

      if (response?.success) {
        setTemples(response.data || []);
      } else {
        alert(
          response?.message ||
            "Failed to load temples"
        );
      }
    } catch (error) {
      console.error(error);
      alert("Failed to load temples");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD CATEGORIES
  // =====================================================

  const loadCategories = async () => {
    try {
      const response = await getTempleCategories();

      if (response?.success) {
        setCategories(response.data || []);
      } else {
        console.error(
          response?.message ||
            "Failed to load categories"
        );
      }
    } catch (error) {
      console.error(
        "Failed to load temple categories:",
        error
      );
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadTemples();
    loadCategories();
  }, []);

  // =====================================================
  // ADD TEMPLE
  // =====================================================

  const handleAdd = () => {
    setEditingTemple(null);
    setModalOpen(true);
  };

  // =====================================================
  // EDIT TEMPLE
  // =====================================================

  const handleEdit = (temple: Temple) => {
    setEditingTemple(temple);
    setModalOpen(true);
  };

  // =====================================================
  // SAVE TEMPLE
  // =====================================================

  const handleSave = async (
    data: TempleFormData
  ) => {
    try {
      setSaving(true);

      let response;

      if (editingTemple) {
        response = await updateTemple(
          editingTemple.id,
          {
            ...data,
            displayOrder: String(
              data.displayOrder
            ),
          }
        );
      } else {
        response = await createTemple({
          ...data,
          displayOrder: String(
            data.displayOrder
          ),
        });
      }

      if (!response?.success) {
        alert(
          response?.message ||
            "Failed to save temple"
        );
        return;
      }

      setModalOpen(false);
      setEditingTemple(null);

      await loadTemples();

      alert(
        editingTemple
          ? "Temple updated successfully"
          : "Temple created successfully"
      );
    } catch (error) {
      console.error(error);
      alert("Failed to save temple");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // TOGGLE STATUS
  // =====================================================

  const handleToggleStatus = async (
    temple: Temple
  ) => {
    try {
      const response =
        await toggleTempleStatus(
          temple.id
        );

      if (!response?.success) {
        alert(
          response?.message ||
            "Failed to update status"
        );
        return;
      }

      await loadTemples();
    } catch (error) {
      console.error(error);
      alert("Failed to update status");
    }
  };

  // =====================================================
  // DELETE TEMPLE
  // =====================================================

  const handleDelete = async (
    temple: Temple
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${temple.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response =
        await deleteTemple(temple.id);

      if (!response?.success) {
        alert(
          response?.message ||
            "Failed to delete temple"
        );
        return;
      }

      await loadTemples();

      alert(
        "Temple deleted successfully"
      );
    } catch (error) {
      console.error(error);
      alert("Failed to delete temple");
    }
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleCloseModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingTemple(null);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="p-6">

      {/* PAGE HEADER */}
      <div className="flex items-center justify-between mb-6">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Temples
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage temples displayed in the app
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700"
        >
          + Add Temple
        </button>

      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-sm text-gray-500">
            Total Temples
          </div>

          <div className="text-2xl font-bold text-gray-900 mt-1">
            {temples.length}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-sm text-gray-500">
            Active
          </div>

          <div className="text-2xl font-bold text-green-600 mt-1">
            {
              temples.filter(
                (temple) => temple.status
              ).length
            }
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-sm text-gray-500">
            Popular
          </div>

          <div className="text-2xl font-bold text-yellow-600 mt-1">
            {
              temples.filter(
                (temple) =>
                  temple.isPopular
              ).length
            }
          </div>
        </div>

      </div>

      {/* TABLE */}
      <TempleTable
        temples={temples}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleStatus={
          handleToggleStatus
        }
      />

      {/* MODAL */}
      <TempleModal
        open={modalOpen}
        editingTemple={editingTemple}
        categories={categories}
        saving={saving}
        onClose={handleCloseModal}
        onSave={handleSave}
      />

    </div>
  );
}