"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import { Category } from "@/types/category";

type Props = {
  categories: Category[];
  loading: boolean;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
};

export default function CategoryTable({
  categories,
  loading,
  onEdit,
  onDelete,
}: Props) {

  if (loading) {
    return (
      <div className="text-center py-10">
        Loading...
      </div>
    );
  }

  const columns: ColumnDef<Category>[] = [

    {
      accessorKey: "id",
      header: "ID",
    },

    {
      accessorKey: "name",
      header: "Category Name",
    },

    {
      accessorKey: "status",
      header: "Status",

      cell: ({ row }) => (

        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
            row.original.status
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {row.original.status ? "Active" : "Inactive"}
        </span>

      ),

    },

    {
      accessorKey: "createdAt",
      header: "Created",

      cell: ({ row }) =>
        new Date(row.original.createdAt).toLocaleDateString(),
    },

    {
      id: "actions",
      header: "Actions",

      cell: ({ row }) => (

        <div className="flex items-center gap-2">

          <button
            onClick={() => onEdit(row.original)}
            className="rounded-md p-2 text-blue-600 hover:bg-blue-100 transition"
            title="Edit"
          >
            <Pencil size={18} />
          </button>

          <button
            onClick={() => onDelete(row.original)}
            className="rounded-md p-2 text-red-600 hover:bg-red-100 transition"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>

        </div>

      ),

    },

  ];

  return (
    <DataTable
      columns={columns}
      data={categories}
    />
  );
}