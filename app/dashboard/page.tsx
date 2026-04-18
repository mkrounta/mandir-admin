"use client";

export default function Dashboard() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-gray-500">Users</h3>
          <p className="text-2xl font-bold">120</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-gray-500">Aarti</h3>
          <p className="text-2xl font-bold">45</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-gray-500">Content</h3>
          <p className="text-2xl font-bold">80</p>
        </div>

      </div>
    </div>
  );
}