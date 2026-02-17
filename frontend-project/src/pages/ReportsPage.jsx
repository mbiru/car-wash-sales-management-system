import { useState } from "react";
import api from "../config/api";

function ReportsPage() {
  const [plateNumber, setPlateNumber] = useState("");
  const [date, setDate] = useState("");
  const [bill, setBill] = useState(null);
  const [dailyRows, setDailyRows] = useState([]);
  const [billError, setBillError] = useState("");
  const [dailyError, setDailyError] = useState("");

  async function loadBill(event) {
    event.preventDefault();
    setBillError("");
    setBill(null);

    if (!plateNumber.trim()) {
      setBillError("PlateNumber is required.");
      return;
    }

    try {
      const response = await api.get(`/reports/bill?plateNumber=${encodeURIComponent(plateNumber.trim())}`);
      setBill(response.data);
    } catch (requestError) {
      setBillError(requestError.response?.data?.message || "Failed to generate bill.");
    }
  }

  async function loadDailyReport(event) {
    event.preventDefault();
    setDailyError("");
    setDailyRows([]);

    if (!date) {
      setDailyError("Date is required.");
      return;
    }

    try {
      const response = await api.get(`/reports/daily?date=${date}`);
      setDailyRows(response.data);
    } catch (requestError) {
      setDailyError(requestError.response?.data?.message || "Failed to generate daily report.");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Reports</h2>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-lg font-medium">Generate Bill by PlateNumber</h3>
          <form onSubmit={loadBill} className="mb-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-sm">PlateNumber</label>
              <input
                type="text"
                value={plateNumber}
                onChange={(event) => setPlateNumber(event.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
              />
            </div>
            <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
              Generate Bill
            </button>
          </form>

          {billError ? <p className="mb-2 text-sm text-red-600">{billError}</p> : null}

          {bill ? (
            <div className="overflow-x-auto">
              <table className="mb-3 min-w-full border-collapse">
                <tbody>
                  <tr><td className="border border-slate-200 px-3 py-2">DriverName</td><td className="border border-slate-200 px-3 py-2">{bill.DriverName}</td></tr>
                  <tr><td className="border border-slate-200 px-3 py-2">PlateNumber</td><td className="border border-slate-200 px-3 py-2">{bill.PlateNumber}</td></tr>
                  <tr><td className="border border-slate-200 px-3 py-2">Total Package Amount</td><td className="border border-slate-200 px-3 py-2">{bill.TotalPackagePrice}</td></tr>
                  <tr><td className="border border-slate-200 px-3 py-2">Total Amount Paid</td><td className="border border-slate-200 px-3 py-2">{bill.TotalAmountPaid}</td></tr>
                </tbody>
              </table>

              <table className="min-w-full border-collapse">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 text-left">RecordNumber</th>
                    <th className="border border-slate-200 px-3 py-2 text-left">ServiceDate</th>
                    <th className="border border-slate-200 px-3 py-2 text-left">PackageName</th>
                    <th className="border border-slate-200 px-3 py-2 text-left">PackageDescription</th>
                    <th className="border border-slate-200 px-3 py-2 text-left">PackagePrice</th>
                    <th className="border border-slate-200 px-3 py-2 text-left">AmountPaid</th>
                    <th className="border border-slate-200 px-3 py-2 text-left">PaymentDate</th>
                  </tr>
                </thead>
                <tbody>
                  {(bill.Services || []).map((service) => (
                    <tr key={service.RecordNumber}>
                      <td className="border border-slate-200 px-3 py-2">{service.RecordNumber}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.ServiceDate?.slice(0, 10)}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PackageName}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PackageDescription}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PackagePrice}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.AmountPaid}</td>
                      <td className="border border-slate-200 px-3 py-2">{service.PaymentDate?.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-lg font-medium">Generate Daily Report by Date</h3>
          <form onSubmit={loadDailyReport} className="mb-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-sm">Date</label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
              />
            </div>
            <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
              Generate Report
            </button>
          </form>

          {dailyError ? <p className="mb-2 text-sm text-red-600">{dailyError}</p> : null}

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-200 px-3 py-2 text-left">PlateNumber</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">PackageName</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">PackageDescription</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">AmountPaid</th>
                  <th className="border border-slate-200 px-3 py-2 text-left">PaymentDate</th>
                </tr>
              </thead>
              <tbody>
                {dailyRows.length === 0 ? (
                  <tr>
                    <td className="border border-slate-200 px-3 py-3 text-center" colSpan={5}>
                      No report rows found.
                    </td>
                  </tr>
                ) : (
                  dailyRows.map((row, index) => (
                    <tr key={`${row.PlateNumber}-${index}`}>
                      <td className="border border-slate-200 px-3 py-2">{row.PlateNumber}</td>
                      <td className="border border-slate-200 px-3 py-2">{row.PackageName}</td>
                      <td className="border border-slate-200 px-3 py-2">{row.PackageDescription}</td>
                      <td className="border border-slate-200 px-3 py-2">{row.AmountPaid}</td>
                      <td className="border border-slate-200 px-3 py-2">{row.PaymentDate?.slice(0, 10)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
        >
          Print Report
        </button>
      </div>
    </div>
  );
}

export default ReportsPage;
