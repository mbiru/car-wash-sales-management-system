import { useEffect, useState } from "react";
import api from "../config/api";

const initialPackageForm = {
  PackageName: "",
  PackageDescription: "",
  PackagePrice: "",
};

const initialForm = {
  ServiceDate: "",
  PlateNumber: "",
  PackageNumber: "",
};

function ServicePackagePage() {
  const [packageForm, setPackageForm] = useState(initialPackageForm);
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [records, setRecords] = useState([]);
  const [editingRecordNumber, setEditingRecordNumber] = useState(null);
  const [packageMessage, setPackageMessage] = useState("");
  const [packageError, setPackageError] = useState("");
  const [serviceMessage, setServiceMessage] = useState("");
  const [serviceError, setServiceError] = useState("");

  async function loadPackages() {
    try {
      const response = await api.get("/packages");
      setPackages(response.data);
    } catch (requestError) {
      setPackageError(requestError.response?.data?.message || "Failed to fetch packages.");
    }
  }

  async function loadRecords() {
    try {
      const response = await api.get("/service-packages");
      setRecords(response.data);
    } catch (requestError) {
      setServiceError(requestError.response?.data?.message || "Failed to fetch service records.");
    }
  }

  useEffect(() => {
    loadPackages();
    loadRecords();
  }, []);

  function resetForm() {
    setForm(initialForm);
    setEditingRecordNumber(null);
  }

  async function handlePackageSubmit(event) {
    event.preventDefault();
    setPackageMessage("");
    setPackageError("");

    if (!packageForm.PackageName || !packageForm.PackageDescription || !packageForm.PackagePrice) {
      setPackageError("All package fields are required.");
      return;
    }

    if (Number(packageForm.PackagePrice) < 0) {
      setPackageError("PackagePrice must be positive.");
      return;
    }

    try {
      await api.post("/packages", {
        ...packageForm,
        PackagePrice: Number(packageForm.PackagePrice),
      });
      setPackageMessage("Package added successfully.");
      setPackageForm(initialPackageForm);
      loadPackages();
    } catch (requestError) {
      setPackageError(requestError.response?.data?.message || "Failed to add package.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServiceMessage("");
    setServiceError("");

    if (!form.ServiceDate || !form.PlateNumber || !form.PackageNumber) {
      setServiceError("ServiceDate, PlateNumber, and PackageNumber are required.");
      return;
    }

    try {
      if (editingRecordNumber) {
        await api.put(`/service-packages/${editingRecordNumber}`, {
          ...form,
          PackageNumber: Number(form.PackageNumber),
        });
        setServiceMessage("Service record updated successfully.");
      } else {
        await api.post("/service-packages", {
          ...form,
          PackageNumber: Number(form.PackageNumber),
        });
        setServiceMessage("Service record added successfully.");
      }
      resetForm();
      loadRecords();
    } catch (requestError) {
      setServiceError(requestError.response?.data?.message || "Failed to save service record.");
    }
  }

  function handleEdit(record) {
    setEditingRecordNumber(record.RecordNumber);
    setForm({
      ServiceDate: record.ServiceDate?.slice(0, 10) || "",
      PlateNumber: record.PlateNumber,
      PackageNumber: String(record.PackageNumber),
    });
    setServiceMessage("");
    setServiceError("");
  }

  async function handleDelete(recordNumber) {
    setServiceMessage("");
    setServiceError("");

    try {
      await api.delete(`/service-packages/${recordNumber}`);
      setServiceMessage("Service record deleted successfully.");
      if (editingRecordNumber === recordNumber) {
        resetForm();
      }
      loadRecords();
    } catch (requestError) {
      setServiceError(requestError.response?.data?.message || "Failed to delete service record.");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Service Package</h2>

      <section className="space-y-4">
        <h3 className="text-lg font-semibold">Packages</h3>

        <form onSubmit={handlePackageSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm text-slate-700">PackageName</label>
            <input
              type="text"
              value={packageForm.PackageName}
              onChange={(event) => setPackageForm({ ...packageForm, PackageName: event.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-700">PackageDescription</label>
            <input
              type="text"
              value={packageForm.PackageDescription}
              onChange={(event) => setPackageForm({ ...packageForm, PackageDescription: event.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-700">PackagePrice</label>
            <input
              type="number"
              min="0"
              value={packageForm.PackagePrice}
              onChange={(event) => setPackageForm({ ...packageForm, PackagePrice: event.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            />
          </div>

          <div className="md:col-span-3">
            <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
              Add Package
            </button>
          </div>

          {packageMessage ? <p className="md:col-span-3 text-sm text-green-700">{packageMessage}</p> : null}
          {packageError ? <p className="md:col-span-3 text-sm text-red-600">{packageError}</p> : null}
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
      </section>

      <section className="space-y-4">
        <h3 className="text-lg font-semibold">Service Records</h3>

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm text-slate-700">ServiceDate</label>
          <input
            type="date"
            value={form.ServiceDate}
            onChange={(event) => setForm({ ...form, ServiceDate: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-700">PlateNumber</label>
          <input
            type="text"
            value={form.PlateNumber}
            onChange={(event) => setForm({ ...form, PlateNumber: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-700">PackageNumber</label>
          <select
            value={form.PackageNumber}
            onChange={(event) => setForm({ ...form, PackageNumber: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          >
            <option value="">Select package</option>
            {packages.map((pkg) => (
              <option key={pkg.PackageNumber} value={pkg.PackageNumber}>
                {pkg.PackageNumber} - {pkg.PackageName}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex flex-wrap gap-2">
          <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
            {editingRecordNumber ? "Update Service Record" : "Add Service Record"}
          </button>
          {editingRecordNumber ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-700"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {serviceMessage ? <p className="md:col-span-3 text-sm text-green-700">{serviceMessage}</p> : null}
        {serviceError ? <p className="md:col-span-3 text-sm text-red-600">{serviceError}</p> : null}
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full border-collapse">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-200 px-3 py-2 text-left">RecordNumber</th>
              <th className="border border-slate-200 px-3 py-2 text-left">ServiceDate</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PlateNumber</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PackageName</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PackagePrice</th>
              <th className="border border-slate-200 px-3 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td className="border border-slate-200 px-3 py-3 text-center" colSpan={6}>
                  No service records found.
                </td>
              </tr>
            ) : (
              records.map((record) => (
                <tr key={record.RecordNumber}>
                  <td className="border border-slate-200 px-3 py-2">{record.RecordNumber}</td>
                  <td className="border border-slate-200 px-3 py-2">{record.ServiceDate?.slice(0, 10)}</td>
                  <td className="border border-slate-200 px-3 py-2">{record.PlateNumber}</td>
                  <td className="border border-slate-200 px-3 py-2">{record.PackageName}</td>
                  <td className="border border-slate-200 px-3 py-2">{record.PackagePrice}</td>
                  <td className="border border-slate-200 px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(record)}
                        className="rounded border border-slate-300 px-2 py-1 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(record.RecordNumber)}
                        className="rounded bg-red-600 px-2 py-1 text-sm text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </section>
    </div>
  );
}

export default ServicePackagePage;
