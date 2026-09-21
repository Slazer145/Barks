import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

export function checkLogin(formData) {
  return api.post("/auth/login", formData);
}

export function viewPosts() {
  return api.get("/bark");
}

export function getProfile({ username }) {
  return api.get(`/users/${username}`);
}

export function createPost({ id, post }) {
  console.log({ id, post });
  return api.post("/bark", { id, post });
}

export function submitRegistration(formData) {
  return api.post("/auth/register", formData);
}
