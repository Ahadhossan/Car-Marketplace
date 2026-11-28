import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CarBooking } from "../types/booking";

interface BookingState {
  bookings: CarBooking[];
  addBooking: (booking: CarBooking) => void;
  cancelBooking: (id: string) => void;
  getBookingByReference: (reference: string) => CarBooking | undefined;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],

      addBooking: (booking) =>
        set((state) => ({
          bookings: [booking, ...state.bookings],
        })),

      cancelBooking: (id) =>
        set((state) => ({
          bookings: state.bookings.map((booking) =>
            booking.id === id && booking.status === "pending"
              ? { ...booking, status: "cancelled" }
              : booking,
          ),
        })),

      getBookingByReference: (reference) =>
        get().bookings.find((booking) => booking.reference === reference),
    }),
    {
      name: "autonest-bookings",
    },
  ),
);
