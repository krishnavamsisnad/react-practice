import { useFormik } from "formik";
import { useState } from "react";
import * as Yup from "yup";
import axios from "axios"; // axios imported directly at component level

// Single axios instance used for all API calls
const api = axios.create({ baseURL: "https://fakestoreapi.com/products" });

const validationSchema = Yup.object({
  title: Yup.string().min(3, "Title must be at least 3 characters").required("Title is required"),
  price: Yup.number().typeError("Price must be a number").positive("Price must be greater than 0").required("Price is required"),
  description: Yup.string().min(10, "Description must be at least 10 characters").required("Description is required"),
  category: Yup.string().required("Category is required"),
  image: Yup.string().url("Must be a valid URL").required("Image URL is required"),
});

const initialValues = { title: "", price: "", description: "", category: "", image: "" };

export default function Products() {
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);   // stores error message if API call fails
  const [loading, setLoading] = useState(false); // shows loading state during API call
  const [editId, setEditId] = useState("");

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: () => {},
  });

  // Helper to reset error and set loading before every API call
  const startCall = () => { setError(null); setLoading(true); };
  // Helper to stop loading after every API call
  const endCall = () => setLoading(false);

  // ─── GET ALL ───────────────────────────────────────────────
  const handleGetAll = async () => {
    startCall();
    try {
      // try: attempt the API call
      const res = await api.get("/");
      setResponse(res.data); // res.data contains the actual response from axios
    } catch (err) {
      // catch: runs only if the API call fails
      // err.message contains the error description
      setError(err.message);
    } finally {
      // finally: always runs whether success or failure
      endCall();
    }
  };

  // ─── GET ONE ───────────────────────────────────────────────
  const handleGetOne = async () => {
    startCall();
    try {
      const res = await api.get(`/${editId || 1}`);
      setResponse(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      endCall();
    }
  };

  // ─── POST (CREATE) ─────────────────────────────────────────
  const handleCreate = async () => {
    // Validate form before making API call
    const errors = await formik.validateForm();
    formik.setTouched({ title: true, price: true, description: true, category: true, image: true });
    if (Object.keys(errors).length > 0) return;

    startCall();
    try {
      // formik.values = { title: "...", price: "...", ... }
      const res = await api.post("/", formik.values);
      setResponse(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      endCall();
    }
  };

  // ─── PUT (UPDATE) ──────────────────────────────────────────
  const handleUpdate = async () => {
    const errors = await formik.validateForm();
    formik.setTouched({ title: true, price: true, description: true, category: true, image: true });
    if (Object.keys(errors).length > 0) return;

    startCall();
    try {
      const res = await api.put(`/${editId || 1}`, formik.values);
      setResponse(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      endCall();
    }
  };

  // ─── DELETE ────────────────────────────────────────────────
  const handleDelete = async () => {
    startCall();
    try {
      const res = await api.delete(`/${editId || 1}`);
      setResponse(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      endCall();
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h2>Fake Store API - CRUD</h2>

      {/* Product ID input */}
      <div style={{ marginBottom: 12 }}>
        <input
          placeholder="Product ID (for GET One / PUT / DELETE)"
          value={editId}
          onChange={(e) => setEditId(e.target.value)}
          style={{ padding: 6, width: 260 }}
        />
      </div>

      {/* Form fields */}
      <form onSubmit={formik.handleSubmit}>
        {Object.keys(initialValues).map((fieldName) => (
          <div key={fieldName} style={{ marginBottom: 8 }}>
            <input
              name={fieldName}
              placeholder={fieldName}
              value={formik.values[fieldName]}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              style={{
                padding: 6, width: 260, borderRadius: 4, borderWidth: 1, borderStyle: "solid",
                borderColor: formik.touched[fieldName] && formik.errors[fieldName] ? "red" : "#ccc",
              }}
            />
            {formik.touched[fieldName] && formik.errors[fieldName] && (
              <div style={{ color: "red", fontSize: 12, marginTop: 2 }}>
                {formik.errors[fieldName]}
              </div>
            )}
          </div>
        ))}

        {/* Buttons */}
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button type="button" onClick={handleGetAll} style={btn("blue")}>GET All</button>
          <button type="button" onClick={handleGetOne} style={btn("teal")}>GET One</button>
          <button type="button" onClick={handleCreate} style={btn("green")}>POST</button>
          <button type="button" onClick={handleUpdate} style={btn("orange")}>PUT</button>
          <button type="button" onClick={handleDelete} style={btn("red")}>DELETE</button>
        </div>
      </form>

      {/* Loading indicator */}
      {loading && <p style={{ color: "gray", marginTop: 12 }}>Loading...</p>}

      {/* Error message — shown when catch block catches an error */}
      {error && (
        <div style={{ background: "#ffe0e0", color: "red", padding: 10, marginTop: 12, borderRadius: 4 }}>
          ❌ Error: {error}
        </div>
      )}

      {/* Product cards */}
      {!loading && response && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 20 }}>
          {(Array.isArray(response) ? response : [response]).map((product) => (
            <div key={product.id} style={{
              border: "1px solid #ddd", borderRadius: 8, padding: 12,
              width: 180, boxShadow: "0 2px 6px rgba(0,0,0,0.1)", textAlign: "center",
            }}>
              <img src={product.image} alt={product.title}
                style={{ width: 100, height: 100, objectFit: "contain" }} />
              <p style={{ fontSize: 13, fontWeight: "bold", margin: "8px 0 4px",
                overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                {product.title}
              </p>
              <p style={{ fontSize: 11, color: "gray", margin: "2px 0" }}>{product.category}</p>
              <p style={{ fontSize: 14, color: "green", fontWeight: "bold", margin: "4px 0" }}>${product.price}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const btn = (color) => ({
  background: color, color: "#fff", border: "none",
  padding: "8px 14px", cursor: "pointer", borderRadius: 4,
});
