import { useEffect, useState } from "react";
import api from "../config/api";

const initialState = {
  PackageName: "",
  PackageDescription: "",
  PackagePrice: "",
};

function PackagesPage() {
  const [form, setForm] = useState(initialState);
  const [packages, setPackages] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadPackages() {
    try {
      const response = await api.get("/packages");
      setPackages(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to fetch packages.");
    }
  }

  useEffect(() => {
    loadPackages();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.PackageName || !form.PackageDescription || !form.PackagePrice) {
      setError("All fields are required.");
      return;
    }

    if (Number(form.PackagePrice) < 0) {
      setError("PackagePrice must be positive.");
      return;
    }

    try {
      await api.post("/packages", {
        ...form,
        PackagePrice: Number(form.PackagePrice),
      });
      setMessage("Package added successfully.");
      setForm(initialState);
      loadPackages();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to add package.");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Packages</h2>

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm text-slate-700">PackageName</label>
          <input
            type="text"
            value={form.PackageName}
            onChange={(event) => setForm({ ...form, PackageName: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-700">PackageDescription</label>
          <input
            type="text"
            value={form.PackageDescription}
            onChange={(event) => setForm({ ...form, PackageDescription: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-700">PackagePrice</label>
          <input
            type="number"
            min="0"
            value={form.PackagePrice}
            onChange={(event) => setForm({ ...form, PackagePrice: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </div>

        <div className="md:col-span-3">
          <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
            Add Package
          </button>
        </div>

        {message ? <p className="md:col-span-3 text-sm text-green-700">{message}</p> : null}
        {error ? <p className="md:col-span-3 text-sm text-red-600">{error}</p> : null}
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full border-collapse">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-200 px-3 py-2 text-left">PackageNumber</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PackageName</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PackageDescription</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PackagePrice</th>
            </tr>
          </thead>
          <tbody>
            {packages.length === 0 ? (
              <tr>
                <td className="border border-slate-200 px-3 py-3 text-center" colSpan={4}>
                  No packages found.
                </td>
              </tr>
            ) : (
              packages.map((pkg) => (
                <tr key={pkg.PackageNumber}>
                  <td className="border border-slate-200 px-3 py-2">{pkg.PackageNumber}</td>
                  <td className="border border-slate-200 px-3 py-2">{pkg.PackageName}</td>
                  <td className="border border-slate-200 px-3 py-2">{pkg.PackageDescription}</td>
                  <td className="border border-slate-200 px-3 py-2">{pkg.PackagePrice}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PackagesPage;
