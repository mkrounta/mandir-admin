"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";

import {
  getAdminHome,
  updateHomeSettings,
  createHomeSection,
  updateHomeSection,
  toggleHomeSectionStatus,
  deleteHomeSection,
  createHomeItem,
  updateHomeItem,
  toggleHomeItemStatus,
  deleteHomeItem,
  uploadHomeImage,
} from "../../../services/homeService";

import {
  getHomeCategories,
  getHomeTemples,
  getHomeContent,
} from "../../../services/homeOptionsService";

import {
  HomeSettings,
  HomeSection,
  HomeItem,
  HomeSectionForm,
  HomeItemForm,
} from "../../../types/home";


const emptySectionForm: HomeSectionForm = {
  title: "",
  subtitle: "",
  status: true,
  displayOrder: 0,
};

const emptyItemForm: HomeItemForm = {
  title: "",
  subtitle: "",
  description: "",
  image: "",
  icon: "",
  linkType: "",
  linkId: "",
  status: true,
  displayOrder: 0,
};


export default function HomePage() {
  const [home, setHome] = useState<HomeSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [greeting, setGreeting] = useState("");

  const [showSectionForm, setShowSectionForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);

  const [editingSection, setEditingSection] =
    useState<HomeSection | null>(null);

  const [editingItem, setEditingItem] =
    useState<HomeItem | null>(null);

  const [selectedSection, setSelectedSection] =
    useState<HomeSection | null>(null);

  const [sectionForm, setSectionForm] =
    useState<HomeSectionForm>(emptySectionForm);

  const [itemForm, setItemForm] =
    useState<HomeItemForm>(emptyItemForm);

  const [error, setError] = useState("");

  // =====================================================
  // HOME LINK OPTIONS
  // =====================================================

  const [homeCategories, setHomeCategories] = useState<any[]>([]);
  const [homeTemples, setHomeTemples] = useState<any[]>([]);
  const [homeContents, setHomeContents] = useState<any[]>([]);

  const [loadingLinkOptions, setLoadingLinkOptions] = useState(false);


  // =====================================================
  // LOAD HOME
  // =====================================================

  const loadHome = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminHome();

      setHome(response.data);
      setGreeting(response.data.greeting || "");
    } catch (err: any) {
      setError(err.message || "Failed to load Home data.");
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // LOAD LINK OPTIONS
  // =====================================================
const loadHomeLinkOptions = async () => {
  try {
    setLoadingLinkOptions(true);

    const results = await Promise.allSettled([
      getHomeCategories(),
      getHomeTemples(),
      getHomeContent(),
    ]);

    console.log("HOME LINK OPTIONS:", results);

    const [categories, temples, contents] = results;

    setHomeCategories(
      categories.status === "fulfilled"
        ? categories.value || []
        : []
    );

    setHomeTemples(
      temples.status === "fulfilled"
        ? temples.value || []
        : []
    );

    setHomeContents(
      contents.status === "fulfilled"
        ? contents.value || []
        : []
    );

  } catch (err) {
    console.error(
      "HOME LINK OPTIONS ERROR:",
      err
    );

    // Link options fail hone par Home page fail nahi hoga.
    setHomeCategories([]);
    setHomeTemples([]);
    setHomeContents([]);

  } finally {
    setLoadingLinkOptions(false);
  }
};

  useEffect(() => {
    loadHome();
    loadHomeLinkOptions();
  }, []);


  // =====================================================
  // SAVE GREETING
  // =====================================================

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setError("");

      await updateHomeSettings({
        greeting,
      });

      await loadHome();

      alert("Home settings updated successfully.");
    } catch (err: any) {
      setError(err.message || "Failed to update Home settings.");
    } finally {
      setSaving(false);
    }
  };


  // =====================================================
  // SECTION FORM
  // =====================================================

  const openCreateSection = () => {
    setEditingSection(null);

    setSectionForm({
      ...emptySectionForm,
      displayOrder: (home?.sections.length || 0) + 1,
    });

    setShowSectionForm(true);
  };


  const openEditSection = (section: HomeSection) => {
    setEditingSection(section);

    setSectionForm({
      title: section.title,
      subtitle: section.subtitle || "",
      status: section.status,
      displayOrder: section.displayOrder,
    });

    setShowSectionForm(true);
  };


  const handleSaveSection = async () => {
    if (!sectionForm.title.trim()) {
      alert("Section title is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingSection) {
        await updateHomeSection(
          editingSection.id,
          sectionForm
        );
      } else {
        await createHomeSection(sectionForm);
      }

      setShowSectionForm(false);
      setEditingSection(null);

      await loadHome();
    } catch (err: any) {
      setError(err.message || "Failed to save section.");
    } finally {
      setSaving(false);
    }
  };


  const handleToggleSection = async (
    section: HomeSection
  ) => {
    try {
      await toggleHomeSectionStatus(section.id);
      await loadHome();
    } catch (err: any) {
      setError(err.message || "Failed to update section status.");
    }
  };


  const handleDeleteSection = async (
    section: HomeSection
  ) => {
    const confirmed = window.confirm(
      `Delete "${section.title}" and all its items?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await deleteHomeSection(section.id);

      await loadHome();
    } catch (err: any) {
      setError(err.message || "Failed to delete section.");
    } finally {
      setSaving(false);
    }
  };


  // =====================================================
  // ITEM FORM
  // =====================================================

  const openCreateItem = (section: HomeSection) => {
    setSelectedSection(section);
    setEditingItem(null);

    setItemForm({
      ...emptyItemForm,
      displayOrder: section.items.length + 1,
    });

    setShowItemForm(true);
  };


  const openEditItem = (
    section: HomeSection,
    item: HomeItem
  ) => {
    setSelectedSection(section);
    setEditingItem(item);

    setItemForm({
      title: item.title,
      subtitle: item.subtitle || "",
      description: item.description || "",
      image: item.image || "",
      icon: item.icon || "",
      linkType: item.linkType || "",
      linkId:
        item.linkId !== null
          ? String(item.linkId)
          : "",
      status: item.status,
      displayOrder: item.displayOrder,
    });

    setShowItemForm(true);
  };


  const handleSaveItem = async () => {
    if (!selectedSection) return;

    if (!itemForm.title.trim()) {
      alert("Item title is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingItem) {
        await updateHomeItem(
          editingItem.id,
          itemForm
        );
      } else {
        await createHomeItem(
          selectedSection.id,
          itemForm
        );
      }

      setShowItemForm(false);
      setEditingItem(null);
      setSelectedSection(null);

      await loadHome();
    } catch (err: any) {
      setError(err.message || "Failed to save item.");
    } finally {
      setSaving(false);
    }
  };


  const handleToggleItem = async (
    item: HomeItem
  ) => {
    try {
      await toggleHomeItemStatus(item.id);
      await loadHome();
    } catch (err: any) {
      setError(err.message || "Failed to update item status.");
    }
  };


  const handleDeleteItem = async (
    item: HomeItem
  ) => {
    const confirmed = window.confirm(
      `Delete "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await deleteHomeItem(item.id);

      await loadHome();
    } catch (err: any) {
      setError(err.message || "Failed to delete item.");
    } finally {
      setSaving(false);
    }
  };


  // =====================================================
  // LINK TYPE CHANGE
  // =====================================================

  const handleLinkTypeChange = (
    linkType: string
  ) => {
    setItemForm({
      ...itemForm,
      linkType,
      linkId: "",
    });
  };


  // =====================================================
  // GET CURRENT LINK OPTIONS
  // =====================================================

  const getCurrentLinkOptions = () => {
    switch (itemForm.linkType) {
      case "category":
        return homeCategories;

      case "temples":
        return homeTemples;

      case "content":
        return homeContents;

      default:
        return [];
    }
  };



  const handleHomeImageUpload = async (
    file: File,
    field: "image" | "icon"
  ) => {
    try {
      const result = await uploadHomeImage(file);

      if (!result.success) {
        alert(result.message || "Image upload failed");
        return;
      }

      const imagePath = result.data?.path;

      if (!imagePath) {
        alert("Image uploaded but path was not returned");
        return;
      }

      setItemForm((prev) => ({
        ...prev,
        [field]: imagePath,
      }));

    } catch (error) {
      console.error("Image upload error:", error);
      alert("Image upload failed");
    }
  };


  // =====================================================
  // GET LINK OPTION LABEL
  // =====================================================

  const getLinkOptionLabel = (item: any) => {
    if (itemForm.linkType === "content") {
      return item.title || item.name || `Content #${item.id}`;
    }

    return item.name || item.title || `Record #${item.id}`;
  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div style={styles.center}>
        Loading Home...
      </div>
    );
  }


  return (
    <div style={styles.container}>

      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>
            Home Management
          </h1>

          <p style={styles.subheading}>
            Manage all content displayed on the mobile app Home screen.
          </p>
        </div>

        <button
          style={styles.primaryButton}
          onClick={openCreateSection}
        >
          + Add Section
        </button>
      </div>


      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}


      {/* =================================================
          HOME SETTINGS
      ================================================= */}

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>
          Home Settings
        </h2>

        <div style={styles.formGroup}>
          <label style={styles.label}>
            Greeting
          </label>

          <input
            value={greeting}
            onChange={(e) =>
              setGreeting(e.target.value)
            }
            placeholder="Welcome to Mandir"
            style={styles.input}
          />
        </div>

        <button
          style={styles.primaryButton}
          onClick={handleSaveSettings}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>


      {/* =================================================
          SECTIONS
      ================================================= */}

      <div style={styles.card}>

        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.cardTitle}>
              Home Sections
            </h2>

            <p style={styles.muted}>
              Manage sections and their display order.
            </p>
          </div>

          <button
            style={styles.primaryButton}
            onClick={openCreateSection}
          >
            + Add Section
          </button>
        </div>


        {!home?.sections?.length ? (
          <div style={styles.empty}>
            No Home sections found.
          </div>
        ) : (
          <div style={styles.tableWrapper}>

            <table style={styles.table}>

              <thead>
                <tr>
                  <th style={styles.th}>Order</th>
                  <th style={styles.th}>Section</th>
                  <th style={styles.th}>Items</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>

              <tbody>

                {home.sections.map((section) => (

                  <tr key={section.id}>

                    <td style={styles.td}>
                      {section.displayOrder}
                    </td>

                    <td style={styles.td}>
                      <strong>
                        {section.title}
                      </strong>

                      {section.subtitle && (
                        <div style={styles.smallText}>
                          {section.subtitle}
                        </div>
                      )}
                    </td>

                    <td style={styles.td}>
                      {section.items.length}
                    </td>

                    <td style={styles.td}>

                      <button
                        onClick={() =>
                          handleToggleSection(section)
                        }
                        style={
                          section.status
                            ? styles.activeBadge
                            : styles.inactiveBadge
                        }
                      >
                        {section.status
                          ? "Active"
                          : "Inactive"}
                      </button>

                    </td>

                    <td style={styles.td}>

                      <div style={styles.actions}>

                        <button
                          style={styles.secondaryButton}
                          onClick={() =>
                            openEditSection(section)
                          }
                        >
                          Edit
                        </button>

                        <button
                          style={styles.secondaryButton}
                          onClick={() =>
                            openCreateItem(section)
                          }
                        >
                          + Item
                        </button>

                        <button
                          style={styles.deleteButton}
                          onClick={() =>
                            handleDeleteSection(section)
                          }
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
          SECTION ITEMS
      ================================================= */}

      {home?.sections?.map((section) => (

        <div
          key={section.id}
          style={styles.card}
        >

          <div style={styles.sectionHeader}>

            <div>
              <h2 style={styles.cardTitle}>
                {section.title}
              </h2>

              {section.subtitle && (
                <p style={styles.muted}>
                  {section.subtitle}
                </p>
              )}
            </div>

            <button
              style={styles.primaryButton}
              onClick={() =>
                openCreateItem(section)
              }
            >
              + Add Item
            </button>

          </div>


          {!section.items.length ? (

            <div style={styles.empty}>
              No items in this section.
            </div>

          ) : (

            <div style={styles.tableWrapper}>

              <table style={styles.table}>

                <thead>

                  <tr>
                    <th style={styles.th}>
                      Order
                    </th>

                    <th style={styles.th}>
                      Title
                    </th>

                    <th style={styles.th}>
                      Link
                    </th>

                    <th style={styles.th}>
                      Status
                    </th>

                    <th style={styles.th}>
                      Actions
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {section.items.map((item) => (

                    <tr key={item.id}>

                      <td style={styles.td}>
                        {item.displayOrder}
                      </td>

                      <td style={styles.td}>

                        <strong>
                          {item.title}
                        </strong>

                        {item.subtitle && (
                          <div style={styles.smallText}>
                            {item.subtitle}
                          </div>
                        )}

                      </td>

                      <td style={styles.td}>
                        {item.linkType || "-"}

                        {item.linkId !== null &&
                          ` #${item.linkId}`}
                      </td>

                      <td style={styles.td}>

                        <button
                          onClick={() =>
                            handleToggleItem(item)
                          }
                          style={
                            item.status
                              ? styles.activeBadge
                              : styles.inactiveBadge
                          }
                        >
                          {item.status
                            ? "Active"
                            : "Inactive"}
                        </button>

                      </td>

                      <td style={styles.td}>

                        <div style={styles.actions}>

                          <button
                            style={styles.secondaryButton}
                            onClick={() =>
                              openEditItem(
                                section,
                                item
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            style={styles.deleteButton}
                            onClick={() =>
                              handleDeleteItem(item)
                            }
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

      ))}


      {/* =================================================
          SECTION MODAL
      ================================================= */}

      {showSectionForm && (

        <div style={styles.overlay}>

          <div style={styles.modal}>

            <h2 style={styles.modalTitle}>
              {editingSection
                ? "Edit Section"
                : "Add Section"}
            </h2>

            <div style={styles.formGroup}>

              <label style={styles.label}>
                Title
              </label>

              <input
                value={sectionForm.title}
                onChange={(e) =>
                  setSectionForm({
                    ...sectionForm,
                    title: e.target.value,
                  })
                }
                style={styles.input}
              />

            </div>


            <div style={styles.formGroup}>

              <label style={styles.label}>
                Subtitle
              </label>

              <input
                value={sectionForm.subtitle}
                onChange={(e) =>
                  setSectionForm({
                    ...sectionForm,
                    subtitle: e.target.value,
                  })
                }
                style={styles.input}
              />

            </div>


            <div style={styles.formRow}>

              <div style={{ flex: 1 }}>

                <label style={styles.label}>
                  Display Order
                </label>

                <input
                  type="number"
                  value={sectionForm.displayOrder}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      displayOrder:
                        Number(e.target.value),
                    })
                  }
                  style={styles.input}
                />

              </div>

              <label style={styles.checkboxLabel}>

                <input
                  type="checkbox"
                  checked={sectionForm.status}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      status: e.target.checked,
                    })
                  }
                />

                Active

              </label>

            </div>


            <div style={styles.modalActions}>

              <button
                style={styles.secondaryButton}
                onClick={() =>
                  setShowSectionForm(false)
                }
              >
                Cancel
              </button>

              <button
                style={styles.primaryButton}
                onClick={handleSaveSection}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Section"}
              </button>

            </div>

          </div>

        </div>

      )}


      {/* =================================================
          ITEM MODAL
      ================================================= */}

      {showItemForm && (

        <div style={styles.overlay}>

          <div
            style={{
              ...styles.modal,
              maxWidth: "650px",
            }}
          >

            <h2 style={styles.modalTitle}>
              {editingItem
                ? "Edit Item"
                : "Add Item"}
            </h2>


            <div style={styles.formGroup}>

              <label style={styles.label}>
                Title
              </label>

              <input
                value={itemForm.title}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    title: e.target.value,
                  })
                }
                style={styles.input}
              />

            </div>


            <div style={styles.formGroup}>

              <label style={styles.label}>
                Subtitle
              </label>

              <input
                value={itemForm.subtitle}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    subtitle: e.target.value,
                  })
                }
                style={styles.input}
              />

            </div>


            <div style={styles.formGroup}>

              <label style={styles.label}>
                Description
              </label>

              <textarea
                value={itemForm.description}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    description: e.target.value,
                  })
                }
                style={{
                  ...styles.input,
                  minHeight: "90px",
                }}
              />

            </div>


            <div style={styles.formRow}>

              <div style={{ flex: 1 }}>

                <label style={styles.label}>
                  Image URL
                </label>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Image
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      if (file) {
                        handleHomeImageUpload(file, "image");
                      }
                    }}
                    className="block w-full text-sm"
                  />

                  {itemForm.image && (
                    <div className="mt-2">
                      <img
                        src={`${API_URL}${itemForm.image}`}
                        alt="Home item image"
                        className="h-24 w-24 rounded object-cover border"
                      />

                      <p className="text-xs text-gray-500 mt-1">
                        {itemForm.image}
                      </p>
                    </div>
                  )}
                </div>

              </div>

              <div style={{ flex: 1 }}>

                <label style={styles.label}>
                  Icon URL
                </label>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Icon
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      if (file) {
                        handleHomeImageUpload(file, "icon");
                      }
                    }}
                    className="block w-full text-sm"
                  />

                  {itemForm.icon && (
                    <div className="mt-2">
                      <img
                        src={`${API_URL}${itemForm.icon}`}
                        alt="Home item icon"
                        className="h-16 w-16 rounded object-contain border"
                      />

                      <p className="text-xs text-gray-500 mt-1">
                        {itemForm.icon}
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>


            {/* =================================================
                DYNAMIC LINK TYPE
            ================================================= */}

            <div style={styles.formRow}>

              <div style={{ flex: 1 }}>

                <label style={styles.label}>
                  Link Type
                </label>

                <select
                  value={itemForm.linkType}
                  onChange={(e) =>
                    handleLinkTypeChange(
                      e.target.value
                    )
                  }
                  style={styles.input}
                >
                  <option value="">
                    Select Link Type
                  </option>

                  <option value="temples">
                    Temple
                  </option>

                  <option value="category">
                    Category
                  </option>

                  <option value="content">
                    Content
                  </option>
                </select>

              </div>


              <div style={{ flex: 1 }}>

                <label style={styles.label}>
                  Linked Record
                </label>

                <select
                  value={itemForm.linkId}
                  disabled={
                    !itemForm.linkType ||
                    loadingLinkOptions
                  }
                  onChange={(e) =>
                    setItemForm({
                      ...itemForm,
                      linkId: e.target.value,
                    })
                  }
                  style={styles.input}
                >

                  <option value="">
                    {loadingLinkOptions
                      ? "Loading..."
                      : !itemForm.linkType
                        ? "Select Link Type First"
                        : getCurrentLinkOptions().length === 0
                          ? "No records found"
                          : "Select Record"}
                  </option>

                  {getCurrentLinkOptions().map(
                    (option: any) => (
                      <option
                        key={option.id}
                        value={String(option.id)}
                      >
                        {getLinkOptionLabel(option)}
                      </option>
                    )
                  )}

                </select>

              </div>

            </div>


            {/* =================================================
                DISPLAY ORDER + STATUS
            ================================================= */}

            <div style={styles.formRow}>

              <div style={{ flex: 1 }}>

                <label style={styles.label}>
                  Display Order
                </label>

                <input
                  type="number"
                  value={itemForm.displayOrder}
                  onChange={(e) =>
                    setItemForm({
                      ...itemForm,
                      displayOrder:
                        Number(e.target.value),
                    })
                  }
                  style={styles.input}
                />

              </div>

              <label style={styles.checkboxLabel}>

                <input
                  type="checkbox"
                  checked={itemForm.status}
                  onChange={(e) =>
                    setItemForm({
                      ...itemForm,
                      status: e.target.checked,
                    })
                  }
                />

                Active

              </label>

            </div>


            <div style={styles.modalActions}>

              <button
                style={styles.secondaryButton}
                onClick={() => {
                  setShowItemForm(false);
                  setEditingItem(null);
                  setSelectedSection(null);
                }}
              >
                Cancel
              </button>

              <button
                style={styles.primaryButton}
                onClick={handleSaveItem}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Item"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}


// =====================================================
// BASIC PAGE STYLES
// =====================================================

const styles: Record<string, React.CSSProperties> = {

  container: {
    padding: "30px",
    maxWidth: "1400px",
    margin: "0 auto",
  },

  center: {
    padding: "50px",
    textAlign: "center",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
    gap: "20px",
  },

  heading: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 700,
  },

  subheading: {
    marginTop: "7px",
    color: "#666",
  },

  card: {
    background: "#fff",
    border: "1px solid #e5e5e5",
    borderRadius: "10px",
    padding: "22px",
    marginBottom: "20px",
  },

  cardTitle: {
    margin: 0,
    fontSize: "19px",
    fontWeight: 600,
  },

  modalTitle: {
    marginTop: 0,
    marginBottom: "20px",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    gap: "20px",
  },

  muted: {
    color: "#777",
    margin: "5px 0 0",
    fontSize: "14px",
  },

  smallText: {
    color: "#777",
    fontSize: "13px",
    marginTop: "4px",
  },

  formGroup: {
    marginBottom: "16px",
  },

  formRow: {
    display: "flex",
    gap: "16px",
    alignItems: "center",
    marginBottom: "16px",
  },

  label: {
    display: "block",
    marginBottom: "7px",
    fontWeight: 500,
    fontSize: "14px",
  },

  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #d5d5d5",
    borderRadius: "6px",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#fff",
  },

  checkboxLabel: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    marginTop: "22px",
    whiteSpace: "nowrap",
  },

  primaryButton: {
    border: "none",
    borderRadius: "6px",
    padding: "10px 16px",
    background: "#4f46e5",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 500,
  },

  secondaryButton: {
    border: "1px solid #d5d5d5",
    borderRadius: "6px",
    padding: "8px 13px",
    background: "#fff",
    cursor: "pointer",
  },

  deleteButton: {
    border: "1px solid #ef4444",
    borderRadius: "6px",
    padding: "8px 13px",
    background: "#fff",
    color: "#dc2626",
    cursor: "pointer",
  },

  activeBadge: {
    border: "none",
    borderRadius: "20px",
    padding: "5px 10px",
    background: "#dcfce7",
    color: "#166534",
    cursor: "pointer",
  },

  inactiveBadge: {
    border: "none",
    borderRadius: "20px",
    padding: "5px 10px",
    background: "#fee2e2",
    color: "#991b1b",
    cursor: "pointer",
  },

  actions: {
    display: "flex",
    gap: "7px",
    flexWrap: "wrap",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "12px",
    borderBottom: "1px solid #e5e5e5",
    fontSize: "13px",
    color: "#666",
  },

  td: {
    padding: "13px 12px",
    borderBottom: "1px solid #eeeeee",
    fontSize: "14px",
    verticalAlign: "middle",
  },

  empty: {
    padding: "30px",
    textAlign: "center",
    color: "#777",
    border: "1px dashed #ddd",
    borderRadius: "7px",
  },

  error: {
    padding: "12px 15px",
    background: "#fee2e2",
    color: "#991b1b",
    borderRadius: "6px",
    marginBottom: "20px",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
  },

  modal: {
    width: "100%",
    maxWidth: "500px",
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#fff",
    borderRadius: "10px",
    padding: "25px",
    boxSizing: "border-box",
  },

  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "25px",
  },
};