import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

export async function checkLogin(formData) {
  return api.post("/auth/login", formData);
}

export async function viewPosts() {
  return api.get("/");
}

export async function submitRegistration(formData) {
  return api.post("/auth/register", formData);
}
