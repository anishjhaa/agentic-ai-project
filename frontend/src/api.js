
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL || "https://automateai-wb4n.onrender.com",
  withCredentials: true,
});

export default api;