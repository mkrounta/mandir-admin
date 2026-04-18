"use client";

import { useState } from "react";

export default function HomePage() {
  const [quote, setQuote] = useState("");

  return (
    <div className="max-w-xl bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Home Settings</h2>

      <input
        type="text"
        placeholder="Banner Image URL"
        className="w-full mb-3 p-2 border rounded"
      />

      <textarea
        placeholder="Daily Quote"
        className="w-full mb-3 p-2 border rounded"
        value={quote}
        onChange={(e) => setQuote(e.target.value)}
      />

      <button className="bg-blue-500 text-white px-4 py-2 rounded">
        Save
      </button>
    </div>
  );
}