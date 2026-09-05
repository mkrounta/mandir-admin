import { API_URL } from "@/lib/config";

// =====================================================
// AUTH HEADERS
// =====================================================

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// =====================================================
// GET ALL TEMPLES
// =====================================================

export async function getTemples(params?: {
  search?: string;
  categoryId?: number | string;
  status?: boolean | "all";
  popular?: boolean;
}) {
  const query = new URLSearchParams();

  if (params?.search) {
    query.append("search", params.search);
  }

  if (
    params?.categoryId !== undefined &&
    params?.categoryId !== null &&
    params?.categoryId !== ""
  ) {
    query.append("categoryId", String(params.categoryId));
  }

  if (params?.status !== undefined) {
    query.append("status", String(params.status));
  }

  if (params?.popular !== undefined) {
    query.append("popular", String(params.popular));
  }

  const queryString = query.toString();

  const res = await fetch(
    `${API_URL}/api/temples${queryString ? `?${queryString}` : ""}`,
    {
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}

// =====================================================
// GET SINGLE TEMPLE
// =====================================================

export async function getTempleById(id: number) {
  const res = await fetch(`${API_URL}/api/temples/${id}`, {
    headers: getAuthHeaders(),
  });

  return res.json();
}

// =====================================================
// CREATE TEMPLE
// =====================================================

export async function createTemple(data: {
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
  displayOrder: string;
}) {
  const res = await fetch(`${API_URL}/api/temples`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      name: data.name,
      description: data.description || null,
      history: data.history || null,
      image: data.image || null,

      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      country: data.country || null,

      latitude:
        data.latitude === ""
          ? null
          : Number(data.latitude),

      longitude:
        data.longitude === ""
          ? null
          : Number(data.longitude),

      contactNumber:
        data.contactNumber || null,

      rating:
        data.rating === ""
          ? null
          : Number(data.rating),

      reviewCount:
        data.reviewCount === ""
          ? 0
          : Number(data.reviewCount),

      isPopular: data.isPopular,

      categoryId:
        data.categoryId === ""
          ? null
          : Number(data.categoryId),

      displayOrder:
        data.displayOrder === ""
          ? 0
          : Number(data.displayOrder),
    }),
  });

  return res.json();
}

// =====================================================
// UPDATE TEMPLE
// =====================================================

export async function updateTemple(
  id: number,
  data: {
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
    displayOrder: string;
  }
) {
  const res = await fetch(`${API_URL}/api/temples/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      name: data.name,
      description: data.description || null,
      history: data.history || null,
      image: data.image || null,

      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      country: data.country || null,

      latitude:
        data.latitude === ""
          ? null
          : Number(data.latitude),

      longitude:
        data.longitude === ""
          ? null
          : Number(data.longitude),

      contactNumber:
        data.contactNumber || null,

      rating:
        data.rating === ""
          ? null
          : Number(data.rating),

      reviewCount:
        data.reviewCount === ""
          ? 0
          : Number(data.reviewCount),

      isPopular: data.isPopular,

      categoryId:
        data.categoryId === ""
          ? null
          : Number(data.categoryId),

      displayOrder:
        data.displayOrder === ""
          ? 0
          : Number(data.displayOrder),
    }),
  });

  return res.json();
}

// =====================================================
// UPDATE TEMPLE STATUS
// =====================================================

export async function toggleTempleStatus(id: number) {
  const res = await fetch(
    `${API_URL}/api/temples/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}

// =====================================================
// DELETE TEMPLE
// =====================================================

export async function deleteTemple(id: number) {
  const res = await fetch(
    `${API_URL}/api/temples/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}


// =====================================================
// UPLOAD TEMPLE IMAGE
// =====================================================

// =====================================================
// UPLOAD TEMPLE IMAGE
// =====================================================

export async function uploadTempleImage(file: File) {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/login";
    throw new Error("Authentication required");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${API_URL}/api/upload/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  // Token expired / invalid
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    window.location.href = "/login";

    throw new Error("Session expired. Please login again.");
  }

  const data = await res.json();

  return data;
}


// =====================================================
// TEMPLE TIMINGS
// =====================================================

export interface TempleTiming {
  id: number;
  templeId: number;
  title: string;
  startTime: string | null;
  endTime: string | null;
  status: boolean;
  displayOrder: number;
  createdAt?: string;
}


// =====================================================
// GET TEMPLE TIMINGS
// =====================================================

export async function getTempleTimings(
  templeId: number
) {
  const res = await fetch(
    `${API_URL}/api/temples/${templeId}/timings`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}


// =====================================================
// CREATE TEMPLE TIMING
// =====================================================

export async function createTempleTiming(
  templeId: number,
  data: {
    title: string;
    startTime?: string | null;
    endTime?: string | null;
    displayOrder?: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/temples/${templeId}/timings`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: data.title,
        startTime: data.startTime || null,
        endTime: data.endTime || null,
        displayOrder: data.displayOrder ?? 0,
      }),
    }
  );

  return res.json();
}


// =====================================================
// UPDATE TEMPLE TIMING
// =====================================================

export async function updateTempleTiming(
  id: number,
  data: {
    title: string;
    startTime?: string | null;
    endTime?: string | null;
    displayOrder?: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/temple-timings/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: data.title,
        startTime: data.startTime || null,
        endTime: data.endTime || null,
        displayOrder: data.displayOrder ?? 0,
      }),
    }
  );

  return res.json();
}


// =====================================================
// TOGGLE TEMPLE TIMING STATUS
// =====================================================

export async function toggleTempleTimingStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/temple-timings/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}


// =====================================================
// DELETE TEMPLE TIMING
// =====================================================

export async function deleteTempleTiming(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/temple-timings/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}