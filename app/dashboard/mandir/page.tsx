export default function MandirPage() {
  return (
    <div className="max-w-xl bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Mandir Info</h2>

      <input placeholder="Name" className="w-full mb-3 p-2 border rounded" />
      <input placeholder="Timings" className="w-full mb-3 p-2 border rounded" />

      <textarea placeholder="Description" className="w-full mb-3 p-2 border rounded" />

      <button className="bg-blue-500 text-white px-4 py-2 rounded">
        Save
      </button>
    </div>
  );
}