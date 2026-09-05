"use client";

import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import {
  getPujas,
  createPuja,
  updatePuja,
  togglePujaStatus,
  deletePuja,
  uploadPujaImage,
} from "@/services/pujaService";

import type {
  Puja,
  PujaFormData,
} from "@/types/puja";

// =====================================================
// EMPTY FORM
// =====================================================

const emptyForm: PujaFormData = {
  title: "",
  shortDescription: "",
  description: "",
  image: "",
  duration: "",
  location: "",
  price: "",
  benefits: [""],
  includes: [""],
  status: true,
  displayOrder: 0,
};

// =====================================================
// IMAGE URL
// =====================================================

const getImageUrl = (image: string | null | undefined) => {
  if (!image) return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  // Remove /api from API_URL
    const backendUrl = API_URL.replace(/\/api\/?$/, "");
  
    // Relative uploaded image
    return `${backendUrl}${image.startsWith("/") ? image : `/${image}`}`;
};

// =====================================================
// PAGE
// =====================================================

export default function PujasPage() {
  const [pujas, setPujas] = useState<Puja[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [editingPuja, setEditingPuja] =
    useState<Puja | null>(null);

  const [form, setForm] =
    useState<PujaFormData>(emptyForm);

  // =====================================================
  // LOAD PUJAS
  // =====================================================

  const loadPujas = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getPujas();

      if (!result.success) {
        throw new Error(
          result.message ||
            "Failed to load Pujas."
        );
      }

      const data = Array.isArray(result.data)
        ? result.data
        : [];

      setPujas(data);
    } catch (err: any) {
      console.error(
        "Failed to load Pujas:",
        err
      );

      setError(
        err.message ||
          "Failed to load Pujas."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPujas();
  }, []);

  // =====================================================
  // CLEAR MESSAGES
  // =====================================================

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  // =====================================================
  // OPEN CREATE
  // =====================================================

  const openCreate = () => {
    clearMessages();

    setEditingPuja(null);

    setForm({
      ...emptyForm,
      benefits: [""],
      includes: [""],
      displayOrder:
        pujas.length + 1,
    });

    setShowModal(true);
  };

  // =====================================================
  // OPEN EDIT
  // =====================================================

  const openEdit = (puja: Puja) => {
    clearMessages();

    setEditingPuja(puja);

    const benefits =
      Array.isArray(puja.benefits)
        ? puja.benefits
        : [];

    const includes =
      Array.isArray(puja.includes)
        ? puja.includes
        : [];

    setForm({
      title: puja.title || "",
      shortDescription:
        puja.shortDescription || "",
      description:
        puja.description || "",
      image: puja.image || "",
      duration: puja.duration || "",
      location: puja.location || "",
      price:
        puja.price !== null &&
        puja.price !== undefined
          ? String(puja.price)
          : "",
      benefits:
        benefits.length > 0
          ? benefits.map(String)
          : [""],
      includes:
        includes.length > 0
          ? includes.map(String)
          : [""],
      status: Boolean(puja.status),
      displayOrder:
        puja.displayOrder ?? 0,
    });

    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingPuja(null);
    setForm(emptyForm);
  };

  // =====================================================
  // FORM FIELD
  // =====================================================

  const updateField = (
    field: keyof PujaFormData,
    value: string | boolean | number
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // =====================================================
  // BENEFITS
  // =====================================================

  const updateBenefit = (
    index: number,
    value: string
  ) => {
    setForm((prev) => {
      const benefits = [...prev.benefits];

      benefits[index] = value;

      return {
        ...prev,
        benefits,
      };
    });
  };

  const addBenefit = () => {
    setForm((prev) => ({
      ...prev,
      benefits: [
        ...prev.benefits,
        "",
      ],
    }));
  };

  const removeBenefit = (
    index: number
  ) => {
    setForm((prev) => {
      const benefits =
        prev.benefits.filter(
          (_, i) => i !== index
        );

      return {
        ...prev,
        benefits:
          benefits.length > 0
            ? benefits
            : [""],
      };
    });
  };

  // =====================================================
  // INCLUDES
  // =====================================================

  const updateInclude = (
    index: number,
    value: string
  ) => {
    setForm((prev) => {
      const includes = [...prev.includes];

      includes[index] = value;

      return {
        ...prev,
        includes,
      };
    });
  };

  const addInclude = () => {
    setForm((prev) => ({
      ...prev,
      includes: [
        ...prev.includes,
        "",
      ],
    }));
  };

  const removeInclude = (
    index: number
  ) => {
    setForm((prev) => {
      const includes =
        prev.includes.filter(
          (_, i) => i !== index
        );

      return {
        ...prev,
        includes:
          includes.length > 0
            ? includes
            : [""],
      };
    });
  };

  // =====================================================
  // IMAGE UPLOAD
  // =====================================================

  const handleImageUpload = async (
    file: File
  ) => {
    try {
      setSaving(true);
      clearMessages();

      const result =
        await uploadPujaImage(file);

      if (!result.success) {
        throw new Error(
          result.message ||
            "Image upload failed."
        );
      }

      const imagePath =
        result.data?.path;

      if (!imagePath) {
        throw new Error(
          "Image uploaded but path was not returned."
        );
      }

      updateField(
        "image",
        imagePath
      );

      setSuccess(
        "Image uploaded successfully."
      );
    } catch (err: any) {
      console.error(
        "Puja image upload error:",
        err
      );

      setError(
        err.message ||
          "Image upload failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // SAVE PUJA
  // =====================================================

  const handleSave = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    clearMessages();

    if (!form.title.trim()) {
      alert("Puja title is required.");
      return;
    }

    if (
      form.price === "" ||
      Number(form.price) < 0
    ) {
      alert(
        "Please enter a valid Puja price."
      );
      return;
    }

    try {
      setSaving(true);

      if (editingPuja) {
        const result =
          await updatePuja(
            editingPuja.id,
            form
          );

        if (!result.success) {
          throw new Error(
            result.message ||
              "Failed to update Puja."
          );
        }

        setSuccess(
          "Puja updated successfully."
        );
      } else {
        const result =
          await createPuja(form);

        if (!result.success) {
          throw new Error(
            result.message ||
              "Failed to create Puja."
          );
        }

        setSuccess(
          "Puja created successfully."
        );
      }

      setShowModal(false);
      setEditingPuja(null);
      setForm(emptyForm);

      await loadPujas();
    } catch (err: any) {
      console.error(
        "Save Puja error:",
        err
      );

      setError(
        err.message ||
          "Failed to save Puja."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // TOGGLE STATUS
  // =====================================================

  const handleToggleStatus = async (
    puja: Puja
  ) => {
    try {
      clearMessages();

      const result =
        await togglePujaStatus(
          puja.id
        );

      if (!result.success) {
        throw new Error(
          result.message ||
            "Failed to update status."
        );
      }

      await loadPujas();

      setSuccess(
        "Puja status updated successfully."
      );
    } catch (err: any) {
      console.error(
        "Toggle Puja status error:",
        err
      );

      setError(
        err.message ||
          "Failed to update status."
      );
    }
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (
    puja: Puja
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${puja.title}"?`
      );

    if (!confirmed) return;

    try {
      setSaving(true);
      clearMessages();

      const result =
        await deletePuja(
          puja.id
        );

      if (!result.success) {
        throw new Error(
          result.message ||
            "Failed to delete Puja."
        );
      }

      await loadPujas();

      setSuccess(
        "Puja deleted successfully."
      );
    } catch (err: any) {
      console.error(
        "Delete Puja error:",
        err
      );

      setError(
        err.message ||
          "Failed to delete Puja."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div style={styles.center}>
        Loading Pujas...
      </div>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div style={styles.container}>
      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>
            Pujas
          </h1>

          <p style={styles.subheading}>
            Manage pujas available for
            booking in the mobile app.
          </p>
        </div>

        <button
          style={styles.primaryButton}
          onClick={openCreate}
        >
          + Add Puja
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div style={styles.success}>
          {success}
        </div>
      )}

      {/* MAIN CARD */}

      <div style={styles.card}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.cardTitle}>
              All Pujas
            </h2>

            <p style={styles.muted}>
              Manage puja information,
              pricing and availability.
            </p>
          </div>

          <div style={styles.countBadge}>
            {pujas.length} Pujas
          </div>
        </div>

        {/* EMPTY */}

        {pujas.length === 0 ? (
          <div style={styles.empty}>
            <div
              style={styles.emptyTitle}
            >
              No Pujas found
            </div>

            <div
              style={styles.emptyText}
            >
              Add your first Puja to make
              it available in the app.
            </div>

            <button
              style={styles.primaryButton}
              onClick={openCreate}
            >
              + Add Puja
            </button>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>
                    IMAGE
                  </th>

                  <th style={styles.th}>
                    PUJA
                  </th>

                  <th style={styles.th}>
                    LOCATION
                  </th>

                  <th style={styles.th}>
                    DURATION
                  </th>

                  <th style={styles.th}>
                    PRICE
                  </th>

                  <th style={styles.th}>
                    ORDER
                  </th>

                  <th style={styles.th}>
                    STATUS
                  </th>

                  <th
                    style={{
                      ...styles.th,
                      textAlign:
                        "right",
                    }}
                  >
                    ACTIONS
                  </th>
                </tr>
              </thead>

              <tbody>
                {pujas.map((puja) => (
                  <tr key={puja.id}>
                    {/* IMAGE */}

                    <td style={styles.td}>
                      {puja.image ? (
                        <img
                          src={getImageUrl(
                            puja.image
                          )}
                          alt={puja.title}
                          style={
                            styles.image
                          }
                          onError={(e) => {
                            e.currentTarget.style.display =
                              "none";
                          }}
                        />
                      ) : (
                        <div
                          style={
                            styles.imagePlaceholder
                          }
                        >
                          No Image
                        </div>
                      )}
                    </td>

                    {/* PUJA */}

                    <td style={styles.td}>
                      <div
                        style={
                          styles.titleCell
                        }
                      >
                        {puja.title}
                      </div>

                      {puja.shortDescription && (
                        <div
                          style={
                            styles.descriptionCell
                          }
                        >
                          {
                            puja.shortDescription
                          }
                        </div>
                      )}
                    </td>

                    {/* LOCATION */}

                    <td style={styles.td}>
                      {puja.location ||
                        "—"}
                    </td>

                    {/* DURATION */}

                    <td style={styles.td}>
                      {puja.duration ||
                        "—"}
                    </td>

                    {/* PRICE */}

                    <td
                      style={{
                        ...styles.td,
                        fontWeight: 600,
                      }}
                    >
                      ₹
                      {Number(
                        puja.price || 0
                      ).toLocaleString(
                        "en-IN"
                      )}
                    </td>

                    {/* ORDER */}

                    <td style={styles.td}>
                      {puja.displayOrder}
                    </td>

                    {/* STATUS */}

                    <td style={styles.td}>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleStatus(
                            puja
                          )
                        }
                        style={{
                          ...styles.statusButton,
                          ...(puja.status
                            ? styles.activeStatus
                            : styles.inactiveStatus),
                        }}
                      >
                        {puja.status
                          ? "Active"
                          : "Inactive"}
                      </button>
                    </td>

                    {/* ACTIONS */}

                    <td
                      style={{
                        ...styles.td,
                        textAlign:
                          "right",
                      }}
                    >
                      <div
                        style={
                          styles.actions
                        }
                      >
                        <button
                          style={
                            styles.editButton
                          }
                          onClick={() =>
                            openEdit(
                              puja
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          style={
                            styles.deleteButton
                          }
                          onClick={() =>
                            handleDelete(
                              puja
                            )
                          }
                          disabled={saving}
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

      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            {/* MODAL HEADER */}

            <div
              style={
                styles.modalHeader
              }
            >
              <div>
                <h2
                  style={
                    styles.modalTitle
                  }
                >
                  {editingPuja
                    ? "Edit Puja"
                    : "Add Puja"}
                </h2>

                <p
                  style={
                    styles.modalSubtitle
                  }
                >
                  {editingPuja
                    ? "Update Puja information"
                    : "Add a new Puja"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                style={
                  styles.closeButton
                }
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSave}
            >
              {/* BASIC INFORMATION */}

              <div style={styles.section}>
                <h3
                  style={
                    styles.sectionTitle
                  }
                >
                  Basic Information
                </h3>

                {/* TITLE */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Puja Title *
                  </label>

                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      updateField(
                        "title",
                        e.target.value
                      )
                    }
                    placeholder="e.g. Maha Mrityunjaya Jaap"
                    style={
                      styles.input
                    }
                    required
                  />
                </div>

                {/* SHORT DESCRIPTION */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Short Description
                  </label>

                  <input
                    type="text"
                    value={
                      form.shortDescription
                    }
                    onChange={(e) =>
                      updateField(
                        "shortDescription",
                        e.target.value
                      )
                    }
                    placeholder="Short description shown in listings"
                    style={
                      styles.input
                    }
                  />
                </div>

                {/* DESCRIPTION */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Description
                  </label>

                  <textarea
                    value={
                      form.description
                    }
                    onChange={(e) =>
                      updateField(
                        "description",
                        e.target.value
                      )
                    }
                    placeholder="Detailed description of the Puja"
                    style={
                      styles.textarea
                    }
                    rows={5}
                  />
                </div>

                {/* IMAGE */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Puja Image
                  </label>

                  <div
                    style={
                      styles.uploadRow
                    }
                  >
                    {form.image ? (
                      <img
                        src={getImageUrl(
                          form.image
                        )}
                        alt="Puja preview"
                        style={
                          styles.preview
                        }
                      />
                    ) : (
                      <div
                        style={
                          styles.previewPlaceholder
                        }
                      >
                        Preview
                      </div>
                    )}

                    <div>
                      <label
                        style={
                          styles.uploadButton
                        }
                      >
                        Upload Image

                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          style={{
                            display:
                              "none",
                          }}
                          disabled={saving}
                          onChange={(
                            e
                          ) => {
                            const file =
                              e.target
                                .files?.[0];

                            if (file) {
                              handleImageUpload(
                                file
                              );
                            }

                            e.currentTarget.value =
                              "";
                          }}
                        />
                      </label>

                      <div
                        style={
                          styles.helpText
                        }
                      >
                        JPG, PNG, WEBP
                      </div>
                    </div>
                  </div>
                </div>

                {/* DURATION */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Duration
                  </label>

                  <input
                    type="text"
                    value={
                      form.duration
                    }
                    onChange={(e) =>
                      updateField(
                        "duration",
                        e.target.value
                      )
                    }
                    placeholder="e.g. 1 Day"
                    style={
                      styles.input
                    }
                  />
                </div>

                {/* LOCATION */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Location
                  </label>

                  <input
                    type="text"
                    value={
                      form.location
                    }
                    onChange={(e) =>
                      updateField(
                        "location",
                        e.target.value
                      )
                    }
                    placeholder="e.g. Ujjain, Madhya Pradesh"
                    style={
                      styles.input
                    }
                  />
                </div>

                {/* PRICE */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Price *
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      updateField(
                        "price",
                        e.target.value
                      )
                    }
                    placeholder="e.g. 1100"
                    style={
                      styles.input
                    }
                    required
                  />
                </div>
              </div>

              {/* BENEFITS */}

              <div style={styles.section}>
                <div
                  style={
                    styles.dynamicHeader
                  }
                >
                  <div>
                    <h3
                      style={
                        styles.sectionTitle
                      }
                    >
                      Benefits
                    </h3>

                    <p
                      style={
                        styles.muted
                      }
                    >
                      Add benefits displayed
                      on the Puja details
                      screen.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={
                      addBenefit
                    }
                    style={
                      styles.secondaryButton
                    }
                  >
                    + Add Benefit
                  </button>
                </div>

                {form.benefits.map(
                  (
                    benefit,
                    index
                  ) => (
                    <div
                      key={index}
                      style={
                        styles.dynamicRow
                      }
                    >
                      <input
                        type="text"
                        value={benefit}
                        onChange={(e) =>
                          updateBenefit(
                            index,
                            e.target
                              .value
                          )
                        }
                        placeholder={`Benefit ${
                          index + 1
                        }`}
                        style={
                          styles.input
                        }
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeBenefit(
                            index
                          )
                        }
                        style={
                          styles.removeButton
                        }
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
              </div>

              {/* INCLUDES */}

              <div style={styles.section}>
                <div
                  style={
                    styles.dynamicHeader
                  }
                >
                  <div>
                    <h3
                      style={
                        styles.sectionTitle
                      }
                    >
                      Includes
                    </h3>

                    <p
                      style={
                        styles.muted
                      }
                    >
                      Add everything included
                      with this Puja.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={
                      addInclude
                    }
                    style={
                      styles.secondaryButton
                    }
                  >
                    + Add Include
                  </button>
                </div>

                {form.includes.map(
                  (
                    include,
                    index
                  ) => (
                    <div
                      key={index}
                      style={
                        styles.dynamicRow
                      }
                    >
                      <input
                        type="text"
                        value={include}
                        onChange={(e) =>
                          updateInclude(
                            index,
                            e.target
                              .value
                          )
                        }
                        placeholder={`Include ${
                          index + 1
                        }`}
                        style={
                          styles.input
                        }
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeInclude(
                            index
                          )
                        }
                        style={
                          styles.removeButton
                        }
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
              </div>

              {/* SETTINGS */}

              <div style={styles.section}>
                <h3
                  style={
                    styles.sectionTitle
                  }
                >
                  Settings
                </h3>

                {/* DISPLAY ORDER */}

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    style={
                      styles.label
                    }
                  >
                    Display Order
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={
                      form.displayOrder
                    }
                    onChange={(e) =>
                      updateField(
                        "displayOrder",
                        Number(
                          e.target.value
                        )
                      )
                    }
                    style={
                      styles.input
                    }
                  />

                  <div
                    style={
                      styles.helpText
                    }
                  >
                    Lower numbers appear
                    first.
                  </div>
                </div>

                {/* STATUS */}

                <div
                  style={
                    styles.statusRow
                  }
                >
                  <div>
                    <div
                      style={
                        styles.label
                      }
                    >
                      Status
                    </div>

                    <div
                      style={
                        styles.helpText
                      }
                    >
                      Active Pujas are
                      available in the
                      mobile app.
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "status",
                        !form.status
                      )
                    }
                    style={{
                      ...styles.statusButton,
                      ...(form.status
                        ? styles.activeStatus
                        : styles.inactiveStatus),
                    }}
                  >
                    {form.status
                      ? "Active"
                      : "Inactive"}
                  </button>
                </div>
              </div>

              {/* FOOTER */}

              <div
                style={
                  styles.modalFooter
                }
              >
                <button
                  type="button"
                  onClick={
                    closeModal
                  }
                  style={
                    styles.cancelButton
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={
                    styles.primaryButton
                  }
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingPuja
                    ? "Update Puja"
                    : "Create Puja"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles: {
  [key: string]: React.CSSProperties;
} = {
  container: {
    padding: "32px",
    minHeight: "100vh",
    background: "#f8f9fb",
  },

  center: {
    minHeight: "60vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    color: "#666",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "20px",
    marginBottom: "24px",
  },

  heading: {
    margin: 0,
    fontSize: "30px",
    fontWeight: 700,
    color: "#111827",
  },

  subheading: {
    marginTop: "8px",
    marginBottom: 0,
    color: "#6b7280",
    fontSize: "15px",
  },

  card: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "22px",
    boxShadow:
      "0 1px 3px rgba(0,0,0,0.04)",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  cardTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 700,
    color: "#111827",
  },

  muted: {
    margin: "5px 0 0",
    color: "#6b7280",
    fontSize: "14px",
  },

  countBadge: {
    padding: "7px 12px",
    borderRadius: "20px",
    background: "#f3f4f6",
    color: "#374151",
    fontSize: "13px",
    fontWeight: 600,
  },

  primaryButton: {
    border: "none",
    background: "#4f46e5",
    color: "#ffffff",
    padding: "11px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 600,
  },

  secondaryButton: {
    border: "1px solid #4f46e5",
    background: "#ffffff",
    color: "#4f46e5",
    padding: "9px 13px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 600,
  },

  error: {
    marginBottom: "18px",
    padding: "13px 16px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#b91c1c",
    border: "1px solid #fecaca",
  },

  success: {
    marginBottom: "18px",
    padding: "13px 16px",
    borderRadius: "8px",
    background: "#dcfce7",
    color: "#166534",
    border: "1px solid #bbf7d0",
  },

  empty: {
    minHeight: "260px",
    border: "1px dashed #d1d5db",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    textAlign: "center",
  },

  emptyTitle: {
    fontSize: "17px",
    fontWeight: 600,
    color: "#374151",
  },

  emptyText: {
    color: "#6b7280",
    fontSize: "14px",
    marginBottom: "8px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
    border: "1px solid #e5e7eb",
    borderRadius: "9px",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1000px",
  },

  th: {
    padding: "13px 14px",
    textAlign: "left",
    background: "#f9fafb",
    borderBottom:
      "1px solid #e5e7eb",
    color: "#6b7280",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.03em",
  },

  td: {
    padding: "14px",
    borderBottom:
      "1px solid #f0f0f0",
    verticalAlign: "middle",
    color: "#374151",
    fontSize: "14px",
  },

  image: {
    width: "68px",
    height: "52px",
    objectFit: "cover",
    borderRadius: "7px",
    border: "1px solid #e5e7eb",
  },

  imagePlaceholder: {
    width: "68px",
    height: "52px",
    borderRadius: "7px",
    border: "1px dashed #d1d5db",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#9ca3af",
    fontSize: "11px",
  },

  titleCell: {
    fontWeight: 600,
    color: "#111827",
    marginBottom: "4px",
  },

  descriptionCell: {
    maxWidth: "300px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: "#6b7280",
    fontSize: "13px",
  },

  statusButton: {
    border: "none",
    padding: "6px 10px",
    borderRadius: "20px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 600,
  },

  activeStatus: {
    background: "#dcfce7",
    color: "#166534",
  },

  inactiveStatus: {
    background: "#f3f4f6",
    color: "#6b7280",
  },

  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
  },

  editButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#374151",
    padding: "7px 11px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
  },

  deleteButton: {
    border: "1px solid #fecaca",
    background: "#fff",
    color: "#dc2626",
    padding: "7px 11px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background:
      "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },

  modal: {
    width: "100%",
    maxWidth: "760px",
    maxHeight: "92vh",
    overflowY: "auto",
    background: "#ffffff",
    borderRadius: "12px",
    boxShadow:
      "0 20px 60px rgba(0,0,0,0.2)",
  },

  modalHeader: {
    position: "sticky",
    top: 0,
    zIndex: 2,
    background: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "22px 24px",
    borderBottom:
      "1px solid #e5e7eb",
  },

  modalTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 700,
    color: "#111827",
  },

  modalSubtitle: {
    margin: "5px 0 0",
    color: "#6b7280",
    fontSize: "13px",
  },

  closeButton: {
    width: "34px",
    height: "34px",
    border: "none",
    background: "#f3f4f6",
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: "22px",
    lineHeight: "1",
    color: "#4b5563",
  },

  section: {
    padding: "22px 24px",
    borderBottom:
      "1px solid #f0f0f0",
  },

  sectionTitle: {
    margin: "0 0 17px",
    fontSize: "16px",
    fontWeight: 700,
    color: "#111827",
  },

  formGroup: {
    marginBottom: "17px",
  },

  label: {
    display: "block",
    marginBottom: "7px",
    color: "#374151",
    fontSize: "13px",
    fontWeight: 600,
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border:
      "1px solid #d1d5db",
    borderRadius: "7px",
    fontSize: "14px",
    outline: "none",
    color: "#111827",
    background: "#ffffff",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border:
      "1px solid #d1d5db",
    borderRadius: "7px",
    fontSize: "14px",
    outline: "none",
    resize: "vertical",
    color: "#111827",
    fontFamily:
      "inherit",
  },

  uploadRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },

  preview: {
    width: "120px",
    height: "85px",
    objectFit: "cover",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
  },

  previewPlaceholder: {
    width: "120px",
    height: "85px",
    border:
      "1px dashed #d1d5db",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#9ca3af",
    fontSize: "13px",
  },

  uploadButton: {
    display: "inline-block",
    padding: "9px 14px",
    background: "#f3f4f6",
    border:
      "1px solid #d1d5db",
    borderRadius: "7px",
    cursor: "pointer",
    color: "#374151",
    fontSize: "13px",
    fontWeight: 600,
  },

  helpText: {
    marginTop: "5px",
    color: "#9ca3af",
    fontSize: "12px",
  },

  dynamicHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    marginBottom: "15px",
  },

  dynamicRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "10px",
  },

  removeButton: {
    flexShrink: 0,
    width: "38px",
    height: "38px",
    border:
      "1px solid #fecaca",
    background: "#fff",
    color: "#dc2626",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "20px",
  },

  statusRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px",
    border:
      "1px solid #e5e7eb",
    borderRadius: "8px",
  },

  modalFooter: {
    position: "sticky",
    bottom: 0,
    background: "#ffffff",
    padding: "17px 24px",
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    borderTop:
      "1px solid #e5e7eb",
  },

  cancelButton: {
    border:
      "1px solid #d1d5db",
    background: "#ffffff",
    color: "#374151",
    padding: "11px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 600,
  },
};