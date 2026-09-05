"use client";

import { useEffect, useState } from "react";

import {
  getYogaHome,
  updateYogaHomeSettings,

  createYogaHomeBanner,
  updateYogaHomeBanner,
  toggleYogaHomeBannerStatus,
  deleteYogaHomeBanner,

  createYogaHomeSection,
  updateYogaHomeSection,
  toggleYogaHomeSectionStatus,
  deleteYogaHomeSection,

  createYogaHomeItem,
  updateYogaHomeItem,
  toggleYogaHomeItemStatus,
  deleteYogaHomeItem,

  uploadYogaHomeImage,
} from "@/services/yogaHomeService";

import type {
  YogaHome,
  YogaHomeBanner,
  YogaHomeSection,
  YogaHomeItem,
} from "@/types/yogaHome";

const emptyBanner = {
  title: "",
  subtitle: "",
  description: "",
  image: "",
  buttonText: "",
  linkType: "",
  linkId: "",
  status: true,
  displayOrder: 1,
};

const emptySection = {
  title: "",
  subtitle: "",
  sectionType: "",
  status: true,
  displayOrder: 1,
};

const emptyItem = {
  title: "",
  subtitle: "",
  description: "",
  image: "",
  icon: "",
  linkType: "",
  linkId: "",
  status: true,
  displayOrder: 1,
};

export default function YogaHomePage() {
  const [home, setHome] =
    useState<YogaHome | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");

  const [showBannerForm, setShowBannerForm] =
    useState(false);

  const [showSectionForm, setShowSectionForm] =
    useState(false);

  const [showItemForm, setShowItemForm] =
    useState(false);

  const [editingBanner, setEditingBanner] =
    useState<YogaHomeBanner | null>(null);

  const [editingSection, setEditingSection] =
    useState<YogaHomeSection | null>(null);

  const [editingItem, setEditingItem] =
    useState<YogaHomeItem | null>(null);

  const [selectedSection, setSelectedSection] =
    useState<YogaHomeSection | null>(null);

  const [bannerForm, setBannerForm] =
    useState(emptyBanner);

  const [sectionForm, setSectionForm] =
    useState(emptySection);

  const [itemForm, setItemForm] =
    useState(emptyItem);

  // =====================================================
  // LOAD
  // =====================================================

  const loadHome = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getYogaHome();

      setHome(response.data);

      setTitle(response.data?.title || "");
      setSubtitle(response.data?.subtitle || "");
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to load Yoga Home."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  // =====================================================
  // SETTINGS
  // =====================================================

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setError("");

      await updateYogaHomeSettings({
        title,
        subtitle,
      });

      await loadHome();

      alert(
        "Yoga Home settings updated successfully."
      );
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to update settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // BANNER
  // =====================================================

  const openCreateBanner = () => {
    setEditingBanner(null);

    setBannerForm({
      ...emptyBanner,
      displayOrder:
        (home?.banners?.length || 0) + 1,
    });

    setShowBannerForm(true);
  };

  const openEditBanner = (
    banner: YogaHomeBanner
  ) => {
    setEditingBanner(banner);

    setBannerForm({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      description:
        banner.description || "",
      image: banner.image || "",
      buttonText:
        banner.buttonText || "",
      linkType:
        banner.linkType || "",
      linkId:
        banner.linkId !== null &&
        banner.linkId !== undefined
          ? String(banner.linkId)
          : "",
      status: banner.status,
      displayOrder:
        banner.displayOrder,
    });

    setShowBannerForm(true);
  };

  const handleBannerImageUpload = async (
    file: File
  ) => {
    try {
      setSaving(true);

      const result =
        await uploadYogaHomeImage(file);

      const imagePath =
        result.data?.path ||
        result.data?.filename;

      if (!imagePath) {
        throw new Error(
          "Image path was not returned."
        );
      }

      setBannerForm((prev) => ({
        ...prev,
        image: imagePath,
      }));
    } catch (err: any) {
      alert(
        err.message ||
          "Image upload failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBanner = async () => {
    if (!bannerForm.title.trim()) {
      alert("Banner title is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingBanner) {
        await updateYogaHomeBanner(
          editingBanner.id,
          bannerForm
        );
      } else {
        await createYogaHomeBanner(
          bannerForm
        );
      }

      setShowBannerForm(false);
      setEditingBanner(null);

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to save banner."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBanner = async (
    banner: YogaHomeBanner
  ) => {
    try {
      await toggleYogaHomeBannerStatus(
        banner.id
      );

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to update banner status."
      );
    }
  };

  const handleDeleteBanner = async (
    banner: YogaHomeBanner
  ) => {
    if (
      !window.confirm(
        `Delete "${banner.title}"?`
      )
    ) {
      return;
    }

    try {
      setSaving(true);

      await deleteYogaHomeBanner(
        banner.id
      );

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to delete banner."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // SECTION
  // =====================================================

  const openCreateSection = () => {
    setEditingSection(null);

    setSectionForm({
      ...emptySection,
      displayOrder:
        (home?.sections?.length || 0) + 1,
    });

    setShowSectionForm(true);
  };

  const openEditSection = (
    section: YogaHomeSection
  ) => {
    setEditingSection(section);

    setSectionForm({
      title: section.title || "",
      subtitle:
        section.subtitle || "",
      sectionType:
        section.sectionType || "",
      status: section.status,
      displayOrder:
        section.displayOrder,
    });

    setShowSectionForm(true);
  };

  const handleSaveSection = async () => {
    if (!sectionForm.title.trim()) {
      alert("Section title is required.");
      return;
    }

    if (!sectionForm.sectionType.trim()) {
      alert("Section type is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingSection) {
        await updateYogaHomeSection(
          editingSection.id,
          sectionForm
        );
      } else {
        await createYogaHomeSection(
          sectionForm
        );
      }

      setShowSectionForm(false);
      setEditingSection(null);

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to save section."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSection = async (
    section: YogaHomeSection
  ) => {
    try {
      await toggleYogaHomeSectionStatus(
        section.id
      );

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to update section status."
      );
    }
  };

  const handleDeleteSection = async (
    section: YogaHomeSection
  ) => {
    if (
      !window.confirm(
        `Delete "${section.title}" and all its items?`
      )
    ) {
      return;
    }

    try {
      setSaving(true);

      await deleteYogaHomeSection(
        section.id
      );

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to delete section."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // ITEM
  // =====================================================

  const openCreateItem = (
    section: YogaHomeSection
  ) => {
    setSelectedSection(section);
    setEditingItem(null);

    setItemForm({
      ...emptyItem,
      displayOrder:
        (section.items?.length || 0) + 1,
    });

    setShowItemForm(true);
  };

  const openEditItem = (
    section: YogaHomeSection,
    item: YogaHomeItem
  ) => {
    setSelectedSection(section);
    setEditingItem(item);

    setItemForm({
      title: item.title || "",
      subtitle:
        item.subtitle || "",
      description:
        item.description || "",
      image: item.image || "",
      icon: item.icon || "",
      linkType:
        item.linkType || "",
      linkId:
        item.linkId !== null &&
        item.linkId !== undefined
          ? String(item.linkId)
          : "",
      status: item.status,
      displayOrder:
        item.displayOrder,
    });

    setShowItemForm(true);
  };

  const handleItemImageUpload = async (
    file: File
  ) => {
    try {
      setSaving(true);

      const result =
        await uploadYogaHomeImage(file);

      const imagePath =
        result.data?.path ||
        result.data?.filename;

      if (!imagePath) {
        throw new Error(
          "Image path was not returned."
        );
      }

      setItemForm((prev) => ({
        ...prev,
        image: imagePath,
      }));
    } catch (err: any) {
      alert(
        err.message ||
          "Image upload failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleItemIconUpload = async (
    file: File
  ) => {
    try {
      setSaving(true);

      const result =
        await uploadYogaHomeImage(file);

      const imagePath =
        result.data?.path ||
        result.data?.filename;

      if (!imagePath) {
        throw new Error(
          "Icon path was not returned."
        );
      }

      setItemForm((prev) => ({
        ...prev,
        icon: imagePath,
      }));
    } catch (err: any) {
      alert(
        err.message ||
          "Icon upload failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveItem = async () => {
    if (!selectedSection) {
      return;
    }

    if (!itemForm.title.trim()) {
      alert("Item title is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingItem) {
        await updateYogaHomeItem(
          editingItem.id,
          itemForm
        );
      } else {
        await createYogaHomeItem(
          selectedSection.id,
          itemForm
        );
      }

      setShowItemForm(false);
      setEditingItem(null);
      setSelectedSection(null);

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to save item."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleItem = async (
    item: YogaHomeItem
  ) => {
    try {
      await toggleYogaHomeItemStatus(
        item.id
      );

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to update item status."
      );
    }
  };

  const handleDeleteItem = async (
    item: YogaHomeItem
  ) => {
    if (
      !window.confirm(
        `Delete "${item.title}"?`
      )
    ) {
      return;
    }

    try {
      setSaving(true);

      await deleteYogaHomeItem(
        item.id
      );

      await loadHome();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to delete item."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // IMAGE URL
  // =====================================================

  const getImageUrl = (
    image?: string | null
  ) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `${process.env.NEXT_PUBLIC_API_URL || ""}${image}`;
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-gray-500">
          Loading Yoga Home...
        </p>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Yoga Home
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage everything displayed on the
            Yoga Home screen.
          </p>
        </div>

        <button
          onClick={openCreateBanner}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Banner
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* SETTINGS */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Home Settings
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Configure the Yoga Home title and
            subtitle.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Title
            </label>

            <input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Yoga & Wellness"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Subtitle
            </label>

            <input
              value={subtitle}
              onChange={(e) =>
                setSubtitle(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Find balance, strength and inner peace"
            />
          </div>

        </div>

        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="mt-4 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : "Save Settings"}
        </button>
      </div>

      {/* BANNERS */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Banners
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage Yoga Home promotional banners.
            </p>
          </div>

          <button
            onClick={openCreateBanner}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
          >
            + Add Banner
          </button>
        </div>

        {!home?.banners?.length ? (
          <div className="rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
            No banners found.
          </div>
        ) : (
          <div className="space-y-3">

            {home.banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 md:flex-row md:items-center"
              >

                {banner.image ? (
                  <img
                    src={getImageUrl(
                      banner.image
                    )}
                    alt={banner.title}
                    className="h-24 w-40 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-40 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                    No image
                  </div>
                )}

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900">
                      {banner.title}
                    </h3>

                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        banner.status
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {banner.status
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>

                  {banner.subtitle && (
                    <p className="mt-1 text-sm text-gray-500">
                      {banner.subtitle}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-gray-400">
                    Order:{" "}
                    {banner.displayOrder}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">

                  <button
                    onClick={() =>
                      openEditBanner(
                        banner
                      )
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleToggleBanner(
                        banner
                      )
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    {banner.status
                      ? "Disable"
                      : "Enable"}
                  </button>

                  <button
                    onClick={() =>
                      handleDeleteBanner(
                        banner
                      )
                    }
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}
      </div>

      {/* SECTIONS */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Home Sections
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage sections and their items.
            </p>
          </div>

          <button
            onClick={openCreateSection}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
          >
            + Add Section
          </button>
        </div>

        {!home?.sections?.length ? (
          <div className="rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
            No sections found.
          </div>
        ) : (
          <div className="space-y-5">

            {home.sections.map(
              (section) => (
                <div
                  key={section.id}
                  className="rounded-xl border border-gray-200"
                >

                  {/* SECTION HEADER */}

                  <div className="flex flex-col gap-4 border-b border-gray-200 bg-gray-50 p-4 md:flex-row md:items-center md:justify-between">

                    <div>

                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className="font-semibold text-gray-900">
                          {section.title}
                        </h3>

                        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
                          {section.sectionType}
                        </span>

                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            section.status
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {section.status
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </div>

                      {section.subtitle && (
                        <p className="mt-1 text-sm text-gray-500">
                          {section.subtitle}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-400">
                        Order:{" "}
                        {section.displayOrder}
                      </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                      <button
                        onClick={() =>
                          openCreateItem(
                            section
                          )
                        }
                        className="rounded-lg bg-black px-3 py-2 text-sm text-white"
                      >
                        + Add Item
                      </button>

                      <button
                        onClick={() =>
                          openEditSection(
                            section
                          )
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleToggleSection(
                            section
                          )
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        {section.status
                          ? "Disable"
                          : "Enable"}
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteSection(
                            section
                          )
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                  {/* ITEMS */}

                  <div className="p-4">

                    {!section.items?.length ? (
                      <div className="rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-500">
                        No items in this section.
                      </div>
                    ) : (
                      <div className="space-y-3">

                        {section.items.map(
                          (item) => (
                            <div
                              key={item.id}
                              className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3 md:flex-row md:items-center"
                            >

                              {item.image ? (
                                <img
                                  src={getImageUrl(
                                    item.image
                                  )}
                                  alt={
                                    item.title
                                  }
                                  className="h-16 w-24 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="flex h-16 w-24 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                                  No image
                                </div>
                              )}

                              <div className="min-w-0 flex-1">

                                <div className="flex flex-wrap items-center gap-2">

                                  <h4 className="font-medium text-gray-900">
                                    {item.title}
                                  </h4>

                                  <span
                                    className={`rounded-full px-2 py-1 text-xs ${
                                      item.status
                                        ? "bg-green-100 text-green-700"
                                        : "bg-gray-100 text-gray-600"
                                    }`}
                                  >
                                    {item.status
                                      ? "Active"
                                      : "Inactive"}
                                  </span>

                                </div>

                                {item.subtitle && (
                                  <p className="mt-1 text-sm text-gray-500">
                                    {
                                      item.subtitle
                                    }
                                  </p>
                                )}

                                <p className="mt-1 text-xs text-gray-400">
                                  Order:{" "}
                                  {
                                    item.displayOrder
                                  }

                                  {item.linkType && (
                                    <>
                                      {" "}
                                      • Link:{" "}
                                      {
                                        item.linkType
                                      }

                                      {item.linkId
                                        ? ` #${item.linkId}`
                                        : ""}
                                    </>
                                  )}
                                </p>

                              </div>

                              <div className="flex flex-wrap gap-2">

                                <button
                                  onClick={() =>
                                    openEditItem(
                                      section,
                                      item
                                    )
                                  }
                                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                >
                                  Edit
                                </button>

                                <button
                                  onClick={() =>
                                    handleToggleItem(
                                      item
                                    )
                                  }
                                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                >
                                  {item.status
                                    ? "Disable"
                                    : "Enable"}
                                </button>

                                <button
                                  onClick={() =>
                                    handleDeleteItem(
                                      item
                                    )
                                  }
                                  className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                                >
                                  Delete
                                </button>

                              </div>

                            </div>
                          )
                        )}

                      </div>
                    )}

                  </div>

                </div>
              )
            )}

          </div>
        )}

      </div>

      {/* =================================================
          BANNER MODAL
      ================================================= */}

      {showBannerForm && (
        <Modal
          title={
            editingBanner
              ? "Edit Banner"
              : "Add Banner"
          }
          onClose={() =>
            setShowBannerForm(false)
          }
        >

          <div className="space-y-4">

            <Input
              label="Title *"
              value={bannerForm.title}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  title: value,
                })
              }
            />

            <Input
              label="Subtitle"
              value={bannerForm.subtitle}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  subtitle: value,
                })
              }
            />

            <TextArea
              label="Description"
              value={bannerForm.description}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  description: value,
                })
              }
            />

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Banner Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    handleBannerImageUpload(
                      file
                    );
                  }
                }}
                className="block w-full text-sm"
              />

              {bannerForm.image && (
                <img
                  src={getImageUrl(
                    bannerForm.image
                  )}
                  alt="Banner preview"
                  className="mt-3 h-32 w-full rounded-lg object-cover"
                />
              )}
            </div>

            <Input
              label="Button Text"
              value={bannerForm.buttonText}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  buttonText: value,
                })
              }
            />

            <Input
              label="Link Type"
              value={bannerForm.linkType}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  linkType: value,
                })
              }
              placeholder="class / program / retreat"
            />

            <Input
              label="Link ID"
              value={bannerForm.linkId}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  linkId: value,
                })
              }
              type="number"
            />

            <Input
              label="Display Order"
              value={String(
                bannerForm.displayOrder
              )}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  displayOrder:
                    Number(value) || 0,
                })
              }
              type="number"
            />

            <Checkbox
              label="Active"
              checked={bannerForm.status}
              onChange={(value) =>
                setBannerForm({
                  ...bannerForm,
                  status: value,
                })
              }
            />

            <FormButtons
              saving={saving}
              onCancel={() =>
                setShowBannerForm(false)
              }
              onSave={handleSaveBanner}
            />

          </div>

        </Modal>
      )}

      {/* =================================================
          SECTION MODAL
      ================================================= */}

      {showSectionForm && (
        <Modal
          title={
            editingSection
              ? "Edit Section"
              : "Add Section"
          }
          onClose={() =>
            setShowSectionForm(false)
          }
        >

          <div className="space-y-4">

            <Input
              label="Title *"
              value={sectionForm.title}
              onChange={(value) =>
                setSectionForm({
                  ...sectionForm,
                  title: value,
                })
              }
            />

            <Input
              label="Subtitle"
              value={sectionForm.subtitle}
              onChange={(value) =>
                setSectionForm({
                  ...sectionForm,
                  subtitle: value,
                })
              }
            />

            <Input
              label="Section Type *"
              value={sectionForm.sectionType}
              onChange={(value) =>
                setSectionForm({
                  ...sectionForm,
                  sectionType: value,
                })
              }
              placeholder="classes / programs / retreats"
            />

            <Input
              label="Display Order"
              value={String(
                sectionForm.displayOrder
              )}
              onChange={(value) =>
                setSectionForm({
                  ...sectionForm,
                  displayOrder:
                    Number(value) || 0,
                })
              }
              type="number"
            />

            <Checkbox
              label="Active"
              checked={sectionForm.status}
              onChange={(value) =>
                setSectionForm({
                  ...sectionForm,
                  status: value,
                })
              }
            />

            <FormButtons
              saving={saving}
              onCancel={() =>
                setShowSectionForm(false)
              }
              onSave={handleSaveSection}
            />

          </div>

        </Modal>
      )}

      {/* =================================================
          ITEM MODAL
      ================================================= */}

      {showItemForm && (
        <Modal
          title={
            editingItem
              ? "Edit Item"
              : `Add Item${
                  selectedSection
                    ? ` — ${selectedSection.title}`
                    : ""
                }`
          }
          onClose={() =>
            setShowItemForm(false)
          }
        >

          <div className="space-y-4">

            <Input
              label="Title *"
              value={itemForm.title}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  title: value,
                })
              }
            />

            <Input
              label="Subtitle"
              value={itemForm.subtitle}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  subtitle: value,
                })
              }
            />

            <TextArea
              label="Description"
              value={itemForm.description}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  description: value,
                })
              }
            />

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    handleItemImageUpload(
                      file
                    );
                  }
                }}
                className="block w-full text-sm"
              />

              {itemForm.image && (
                <img
                  src={getImageUrl(
                    itemForm.image
                  )}
                  alt="Item preview"
                  className="mt-3 h-32 w-48 rounded-lg object-cover"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Icon
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    handleItemIconUpload(
                      file
                    );
                  }
                }}
                className="block w-full text-sm"
              />

              {itemForm.icon && (
                <img
                  src={getImageUrl(
                    itemForm.icon
                  )}
                  alt="Icon preview"
                  className="mt-3 h-16 w-16 rounded-lg object-cover"
                />
              )}
            </div>

            <Input
              label="Link Type"
              value={itemForm.linkType}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  linkType: value,
                })
              }
              placeholder="class / program / retreat"
            />

            <Input
              label="Link ID"
              value={itemForm.linkId}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  linkId: value,
                })
              }
              type="number"
            />

            <Input
              label="Display Order"
              value={String(
                itemForm.displayOrder
              )}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  displayOrder:
                    Number(value) || 0,
                })
              }
              type="number"
            />

            <Checkbox
              label="Active"
              checked={itemForm.status}
              onChange={(value) =>
                setItemForm({
                  ...itemForm,
                  status: value,
                })
              }
            />

            <FormButtons
              saving={saving}
              onCancel={() =>
                setShowItemForm(false)
              }
              onSave={handleSaveItem}
            />

          </div>

        </Modal>
      )}

    </div>
  );
}

// =====================================================
// REUSABLE UI
// =====================================================

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {title}
          </h2>

          <button
            onClick={onClose}
            className="text-xl text-gray-500 hover:text-gray-900"
          >
            ×
          </button>
        </div>

        <div className="p-5">
          {children}
        </div>

      </div>

    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(e.target.value)
        }
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <textarea
        rows={4}
        value={value}
        onChange={(e) =>
          onChange(e.target.value)
        }
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
      />
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-gray-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) =>
          onChange(e.target.checked)
        }
      />

      {label}
    </label>
  );
}

function FormButtons({
  saving,
  onCancel,
  onSave,
}: {
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="flex justify-end gap-2 border-t pt-4">

      <button
        onClick={onCancel}
        disabled={saving}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
      >
        Cancel
      </button>

      <button
        onClick={onSave}
        disabled={saving}
        className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>

    </div>
  );
}