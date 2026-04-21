import axios from "axios";

const api = axios.create({ baseURL: "https://fakestoreapi.com/products" });

export const getProducts = () => api.get("/").then((r) => r.data);

export const getProduct = (id) => api.get(`/${id}`).then((r) => r.data);

export const createProduct = (data) => api.post("/", data).then((r) => r.data);

export const updateProduct = (id, data) => api.put(`/${id}`, data).then((r) => r.data);

export const deleteProduct = (id) => api.delete(`/${id}`).then((r) => r.data);
