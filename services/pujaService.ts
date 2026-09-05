import { API_URL } from "@/lib/config";

// =====================================================
// AUTH HEADERS
// =====================================================

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// =====================================================
// GET ALL PUJAS
// =====================================================

export async function getPujas() {
  const res = await fetch(`${API_URL}/api/pujas`, {
    headers: getAuthHeaders(),
  });

  return res.json();
}

// =====================================================
// GET SINGLE PUJA
// =====================================================

export async function getPujaById(id: number) {
  const res = await fetch(`${API_URL}/api/pujas/${id}`, {
    headers: getAuthHeaders(),
  });

  return res.json();
}

// =====================================================
// CREATE PUJA
// =====================================================

export async function createPuja(data: {
  title: string;
  shortDescription: string;
  description: string;
  image: string;
  duration: string;
  location: string;
  price: string;
  benefits: string[];
  includes: string[];
  status: boolean;
  displayOrder: number;
}) {
  const res = await fetch(`${API_URL}/api/pujas`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      title: data.title,
      shortDescription: data.shortDescription || null,
      description: data.description || null,
      image: data.image || null,
      duration: data.duration || null,
      location: data.location || null,

      price:
        data.price === ""
          ? 0
          : Number(data.price),

      benefits: data.benefits.filter(
        (item) => item.trim() !== ""
      ),

      includes: data.includes.filter(
        (item) => item.trim() !== ""
      ),

      status: data.status,

      displayOrder:
        data.displayOrder === undefined
          ? 0
          : Number(data.displayOrder),
    }),
  });

  return res.json();
}

// =====================================================
// UPDATE PUJA
// =====================================================

export async function updatePuja(
  id: number,
  data: {
    title: string;
    shortDescription: string;
    description: string;
    image: string;
    duration: string;
    location: string;
    price: string;
    benefits: string[];
    includes: string[];
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(`${API_URL}/api/pujas/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      title: data.title,
      shortDescription: data.shortDescription || null,
      description: data.description || null,
      image: data.image || null,
      duration: data.duration || null,
      location: data.location || null,

      price:
        data.price === ""
          ? 0
          : Number(data.price),

      benefits: data.benefits.filter(
        (item) => item.trim() !== ""
      ),

      includes: data.includes.filter(
        (item) => item.trim() !== ""
      ),

      status: data.status,

      displayOrder:
        data.displayOrder === undefined
          ? 0
          : Number(data.displayOrder),
    }),
  });

  return res.json();
}

// =====================================================
// TOGGLE STATUS
// =====================================================

export async function togglePujaStatus(id: number) {
  const res = await fetch(
    `${API_URL}/api/pujas/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}

// =====================================================
// DELETE PUJA
// =====================================================

export async function deletePuja(id: number) {
  const res = await fetch(
    `${API_URL}/api/pujas/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}

// =====================================================
// UPLOAD PUJA IMAGE
// =====================================================

export async function uploadPujaImage(file: File) {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/login";
    throw new Error("Authentication required");
  }

  const formData = new FormData();

  formData.append("image", file);

  const res = await fetch(
    `${API_URL}/api/upload/image`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    window.location.href = "/login";

    throw new Error(
      "Session expired. Please login again."
    );
  }

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(
      data.message || "Image upload failed."
    );
  }

  return data;
}