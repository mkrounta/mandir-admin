import { API_URL } from "@/lib/config";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// =====================================================
// GET ALL CATEGORIES
// =====================================================

export async function getCategories() {
  const res = await fetch(`${API_URL}/api/categories`);

  return res.json();
}

// =====================================================
// ADD CATEGORY
// =====================================================

export async function addCategory(data: {
  name: string;
}) {
  const res = await fetch(`${API_URL}/api/categories`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return res.json();
}

// =====================================================
// UPDATE CATEGORY
// =====================================================

export async function updateCategory(
  id: number,
  data: {
    name: string;
    status: boolean;
  }
) {
  const res = await fetch(`${API_URL}/api/categories/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return res.json();
}

// =====================================================
// DELETE CATEGORY
// =====================================================

export async function deleteCategory(id: number) {
  const res = await fetch(`${API_URL}/api/categories/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return res.json();
}