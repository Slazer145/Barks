import { useEffect, useState } from "react";
import Posts from "./barks.jsx";
import ProfilePage from "./profile.jsx";
import { useNavigate } from "react-router-dom";
import { createPost } from "../api/api.jsx";

export default function HomePage() {
  const navigate = useNavigate();

  const [bark, setBark] = useState("");
  const [postRefresh, setPostRefresh] = useState(0);
  const userId = localStorage.getItem("userId");
  const username = localStorage.getItem("username");

  const currentUser = {
    name: localStorage.getItem("name"),
  };

  useEffect(() => {
    const isLoggedIn = userId ? true : false;
    if (!isLoggedIn) navigate("/login");
  }, []);

  async function submitPost() {
    try {
      console.log({
        id: userId,
        post: bark,
      });
      const barkPost = await createPost({
        id: userId,
        post: bark,
      });
      setBark("");
      setPostRefresh(postRefresh++);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="home-container">
      {/* Top Header */}
      <header className="home-header">
        <div className="header-top">
          <h2 className="header-title">Home</h2>

          {/* NEW: User Menu Section */}
          <div className="header-user-menu">
            <span
              className="user-name"
              onClick={() => navigate(`/profile/${username}`)}
            >
              {currentUser.name}
            </span>
            <div
              className="avatar-placeholder-small"
              onClick={() => navigate(`/profile/${username}`)}
            ></div>
            <button
              className="sign-out-btn"
              onClick={() => {
                localStorage.removeItem("userId");
                localStorage.removeItem("userToken");
                localStorage.removeItem("name");
                navigate("/login");
              }}
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="header-tabs">
          <div className="tab active">For you</div>
          <div className="tab">Following</div>
        </div>
      </header>

      {/* Compose New Bark Section */}
      <div className="compose-section">
        <div className="avatar-placeholder"></div>
        <div className="compose-body">
          <input
            type="text"
            placeholder="What is happening?!"
            className="compose-input"
            value={bark}
            onChange={(e) => setBark(e.target.value)}
          />
          <div className="compose-actions">
            <button className="post-btn" onClick={() => submitPost()}>
              Post
            </button>
          </div>
        </div>
      </div>

      <div className="feed-section">
        <Posts postRefresh={postRefresh} />
      </div>
    </div>
  );
}
