"use client";

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from "@tanstack/react-table";

type DataTableProps<TData> = {
    columns: ColumnDef<TData, any>[];
    data: TData[];
};

export default function DataTable<TData>({
    columns,
    data,
}: DataTableProps<TData>) {

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (

        <div className="overflow-x-auto border rounded-lg">

            <table className="w-full">

                <thead className="bg-gray-100">

                    {
                        table.getHeaderGroups().map(headerGroup => (

                            <tr key={headerGroup.id}>

                                {
                                    headerGroup.headers.map(header => (

                                        <th
                                            key={header.id}
                                            className="text-left p-4 font-semibold"
                                        >

                                            {
                                                header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )
                                            }

                                        </th>

                                    ))
                                }

                            </tr>

                        ))
                    }

                </thead>

                <tbody>

                    {
                        table.getRowModel().rows.length === 0 ? (

                            <tr>

                                <td
                                    colSpan={columns.length}
                                    className="text-center py-10"
                                >
                                    No Data Found
                                </td>

                            </tr>

                        ) : (

                            table.getRowModel().rows.map(row => (

                                <tr
                                    key={row.id}
                                    className="border-t hover:bg-gray-50"
                                >

                                    {
                                        row.getVisibleCells().map(cell => (

                                            <td
                                                key={cell.id}
                                                className="p-4"
                                            >

                                                {
                                                    flexRender(
                                                        cell.column.columnDef.cell,
                                                        cell.getContext()
                                                    )
                                                }

                                            </td>

                                        ))
                                    }

                                </tr>

                            ))

                        )
                    }

                </tbody>

            </table>

        </div>

    );
}