import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

//Getting barks in the homepage
export function viewPosts() {
  return api.get("/bark");
}

//Posting barks in the db
export function createPost({ id, post }) {
  console.log({ id, post });
  return api.post("/bark", { id, post });
}

//Getting a specific bark comments
export function barkComment(bark_id) {
  return api.get(`/bark/${bark_id}/comments`);
}

//Adding a comment
export function addComment({ user_id, bark_id, parent_comment_id, context }) {
  return api.post("/bark/comment/post", {
    user_id,
    bark_id,
    parent_comment_id,
    context,
  });
}

//Giving like
export function addLike({ user_id, bark_id }) {
  return api.post("/bark/liked", { user_id, bark_id });
}

//Deleting like
export function deleteLike({ user_id, bark_id }) {
  return api.delete("/bark/unliked", { data: { user_id, bark_id } });
}

//Getting the barks user liked
export function getLikes(user_id) {
  return api.get(`/bark/${user_id}/likes`);
}

//Editing comment
export function editComment({ content, comment_id }) {
  return api.patch({ content, comment_id });
}

//Deleting comment
export function deleteComment({ comment_id }) {
  return api.delete({ comment_id });
}

//Getting user profile data
export function getProfile({ username }) {
  return api.get(`/users/${username}`);
}

//Creating account
export function submitRegistration(formData) {
  return api.post("/auth/register", formData);
}

//Checking login
export function checkLogin(formData) {
  return api.post("/auth/login", formData);
}

//Editing profile
export function editProfile({ name, username, bio, id }) {
  return api.patch(`/profile/${id}/update`, { name, username, bio, id });
}
