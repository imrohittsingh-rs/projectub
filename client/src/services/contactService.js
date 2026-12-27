import api from "../api/axios.js";

export const submitContactForm = async (formData) => {
  const res = await api.post("/contact", formData);
  return res.data;
};
