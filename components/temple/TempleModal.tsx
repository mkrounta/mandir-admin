"use client";

import { useEffect, useState } from "react";
import {
  getTempleTimings,
  createTempleTiming,
  updateTempleTiming,
  deleteTempleTiming,
  toggleTempleTimingStatus,
  type TempleTiming,
} from "@/services/templeService";

import { uploadTempleImage } from "@/services/templeService";

export interface TempleFormData {
  name: string;
  description: string;
  history: string;
  image: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: string;
  longitude: string;
  contactNumber: string;
  rating: string;
  reviewCount: string;
  isPopular: boolean;
  categoryId: string;
  displayOrder: number;
}

interface TempleCategory {
  id: number;
  name: string;
  status?: boolean;
}

interface TempleModalProps {
  open: boolean;
  editingTemple?: any | null;
  categories: TempleCategory[];
  saving?: boolean;
  onClose: () => void;
  onSave: (data: TempleFormData) => void | Promise<void>;
}

const emptyForm: TempleFormData = {
  name: "",
  description: "",
  history: "",
  image: "",
  address: "",
  city: "",
  state: "",
  country: "India",
  latitude: "",
  longitude: "",
  contactNumber: "",
  rating: "",
  reviewCount: "0",
  isPopular: false,
  categoryId: "",
  displayOrder: 0,
};

export default function TempleModal({
  open,
  editingTemple,
  categories,
  saving = false,
  onClose,
  onSave,
}: TempleModalProps) {
  const [form, setForm] =
    useState<TempleFormData>(emptyForm);

    const [timings, setTimings] = useState<TempleTiming[]>([]);
    const [timingLoading, setTimingLoading] = useState(false);
    const [timingSaving, setTimingSaving] = useState(false);

    const [showTimingForm, setShowTimingForm] = useState(false);
    const [editingTiming, setEditingTiming] =
    useState<TempleTiming | null>(null);

    const [timingForm, setTimingForm] = useState({
    title: "",
    startTime: "",
    endTime: "",
    displayOrder: 0,
    });

  const [uploadingImage, setUploadingImage] =
    useState(false);

  const [imagePreviewError, setImagePreviewError] =
    useState(false);


    // ==========================================
    // LOAD TIMINGS
    // ==========================================

    const loadTimings = async (templeId: number) => {
    try {
        setTimingLoading(true);

        const result = await getTempleTimings(templeId);

        if (result?.success) {
        setTimings(result.data || []);
        } else {
        setTimings([]);
        }
    } catch (error) {
        console.error("Failed to load temple timings:", error);
        setTimings([]);
    } finally {
        setTimingLoading(false);
    }
    };

  // =====================================================
  // LOAD FORM DATA
  // =====================================================

  useEffect(() => {
    if (!open) return;

    setImagePreviewError(false);

    if (editingTemple) {
      setForm({
        name: editingTemple.name || "",
        description: editingTemple.description || "",
        history: editingTemple.history || "",
        image: editingTemple.image || "",

        address: editingTemple.address || "",
        city: editingTemple.city || "",
        state: editingTemple.state || "",
        country: editingTemple.country || "India",

        latitude:
          editingTemple.latitude !== null &&
          editingTemple.latitude !== undefined
            ? String(editingTemple.latitude)
            : "",

        longitude:
          editingTemple.longitude !== null &&
          editingTemple.longitude !== undefined
            ? String(editingTemple.longitude)
            : "",

        contactNumber:
          editingTemple.contactNumber || "",

        rating:
          editingTemple.rating !== null &&
          editingTemple.rating !== undefined
            ? String(editingTemple.rating)
            : "",

        reviewCount:
          editingTemple.reviewCount !== null &&
          editingTemple.reviewCount !== undefined
            ? String(editingTemple.reviewCount)
            : "0",

        isPopular:
          Boolean(editingTemple.isPopular),

        categoryId:
          editingTemple.categoryId !== null &&
          editingTemple.categoryId !== undefined
            ? String(editingTemple.categoryId)
            : "",

        displayOrder:
          editingTemple.displayOrder ?? 0,
      });

      if (editingTemple.id) {
        loadTimings(editingTemple.id);
      } else {
        setTimings([]);
      }

    } else {
      setForm({ ...emptyForm });
       setTimings([]);
    }
  }, [open, editingTemple]);

  // =====================================================
  // UPDATE FIELD
  // =====================================================

  const updateField = (
    field: keyof TempleFormData,
    value: string | boolean | number
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // =====================================================
  // IMAGE URL
  // =====================================================

  const getImageUrl = (
    image?: string | null
  ) => {
    if (!image) {
      return "";
    }

    // Already complete URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/api";

    const backendUrl = apiUrl.replace(
      /\/api\/?$/,
      ""
    );

    return `${backendUrl}${
      image.startsWith("/")
        ? image
        : `/${image}`
    }`;
  };

  // =====================================================
  // IMAGE UPLOAD
  // =====================================================

  const handleImageUpload = async (
    file: File
  ) => {
    try {
      setUploadingImage(true);
      setImagePreviewError(false);

      const result =
        await uploadTempleImage(file);

      if (!result?.success) {
        alert(
          result?.message ||
            "Image upload failed"
        );
        return;
      }

      const imagePath =
        result?.data?.path;

      if (!imagePath) {
        alert(
          "Image uploaded but image path was not returned."
        );
        return;
      }

      updateField(
        "image",
        imagePath
      );
    } catch (error) {
      console.error(
        "Temple image upload error:",
        error
      );

      if (
        error instanceof Error &&
        error.message ===
          "Session expired. Please login again."
      ) {
        return;
      }

      alert("Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };


const openCreateTiming = () => {
    setEditingTiming(null);

    setTimingForm({
        title: "",
        startTime: "",
        endTime: "",
        displayOrder: timings.length + 1,
    });

    setShowTimingForm(true);
};


const openEditTiming = (timing: TempleTiming) => {
  setEditingTiming(timing);

  setTimingForm({
    title: timing.title || "",
    startTime: timing.startTime || "",
    endTime: timing.endTime || "",
    displayOrder: timing.displayOrder ?? 0,
  });

  setShowTimingForm(true);
};


const handleSaveTiming = async () => {
  if (!editingTemple?.id) {
    alert("Please save the temple first before adding timings.");
    return;
  }

  if (!timingForm.title.trim()) {
    alert("Timing title is required.");
    return;
  }

  if (!timingForm.startTime) {
    alert("Start time is required.");
    return;
  }

  try {
    setTimingSaving(true);

    let result;

    if (editingTiming) {
      result = await updateTempleTiming(
        editingTiming.id,
        {
          title: timingForm.title.trim(),
          startTime: timingForm.startTime,
          endTime: timingForm.endTime || null,
          displayOrder: timingForm.displayOrder,
        }
      );
    } else {
      result = await createTempleTiming(
        editingTemple.id,
        {
          title: timingForm.title.trim(),
          startTime: timingForm.startTime,
          endTime: timingForm.endTime || null,
          displayOrder: timingForm.displayOrder,
        }
      );
    }

    if (!result?.success) {
      alert(result?.message || "Failed to save timing.");
      return;
    }

    setShowTimingForm(false);
    setEditingTiming(null);

    await loadTimings(editingTemple.id);

  } catch (error) {
    console.error("Save timing error:", error);
    alert("Failed to save timing.");
  } finally {
    setTimingSaving(false);
  }
};


const handleDeleteTiming = async (
  timing: TempleTiming
) => {
  const confirmed = window.confirm(
    `Delete "${timing.title}" timing?`
  );

  if (!confirmed) return;

  try {
    setTimingSaving(true);

    const result = await deleteTempleTiming(timing.id);

    if (!result?.success) {
      alert(result?.message || "Failed to delete timing.");
      return;
    }

    if (editingTemple?.id) {
      await loadTimings(editingTemple.id);
    }

  } catch (error) {
    console.error("Delete timing error:", error);
    alert("Failed to delete timing.");
  } finally {
    setTimingSaving(false);
  }
};


const handleToggleTiming = async (
  timing: TempleTiming
) => {
  try {
    setTimingSaving(true);

    const result = await toggleTempleTimingStatus(
      timing.id
    );

    if (!result?.success) {
      alert(
        result?.message ||
        "Failed to update timing status."
      );
      return;
    }

    if (editingTemple?.id) {
      await loadTimings(editingTemple.id);
    }

  } catch (error) {
    console.error(
      "Toggle timing status error:",
      error
    );

    alert("Failed to update timing status.");
  } finally {
    setTimingSaving(false);
  }
};



  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Temple name is required.");
      return;
    }

    if (uploadingImage) {
      alert(
        "Please wait until the image upload is completed."
      );
      return;
    }

    await onSave(form);
  };

  if (!open) {
    return null;
  }

  const imageUrl =
    getImageUrl(form.image);

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div style={styles.modalHeader}>
          <div>
            <h2 style={styles.title}>
              {editingTemple
                ? "Edit Temple"
                : "Add Temple"}
            </h2>

            <p style={styles.subtitle}>
              {editingTemple
                ? "Update temple information"
                : "Add a new temple"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={styles.closeButton}
            disabled={
              saving || uploadingImage
            }
          >
            ×
          </button>
        </div>

        {/* ================================================= */}
        {/* FORM */}
        {/* ================================================= */}

        <form onSubmit={handleSubmit}>

          {/* ================================================= */}
          {/* BASIC INFORMATION */}
          {/* ================================================= */}

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              Basic Information
            </h3>

            {/* NAME */}

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Temple Name *
              </label>

              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  updateField(
                    "name",
                    e.target.value
                  )
                }
                placeholder="e.g. Kedarnath Temple"
                style={styles.input}
                required
                disabled={saving}
              />
            </div>

            {/* CATEGORY */}

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Category
              </label>

              <select
                value={form.categoryId}
                onChange={(e) =>
                  updateField(
                    "categoryId",
                    e.target.value
                  )
                }
                style={styles.input}
                disabled={saving}
              >
                <option value="">
                  Select Temple Category
                </option>

                {categories
                  .filter(
                    (category) =>
                      category.status !== false
                  )
                  .map((category) => (
                    <option
                      key={category.id}
                      value={String(
                        category.id
                      )}
                    >
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* DESCRIPTION */}

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Description
              </label>

              <textarea
                value={form.description}
                onChange={(e) =>
                  updateField(
                    "description",
                    e.target.value
                  )
                }
                placeholder="Short description of the temple"
                style={styles.textarea}
                rows={4}
                disabled={saving}
              />
            </div>

            {/* HISTORY */}

            <div style={styles.formGroup}>
              <label style={styles.label}>
                History
              </label>

              <textarea
                value={form.history}
                onChange={(e) =>
                  updateField(
                    "history",
                    e.target.value
                  )
                }
                placeholder="Temple history"
                style={styles.textarea}
                rows={6}
                disabled={saving}
              />
            </div>
          </div>

          {/* ================================================= */}
          {/* TEMPLE IMAGE */}
          {/* ================================================= */}

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              Temple Image
            </h3>

            <div style={styles.formGroup}>

              <label style={styles.label}>
                Upload Temple Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    handleImageUpload(file);
                  }

                  // Allow selecting the same file again
                  e.currentTarget.value = "";
                }}
                style={styles.input}
                disabled={
                  saving ||
                  uploadingImage
                }
              />

              {/* UPLOADING */}

              {uploadingImage && (
                <div
                  style={
                    styles.uploadingBox
                  }
                >
                  <span>
                    Uploading image...
                  </span>
                </div>
              )}

              {/* IMAGE PREVIEW */}

              {!uploadingImage &&
                imageUrl &&
                !imagePreviewError && (
                  <div
                    style={
                      styles.imagePreview
                    }
                  >
                    <img
                      src={imageUrl}
                      alt="Temple preview"
                      style={
                        styles.previewImage
                      }
                      onError={() => {
                        setImagePreviewError(
                          true
                        );
                      }}
                    />

                    <div
                      style={
                        styles.uploadedText
                      }
                    >
                      Image uploaded successfully
                    </div>
                  </div>
                )}

              {/* IMAGE ERROR */}

              {!uploadingImage &&
                imageUrl &&
                imagePreviewError && (
                  <div
                    style={
                      styles.imageError
                    }
                  >
                    Image was uploaded, but
                    preview could not be loaded.
                  </div>
                )}

              {/* NO IMAGE */}

              {!uploadingImage &&
                !imageUrl && (
                  <div
                    style={
                      styles.noImageBox
                    }
                  >
                    No image selected
                  </div>
                )}

            </div>
          </div>

          {/* ================================================= */}
          {/* LOCATION */}
          {/* ================================================= */}

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              Location
            </h3>

            {/* ADDRESS */}

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Address
              </label>

              <textarea
                value={form.address}
                onChange={(e) =>
                  updateField(
                    "address",
                    e.target.value
                  )
                }
                placeholder="Full temple address"
                style={styles.textarea}
                rows={3}
                disabled={saving}
              />
            </div>

            {/* CITY + STATE */}

            <div style={styles.formRow}>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  City
                </label>

                <input
                  type="text"
                  value={form.city}
                  onChange={(e) =>
                    updateField(
                      "city",
                      e.target.value
                    )
                  }
                  placeholder="City"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  State
                </label>

                <input
                  type="text"
                  value={form.state}
                  onChange={(e) =>
                    updateField(
                      "state",
                      e.target.value
                    )
                  }
                  placeholder="State"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

            </div>

            {/* COUNTRY + CONTACT */}

            <div style={styles.formRow}>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Country
                </label>

                <input
                  type="text"
                  value={form.country}
                  onChange={(e) =>
                    updateField(
                      "country",
                      e.target.value
                    )
                  }
                  placeholder="Country"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Contact Number
                </label>

                <input
                  type="text"
                  value={
                    form.contactNumber
                  }
                  onChange={(e) =>
                    updateField(
                      "contactNumber",
                      e.target.value
                    )
                  }
                  placeholder="Contact number"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

            </div>

            {/* LATITUDE + LONGITUDE */}

            <div style={styles.formRow}>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Latitude
                </label>

                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) =>
                    updateField(
                      "latitude",
                      e.target.value
                    )
                  }
                  placeholder="30.7352"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Longitude
                </label>

                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) =>
                    updateField(
                      "longitude",
                      e.target.value
                    )
                  }
                  placeholder="79.0669"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

            </div>
          </div>



        {/* TEMPLE TIMINGS */}
        <div style={styles.section}>

            <div style={styles.timingHeader}>
                <div>
                <h3 style={styles.sectionTitle}>
                    Temple Timings
                </h3>

                <p style={styles.timingDescription}>
                    Manage aarti and darshan timings for this temple.
                </p>
                </div>

                {editingTemple?.id && (
                <button
                    type="button"
                    onClick={openCreateTiming}
                    style={styles.addTimingButton}
                    disabled={timingSaving}
                >
                    + Add Timing
                </button>
                )}
            </div>


            {!editingTemple?.id ? (
                <div style={styles.timingInfo}>
                Save the temple first, then you can add temple timings.
                </div>
            ) : timingLoading ? (
                <div style={styles.timingInfo}>
                Loading timings...
                </div>
            ) : timings.length === 0 ? (
                <div style={styles.timingInfo}>
                No timings added yet.
                </div>
            ) : (
                <div style={styles.timingList}>

                {timings.map((timing) => (
                    <div
                    key={timing.id}
                    style={styles.timingItem}
                    >

                    <div style={styles.timingMain}>

                        <div style={styles.timingTitle}>
                        {timing.title}
                        </div>

                        <div style={styles.timingValue}>
                        {timing.startTime || "--"}

                        {timing.endTime && (
                            <>
                            <span style={styles.timeSeparator}>
                                →
                            </span>

                            {timing.endTime}
                            </>
                        )}
                        </div>

                    </div>


                    <div style={styles.timingActions}>

                        <button
                        type="button"
                        onClick={() =>
                            handleToggleTiming(timing)
                        }
                        disabled={timingSaving}
                        style={{
                            ...styles.statusButton,
                            ...(timing.status
                            ? styles.activeStatus
                            : styles.inactiveStatus),
                        }}
                        >
                        {timing.status
                            ? "Active"
                            : "Inactive"}
                        </button>


                        <button
                        type="button"
                        onClick={() =>
                            openEditTiming(timing)
                        }
                        style={styles.editTimingButton}
                        disabled={timingSaving}
                        >
                        Edit
                        </button>


                        <button
                        type="button"
                        onClick={() =>
                            handleDeleteTiming(timing)
                        }
                        style={styles.deleteTimingButton}
                        disabled={timingSaving}
                        >
                        Delete
                        </button>

                    </div>

                    </div>
                ))}

                </div>
            )}


            {/* TIMING FORM */}

            {showTimingForm && (
                <div style={styles.timingForm}>

                <h4 style={styles.timingFormTitle}>
                    {editingTiming
                    ? "Edit Timing"
                    : "Add Timing"}
                </h4>


                <div style={styles.formGroup}>
                    <label style={styles.label}>
                    Timing Title *
                    </label>

                    <input
                    type="text"
                    value={timingForm.title}
                    onChange={(e) =>
                        setTimingForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                        }))
                    }
                    placeholder="Morning Aarti"
                    style={styles.input}
                    />
                </div>


                <div style={styles.formRow}>

                    <div style={styles.formGroup}>
                    <label style={styles.label}>
                        Start Time *
                    </label>

                    <input
                        type="text"
                        value={timingForm.startTime}
                        onChange={(e) =>
                        setTimingForm((prev) => ({
                            ...prev,
                            startTime: e.target.value,
                        }))
                        }
                        placeholder="4:00 AM"
                        style={styles.input}
                    />
                    </div>


                    <div style={styles.formGroup}>
                    <label style={styles.label}>
                        End Time
                    </label>

                    <input
                        type="text"
                        value={timingForm.endTime}
                        onChange={(e) =>
                        setTimingForm((prev) => ({
                            ...prev,
                            endTime: e.target.value,
                        }))
                        }
                        placeholder="8:00 PM"
                        style={styles.input}
                    />
                    </div>

                </div>


                <div style={styles.formGroup}>
                    <label style={styles.label}>
                    Display Order
                    </label>

                    <input
                    type="number"
                    min="0"
                    value={timingForm.displayOrder}
                    onChange={(e) =>
                        setTimingForm((prev) => ({
                        ...prev,
                        displayOrder:
                            Number(e.target.value),
                        }))
                    }
                    style={styles.input}
                    />
                </div>


                <div style={styles.timingFormActions}>

                    <button
                    type="button"
                    onClick={() => {
                        setShowTimingForm(false);
                        setEditingTiming(null);
                    }}
                    style={styles.cancelButton}
                    disabled={timingSaving}
                    >
                    Cancel
                    </button>

                    <button
                    type="button"
                    onClick={handleSaveTiming}
                    style={styles.saveTimingButton}
                    disabled={timingSaving}
                    >
                    {timingSaving
                        ? "Saving..."
                        : editingTiming
                        ? "Update Timing"
                        : "Save Timing"}
                    </button>

                </div>

                </div>
            )}

            </div>

          {/* ================================================= */}
          {/* RATING & DISPLAY */}
          {/* ================================================= */}

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              Rating & Display
            </h3>

            {/* RATING + REVIEW COUNT */}

            <div style={styles.formRow}>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Rating
                </label>

                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={(e) =>
                    updateField(
                      "rating",
                      e.target.value
                    )
                  }
                  placeholder="4.8"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Review Count
                </label>

                <input
                  type="number"
                  min="0"
                  value={
                    form.reviewCount
                  }
                  onChange={(e) =>
                    updateField(
                      "reviewCount",
                      e.target.value
                    )
                  }
                  placeholder="0"
                  style={styles.input}
                  disabled={saving}
                />
              </div>

            </div>

            {/* DISPLAY ORDER + POPULAR */}

            <div style={styles.formRow}>

              <div style={styles.formGroup}>
                <label style={styles.label}>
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
                  style={styles.input}
                  disabled={saving}
                />
              </div>

              <div
                style={
                  styles.checkboxWrapper
                }
              >
                <label
                  style={
                    styles.checkboxLabel
                  }
                >
                  <input
                    type="checkbox"
                    checked={
                      form.isPopular
                    }
                    onChange={(e) =>
                      updateField(
                        "isPopular",
                        e.target.checked
                      )
                    }
                    disabled={saving}
                  />

                  <span>
                    Mark as Popular Temple
                  </span>
                </label>
              </div>

            </div>
          </div>

          {/* ================================================= */}
          {/* ACTIONS */}
          {/* ================================================= */}

          <div style={styles.actions}>

            <button
              type="button"
              onClick={onClose}
              style={
                styles.cancelButton
              }
              disabled={
                saving ||
                uploadingImage
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              style={
                styles.saveButton
              }
              disabled={
                saving ||
                uploadingImage
              }
            >
              {uploadingImage
                ? "Uploading Image..."
                : saving
                  ? "Saving..."
                  : editingTemple
                    ? "Update Temple"
                    : "Save Temple"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles: Record<
  string,
  React.CSSProperties
> = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor:
      "rgba(0, 0, 0, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },

  modal: {
    width: "100%",
    maxWidth: "850px",
    maxHeight: "92vh",
    overflowY: "auto",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.2)",
    padding: "24px",
  },

  modalHeader: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
    borderBottom:
      "1px solid #eee",
    paddingBottom: "16px",
  },

  title: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 700,
  },

  subtitle: {
    margin: "5px 0 0",
    color: "#666",
    fontSize: "13px",
  },

  closeButton: {
    border: "none",
    backgroundColor:
      "transparent",
    fontSize: "28px",
    cursor: "pointer",
    lineHeight: 1,
    color: "#555",
  },

  section: {
    border:
      "1px solid #e5e5e5",
    borderRadius: "8px",
    padding: "18px",
    marginBottom: "18px",
  },

  sectionTitle: {
    margin: "0 0 16px",
    fontSize: "15px",
    fontWeight: 700,
  },

  formGroup: {
    marginBottom: "15px",
    flex: 1,
  },

  formRow: {
    display: "flex",
    gap: "16px",
  },

  label: {
    display: "block",
    marginBottom: "6px",
    fontSize: "13px",
    fontWeight: 600,
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border:
      "1px solid #ccc",
    borderRadius: "6px",
    padding: "10px 11px",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#fff",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border:
      "1px solid #ccc",
    borderRadius: "6px",
    padding: "10px 11px",
    fontSize: "14px",
    resize: "vertical",
    fontFamily: "inherit",
  },

  checkboxWrapper: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    paddingTop: "12px",
  },

  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    cursor: "pointer",
  },

  imagePreview: {
    marginTop: "12px",
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },

  previewImage: {
    width: "140px",
    height: "100px",
    objectFit: "cover",
    borderRadius: "8px",
    border:
      "1px solid #ddd",
  },

  uploadedText: {
    marginTop: "4px",
    fontSize: "12px",
    color: "#16a34a",
    fontWeight: 500,
  },

  uploadingBox: {
    marginTop: "10px",
    padding: "12px",
    backgroundColor: "#f5f5f5",
    border:
      "1px solid #ddd",
    borderRadius: "6px",
    color: "#555",
    fontSize: "13px",
  },

  noImageBox: {
    marginTop: "10px",
    width: "140px",
    height: "100px",
    border:
      "1px dashed #ccc",
    borderRadius: "8px",
    backgroundColor: "#fafafa",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#999",
    fontSize: "12px",
  },

  imageError: {
    marginTop: "10px",
    padding: "10px",
    border:
      "1px solid #fecaca",
    backgroundColor: "#fef2f2",
    color: "#dc2626",
    borderRadius: "6px",
    fontSize: "12px",
  },

  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "20px",
  },

  cancelButton: {
    border:
      "1px solid #ccc",
    backgroundColor: "#fff",
    color: "#333",
    borderRadius: "6px",
    padding: "10px 18px",
    cursor: "pointer",
  },

  saveButton: {
    border: "none",
    backgroundColor: "#4f46e5",
    color: "#fff",
    borderRadius: "6px",
    padding: "10px 20px",
    cursor: "pointer",
    fontWeight: 600,
  },

//   timings section styles
  timingHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    marginBottom: "15px",
    },

    timingDescription: {
    margin: "-10px 0 0",
    color: "#777",
    fontSize: "12px",
    },

    addTimingButton: {
    border: "none",
    backgroundColor: "#111827",
    color: "#fff",
    padding: "9px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 600,
    whiteSpace: "nowrap",
    },

    timingInfo: {
    border: "1px dashed #d1d5db",
    borderRadius: "7px",
    padding: "18px",
    textAlign: "center",
    color: "#888",
    fontSize: "13px",
    },

    timingList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    },

    timingItem: {
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "13px 14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "15px",
    },

    timingMain: {
    minWidth: 0,
    },

    timingTitle: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#222",
    marginBottom: "5px",
    },

    timingValue: {
    fontSize: "13px",
    color: "#666",
    },

    timeSeparator: {
    margin: "0 8px",
    color: "#999",
    },

    timingActions: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    flexShrink: 0,
    },

    statusButton: {
    border: "none",
    borderRadius: "5px",
    padding: "6px 9px",
    fontSize: "11px",
    fontWeight: 600,
    cursor: "pointer",
    },

    activeStatus: {
    backgroundColor: "#dcfce7",
    color: "#166534",
    },

    inactiveStatus: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
    },

    editTimingButton: {
    border: "1px solid #d1d5db",
    backgroundColor: "#fff",
    color: "#374151",
    borderRadius: "5px",
    padding: "6px 10px",
    fontSize: "11px",
    cursor: "pointer",
    },

    deleteTimingButton: {
    border: "1px solid #fecaca",
    backgroundColor: "#fff",
    color: "#dc2626",
    borderRadius: "5px",
    padding: "6px 10px",
    fontSize: "11px",
    cursor: "pointer",
    },

    timingForm: {
    marginTop: "14px",
    padding: "16px",
    borderRadius: "8px",
    backgroundColor: "#f9fafb",
    border: "1px solid #e5e7eb",
    },

    timingFormTitle: {
    margin: "0 0 15px",
    fontSize: "14px",
    fontWeight: 700,
    },

    timingFormActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "5px",
    },

    saveTimingButton: {
    border: "none",
    backgroundColor: "#111827",
    color: "#fff",
    padding: "9px 15px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 600,
    },

};