import { useState } from "react";
import api from "../config/api";

function PaymentPage() {
  const [plateNumber, setPlateNumber] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [outstanding, setOutstanding] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadOutstanding(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!plateNumber.trim()) {
      setError("PlateNumber is required.");
      return;
    }

    try {
      const response = await api.get(`/payments/outstanding?plateNumber=${encodeURIComponent(plateNumber.trim())}`);
      setOutstanding(response.data);
      if (response.data.Services.length === 0) {
        setMessage("No unpaid services found for this plate number.");
      }
    } catch (requestError) {
      setOutstanding(null);
      setError(requestError.response?.data?.message || "Failed to load outstanding services.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!plateNumber.trim() || !paymentDate) {
      setError("PlateNumber and PaymentDate are required.");
      return;
    }

    if (!outstanding || outstanding.Services.length === 0) {
      setError("Load outstanding services first.");
      return;
    }

    try {
      const response = await api.post("/payments/plate", {
        PlateNumber: plateNumber.trim(),
        PaymentDate: paymentDate,
      });
      setMessage(
        `Payment recorded for ${response.data.PaidServices} service(s). Total paid: ${response.data.TotalAmountPaid}.`
      );

      const refreshedOutstanding = await api.get(
        `/payments/outstanding?plateNumber=${encodeURIComponent(plateNumber.trim())}`
      );
      setOutstanding(refreshedOutstanding.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to add payments.");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Payment</h2>

      <form onSubmit={loadOutstanding} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm text-slate-700">PlateNumber</label>
          <input
            type="text"
            value={plateNumber}
            onChange={(event) => {
              setPlateNumber(event.target.value);
              setOutstanding(null);
            }}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            placeholder="Enter number plate"
          />
        </div>

        <div className="md:col-span-2 flex items-end">
          <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
            Load Outstanding Services
          </button>
        </div>
      </form>

      {outstanding ? (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="text-lg font-medium">Outstanding Services</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-200 px-3 py-2 text-left">RecordNumber</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">ServiceDate</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">PackageName</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">PackageDescription</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">PackagePrice</th>
                </tr>
              </thead>
              <tbody>
                {outstanding.Services.length === 0 ? (
                  <tr>
                    <td className="border border-slate-200 px-3 py-3 text-center" colSpan={5}>
                      No unpaid services found.
                    </td>
                  </tr>
                ) : (
                  outstanding.Services.map((service) => (
                    <tr key={service.RecordNumber}>
                      <td className="border border-slate-200 px-3 py-2">{service.RecordNumber}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.ServiceDate?.slice(0, 10)}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PackageName}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PackageDescription}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PackagePrice}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="text-sm font-medium text-slate-800">Total Amount Due: {outstanding.TotalDue}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm text-slate-700">PaymentDate</label>
          <input
            type="date"
            value={paymentDate}
            onChange={(event) => setPaymentDate(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </div>

        <div className="md:col-span-2 flex items-end">
          <button
            type="submit"
            className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={!outstanding || outstanding.Services.length === 0}
          >
            Pay All Outstanding Services
          </button>
        </div>

      </form>

      {message ? <p className="text-sm text-green-700">{message}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

export default PaymentPage;
