import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

export const getBooks = (params) =>
  API.get("/books", { params });

export const getBook = (id) =>
  API.get(`/books/${id}`);

export const addBook = (data) =>
  API.post("/books", data);

export const editBook = (id, data) =>
  API.put(`/books/${id}`, data);

export const deleteBook = (id) =>
  API.delete(`/books/${id}`);

export const issueBook = (data) =>
  API.post("/loans/issue", data);

export const returnBook = (id) =>
  API.put(`/loans/return/${id}`);


export const getLoanHistory = (id) =>
  API.get(`/loans/book/${id}`);


export const getStats = () =>
  API.get("/stats");
