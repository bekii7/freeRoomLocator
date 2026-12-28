import React from "react";
import type { RoomReservation } from "../libs/interface";

type CancelReservationProps = {
  selectedReservation: RoomReservation;
  isCancelling?: boolean;
  error?: string | null;
  handleCloseCancelDialog: () => void;
  onConfirmCancel: (reservation: RoomReservation) => Promise<void> | void;
};

const CancelReservation: React.FC<CancelReservationProps> = ({
  selectedReservation,
  isCancelling = false,
  error = null,
  handleCloseCancelDialog,
  onConfirmCancel,
}) => {
  const handleConfirmCancel = async () => {
    await onConfirmCancel(selectedReservation);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-dialog-title"
      className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50"
    >
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md transform transition-all duration-300 scale-100">
        <h3
          id="cancel-dialog-title"
          className="text-2xl font-bold text-gray-800 mb-4"
        >
          Confirm Cancellation
        </h3>
        <p className="text-gray-700 mb-6">
          Are you sure you want to cancel the reservation for:
          <br />
          <span className="font-semibold">
            {selectedReservation.course} ({selectedReservation.section})
          </span>
          <br />
          on <span className="font-semibold">{selectedReservation.date}</span>
          <br />
          at <span className="font-semibold">
            {selectedReservation.time}
          </span> in{" "}
          <span className="font-semibold">{selectedReservation.room}</span>?
        </p>
        {error && (
          <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            disabled={isCancelling}
            onClick={handleCloseCancelDialog}
            className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50"
          >
            Keep Reservation
          </button>
          <button
            type="button"
            disabled={isCancelling}
            onClick={handleConfirmCancel}
            className="px-5 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors duration-200 disabled:opacity-50"
          >
            {isCancelling ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelReservation;
