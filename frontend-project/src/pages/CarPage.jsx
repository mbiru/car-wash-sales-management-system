import { useEffect, useState } from "react";
import api from "../config/api";

const initialState = {
  PlateNumber: "",
  CarType: "",
  CarSize: "",
  DriverName: "",
  PhoneNumber: "",
};

function CarPage() {
  const [form, setForm] = useState(initialState);
  const [cars, setCars] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadCars() {
    try {
      const response = await api.get("/cars");
      setCars(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to fetch cars.");
    }
  }

  useEffect(() => {
    loadCars();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const hasEmptyField = Object.values(form).some((value) => !String(value).trim());
    if (hasEmptyField) {
      setError("All fields are required.");
      return;
    }

    try {
      await api.post("/cars", form);
      setMessage("Car added successfully.");
      setForm(initialState);
      loadCars();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to add car.");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Car</h2>

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2">
        {Object.keys(initialState).map((field) => (
          <div key={field}>
            <label className="mb-1 block text-sm text-slate-700">{field}</label>
            <input
              type="text"
              value={form[field]}
              onChange={(event) => setForm({ ...form, [field]: event.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            />
          </div>
        ))}

        <div className="md:col-span-2">
          <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">
            Add Car
          </button>
        </div>

        {message ? <p className="md:col-span-2 text-sm text-green-700">{message}</p> : null}
        {error ? <p className="md:col-span-2 text-sm text-red-600">{error}</p> : null}
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full border-collapse">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-200 px-3 py-2 text-left">PlateNumber</th>
              <th className="border border-slate-200 px-3 py-2 text-left">CarType</th>
              <th className="border border-slate-200 px-3 py-2 text-left">CarSize</th>
              <th className="border border-slate-200 px-3 py-2 text-left">DriverName</th>
              <th className="border border-slate-200 px-3 py-2 text-left">PhoneNumber</th>
            </tr>
          </thead>
          <tbody>
            {cars.length === 0 ? (
              <tr>
                <td className="border border-slate-200 px-3 py-3 text-center" colSpan={5}>
                  No cars found.
                </td>
              </tr>
            ) : (
              cars.map((car) => (
                <tr key={car.PlateNumber}>
                  <td className="border border-slate-200 px-3 py-2">{car.PlateNumber}</td>
                  <td className="border border-slate-200 px-3 py-2">{car.CarType}</td>
                  <td className="border border-slate-200 px-3 py-2">{car.CarSize}</td>
                  <td className="border border-slate-200 px-3 py-2">{car.DriverName}</td>
                  <td className="border border-slate-200 px-3 py-2">{car.PhoneNumber}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CarPage;
