"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";



type Booking = {
  id: number;
  bookingId: string;
  bookingDate: string;
  participants: number;
  amount: string | number;
  totalAmount: string | number;
  paymentMethod?: string | null;
  paymentStatus: string;
  bookingStatus: string;
  createdAt: string;

  puja?: {
    id: number;
    title: string;
    image?: string | null;
     duration?: string | null;
    location?: string | null;
    price?: string | number;
  } | null;

  user?: {
    id: number;
    name?: string | null;
    email: string;
    phone?: string | null;
  } | null;
};

const getImageUrl = (image?: string | null) => {
  if (!image) return null;

  if (
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  if (image.startsWith("/")) {
    return image;
  }

  return `/${image}`;
};

export default function PujaBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const [updating, setUpdating] = useState(false);

  // =====================================================
  // FETCH BOOKINGS
  // =====================================================

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/puja-bookings`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch bookings"
        );
      }

      setBookings(result.data || []);
    } catch (err) {
      console.error("Fetch bookings error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // =====================================================
  // UPDATE BOOKING STATUS
  // =====================================================

  const updateBookingStatus = async (
    id: number,
    bookingStatus: string
  ) => {
    try {
      setUpdating(true);

      const response = await fetch(
        `${API_URL}/api/puja-bookings/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bookingStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update booking status"
        );
      }

      setBookings((current) =>
        current.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                bookingStatus,
              }
            : booking
        )
      );

      setSelectedBooking((current) =>
        current && current.id === id
          ? {
              ...current,
              bookingStatus,
            }
          : current
      );
    } catch (err) {
      console.error("Update booking status error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Failed to update booking status"
      );
    } finally {
      setUpdating(false);
    }
  };

  // =====================================================
  // UPDATE PAYMENT STATUS
  // =====================================================

  const updatePaymentStatus = async (
    id: number,
    paymentStatus: string
  ) => {
    try {
      setUpdating(true);

      const response = await fetch(
        `${API_URL}/api/puja-bookings/${id}/payment-status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to update payment status"
        );
      }

      setBookings((current) =>
        current.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                paymentStatus,
              }
            : booking
        )
      );

      setSelectedBooking((current) =>
        current && current.id === id
          ? {
              ...current,
              paymentStatus,
            }
          : current
      );
    } catch (err) {
      console.error("Update payment status error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Failed to update payment status"
      );
    } finally {
      setUpdating(false);
    }
  };

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredBookings = bookings.filter((booking) => {
    const value = search.toLowerCase().trim();

    if (!value) return true;

    return (
      booking.bookingId
        ?.toLowerCase()
        .includes(value) ||
      booking.puja?.title
        ?.toLowerCase()
        .includes(value) ||
      booking.user?.name
        ?.toLowerCase()
        .includes(value) ||
      booking.user?.email
        ?.toLowerCase()
        .includes(value) ||
      booking.user?.phone
        ?.toLowerCase()
        .includes(value)
    );
  });

  // =====================================================
  // HELPERS
  // =====================================================

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (
    amount: string | number
  ) => {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const bookingStatusClass = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";

      case "completed":
        return "bg-blue-100 text-blue-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const paymentStatusClass = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-700";

      case "failed":
        return "bg-red-100 text-red-700";

      case "refunded":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="p-6">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Puja Bookings
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage all puja bookings
          </p>
        </div>

        <button
          onClick={fetchBookings}
          disabled={loading}
          className="px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-sm"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* SEARCH */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <input
          type="text"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search booking ID, puja, user, email or phone..."
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-gray-200"
        />
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
          {error}
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">
              📋
            </div>

            <h3 className="text-lg font-medium text-gray-800">
              No bookings found
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              {search
                ? "Try a different search."
                : "There are no puja bookings yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    Booking
                  </th>

                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    Puja
                  </th>

                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    User
                  </th>

                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    Date
                  </th>

                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    Amount
                  </th>

                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    Payment
                  </th>

                  <th className="text-left px-5 py-4 font-medium text-gray-600">
                    Booking Status
                  </th>

                  <th className="text-right px-5 py-4 font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>

                {filteredBookings.map((booking) => {

                  const imageUrl = getImageUrl(
                    booking.puja?.image
                  );

                  return (
                    <tr
                      key={booking.id}
                      className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                    >

                      {/* BOOKING */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-900">
                          {booking.bookingId}
                        </div>

                        <div className="text-xs text-gray-400 mt-1">
                          {booking.participants} participant
                          {booking.participants !== 1
                            ? "s"
                            : ""}
                        </div>
                      </td>

                      {/* PUJA */}
                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={booking.puja?.title || "Puja"}
                              className="w-10 h-10 rounded-lg object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                              🪔
                            </div>
                          )}

                          <div>
                            <div className="font-medium text-gray-800">
                              {booking.puja?.title || "-"}
                            </div>

                            <div className="text-xs text-gray-400">
                              {booking.puja?.location || "-"}
                            </div>
                          </div>

                        </div>

                      </td>

                      {/* USER */}
                      <td className="px-5 py-4">

                        <div className="font-medium text-gray-800">
                          {booking.user?.name || "Unknown"}
                        </div>

                        <div className="text-xs text-gray-400">
                          {booking.user?.email || "-"}
                        </div>

                      </td>

                      {/* DATE */}
                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(booking.bookingDate)}
                      </td>

                      {/* AMOUNT */}
                      <td className="px-5 py-4">

                        <div className="font-medium text-gray-800">
                          {formatAmount(
                            booking.totalAmount
                          )}
                        </div>

                        {booking.participants > 1 && (
                          <div className="text-xs text-gray-400">
                            {formatAmount(
                              booking.amount
                            )} ×{" "}
                            {booking.participants}
                          </div>
                        )}

                      </td>

                      {/* PAYMENT */}
                      <td className="px-5 py-4">

                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${paymentStatusClass(
                            booking.paymentStatus
                          )}`}
                        >
                          {booking.paymentStatus}
                        </span>

                        {booking.paymentMethod && (
                          <div className="text-xs text-gray-400 mt-1 capitalize">
                            {booking.paymentMethod}
                          </div>
                        )}

                      </td>

                      {/* BOOKING STATUS */}
                      <td className="px-5 py-4">

                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${bookingStatusClass(
                            booking.bookingStatus
                          )}`}
                        >
                          {booking.bookingStatus}
                        </span>

                      </td>

                      {/* ACTION */}
                      <td className="px-5 py-4 text-right">

                        <button
                          onClick={() =>
                            setSelectedBooking(
                              booking
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-sm"
                        >
                          View
                        </button>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* ================================================= */}
      {/* BOOKING DETAIL MODAL */}
      {/* ================================================= */}

      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between px-6 py-5 border-b">

              <div>
                <h2 className="text-xl font-semibold">
                  Booking Details
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {selectedBooking.bookingId}
                </p>
              </div>

              <button
                onClick={() =>
                  setSelectedBooking(null)
                }
                className="w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                ✕
              </button>

            </div>

            {/* MODAL BODY */}
            <div className="p-6 space-y-6">

              {/* PUJA */}
              <div className="flex gap-4">

                {getImageUrl(
                  selectedBooking.puja?.image
                ) ? (
                  <img
                    src={
                      getImageUrl(
                        selectedBooking.puja?.image
                      ) || ""
                    }
                    alt={
                      selectedBooking.puja?.title ||
                      "Puja"
                    }
                    className="w-20 h-20 rounded-xl object-cover border"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center text-2xl">
                    🪔
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold">
                    {selectedBooking.puja?.title ||
                      "-"}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {selectedBooking.puja?.location ||
                      "-"}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {selectedBooking.puja?.duration ||
                      ""}
                  </p>
                </div>

              </div>

              {/* BOOKING INFORMATION */}
              <div>

                <h3 className="font-semibold mb-3">
                  Booking Information
                </h3>

                <div className="grid grid-cols-2 gap-4 text-sm">

                  <div>
                    <div className="text-gray-400">
                      Booking ID
                    </div>

                    <div className="font-medium mt-1">
                      {selectedBooking.bookingId}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-400">
                      Booking Date
                    </div>

                    <div className="font-medium mt-1">
                      {formatDate(
                        selectedBooking.bookingDate
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-400">
                      Participants
                    </div>

                    <div className="font-medium mt-1">
                      {selectedBooking.participants}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-400">
                      Amount
                    </div>

                    <div className="font-medium mt-1">
                      {formatAmount(
                        selectedBooking.amount
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-400">
                      Total Amount
                    </div>

                    <div className="font-medium mt-1">
                      {formatAmount(
                        selectedBooking.totalAmount
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-400">
                      Payment Method
                    </div>

                    <div className="font-medium mt-1 capitalize">
                      {selectedBooking.paymentMethod ||
                        "-"}
                    </div>
                  </div>

                </div>

              </div>

              {/* USER */}
              <div>

                <h3 className="font-semibold mb-3">
                  User Information
                </h3>

                <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">

                  <div>
                    <span className="text-gray-400">
                      Name:
                    </span>{" "}
                    {selectedBooking.user?.name ||
                      "-"}
                  </div>

                  <div>
                    <span className="text-gray-400">
                      Email:
                    </span>{" "}
                    {selectedBooking.user?.email ||
                      "-"}
                  </div>

                  <div>
                    <span className="text-gray-400">
                      Phone:
                    </span>{" "}
                    {selectedBooking.user?.phone ||
                      "-"}
                  </div>

                </div>

              </div>

              {/* STATUS CONTROLS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* BOOKING STATUS */}
                <div>

                  <label className="block text-sm font-medium mb-2">
                    Booking Status
                  </label>

                  <select
                    value={
                      selectedBooking.bookingStatus
                    }
                    disabled={updating}
                    onChange={(event) =>
                      updateBookingStatus(
                        selectedBooking.id,
                        event.target.value
                      )
                    }
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-white"
                  >
                    <option value="pending">
                      Pending
                    </option>

                    <option value="confirmed">
                      Confirmed
                    </option>

                    <option value="completed">
                      Completed
                    </option>

                    <option value="cancelled">
                      Cancelled
                    </option>
                  </select>

                </div>

                {/* PAYMENT STATUS */}
                <div>

                  <label className="block text-sm font-medium mb-2">
                    Payment Status
                  </label>

                  <select
                    value={
                      selectedBooking.paymentStatus
                    }
                    disabled={updating}
                    onChange={(event) =>
                      updatePaymentStatus(
                        selectedBooking.id,
                        event.target.value
                      )
                    }
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-white"
                  >
                    <option value="pending">
                      Pending
                    </option>

                    <option value="paid">
                      Paid
                    </option>

                    <option value="failed">
                      Failed
                    </option>

                    <option value="refunded">
                      Refunded
                    </option>
                  </select>

                </div>

              </div>

            </div>

            {/* MODAL FOOTER */}
            <div className="px-6 py-4 border-t flex justify-end">

              <button
                onClick={() =>
                  setSelectedBooking(null)
                }
                className="px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}