import { API_URL } from "@/lib/config";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export async function getTempleCategories() {
  const res = await fetch(`${API_URL}/api/temple-categories`, {
    headers: getAuthHeaders(),
  });

  return res.json();
}

export async function createTempleCategory(data: {
  name: string;
  description: string;
  image: string;
  displayOrder: number;
}) {
  const res = await fetch(`${API_URL}/api/temple-categories`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return res.json();
}

export async function updateTempleCategory(
  id: number,
  data: {
    name: string;
    description: string;
    image: string;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/temple-categories/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return res.json();
}

export async function deleteTempleCategory(id: number) {
  const res = await fetch(
    `${API_URL}/api/temple-categories/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}

export async function toggleTempleCategoryStatus(id: number) {
  const res = await fetch(
    `${API_URL}/api/temple-categories/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return res.json();
}