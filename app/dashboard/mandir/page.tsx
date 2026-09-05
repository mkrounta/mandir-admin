"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";

export default function MandirPage() {

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [history, setHistory] = useState("");

  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");

  const [image, setImage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(false);
  
  const fetchMandirData = async () => {
    try {

        const res = await fetch(
            `${API_URL}/api/mandir`
        );

        const data = await res.json();

        if (data.success && data.data) {
            setName(data.data.name || "");
            setDescription(data.data.description || "");
            setHistory(data.data.history || "");
            setOpeningTime(data.data.openingTime || "");
            setClosingTime(data.data.closingTime || "");
            setImage(data.data.image || "");

            if (data.data.image) {
                setPreview(
                    `${API_URL}/uploads/images/${data.data.image}`
                );
            }
        }
    } catch (error) {
        console.error(error);
    }
  };

  useEffect(() => {
      fetchMandirData();
  }, []);

  const handleSave = async () => {
    try {

        setLoading(true);

        let imageName = image;

        // Upload image if selected
        if (selectedImage) {

            const formData = new FormData();

            formData.append("image", selectedImage);

            const uploadRes = await fetch(
                `${API_URL}/api/upload/image`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                    body: formData,
                }
            );

            const uploadData = await uploadRes.json();

            if (!uploadData.success) {
                alert(uploadData.message);
                setLoading(false);
                return;
            }

            imageName = uploadData.data.filename;
        }

        // Save Mandir Information
        const saveRes = await fetch(
            `${API_URL}/api/mandir/update`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    name,
                    description,
                    history,
                    openingTime,
                    closingTime,
                    image: imageName,
                }),
            }
        );

        const saveData = await saveRes.json();

        if (saveData.success) {

            alert("Mandir information updated successfully");

            setImage(imageName);
            setSelectedImage(null);

            fetchMandirData();

        } else {

            alert(saveData.message);

        }

    } catch (error) {

        console.error(error);

        alert("Something went wrong");

    } finally {

        setLoading(false);

    }
  };

  return (
    <div className="max-w-5xl bg-white p-6 rounded-lg shadow">

      <h2 className="text-2xl font-bold mb-6">
        Mandir Information
      </h2>

      <div className="grid grid-cols-2 gap-4">

        <div>
          <label className="block mb-2 font-medium">
            Mandir Name
          </label>

          <input
            className="w-full border rounded p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Banner Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => {

              const file = e.target.files?.[0];

              if (!file) return;

              setSelectedImage(file);

              setPreview(URL.createObjectURL(file));

            }}
          />
        </div>

      </div>

      {
        preview && (

          <div className="mt-5">

            <img
              src={preview}
              className="w-full h-60 object-cover rounded border"
              alt="Preview"
            />

          </div>

        )
      }

      <div className="mt-5">

        <label className="block mb-2 font-medium">
          Description
        </label>

        <textarea
          rows={4}
          className="w-full border rounded p-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

      </div>

      <div className="mt-5">

        <label className="block mb-2 font-medium">
          History
        </label>

        <textarea
          rows={4}
          className="w-full border rounded p-2"
          value={history}
          onChange={(e) => setHistory(e.target.value)}
        />

      </div>

      <div className="grid grid-cols-2 gap-4 mt-5">

        <div>

          <label className="block mb-2 font-medium">
            Opening Time
          </label>

          <input
            type="time"
            className="w-full border rounded p-2"
            value={openingTime}
            onChange={(e) => setOpeningTime(e.target.value)}
          />

        </div>

        <div>

          <label className="block mb-2 font-medium">
            Closing Time
          </label>

          <input
            type="time"
            className="w-full border rounded p-2"
            value={closingTime}
            onChange={(e) => setClosingTime(e.target.value)}
          />

        </div>

      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded transition disabled:opacity-50"
      >
        {
          loading
            ? "Saving..."
            : "Save Information"
        }
      </button>

    </div>
  );

}