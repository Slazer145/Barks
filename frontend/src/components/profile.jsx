import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProfile, editProfile } from "../api/api.jsx";

const formatDate = (dateString) => {
  const options = { month: "short", day: "numeric" };
  return new Intl.DateTimeFormat("en-US", options).format(new Date(dateString));
};

export default function ProfilePage() {
  const { username } = useParams();
  const [userData, setUserData] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [tempdata, setTempData] = useState(null);

  const navigate = useNavigate();

  async function getProfileData() {
    const data = await getProfile({ username });
    setUserData(data.data.user);
    setTempData(data.data.user);
  }

  async function handleOpenModal() {
    setTempData(userData);
    setEditModal(true);
  }

  async function handleCloseModal() {
    setEditModal(null);
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    try {
      await editProfile({
        name: tempdata.name,
        username: tempdata.username,
        bio: tempdata.bio,
        id: tempdata.id,
      });
      setUserData(tempdata);
      if (localStorage.getItem("username") === username) {
        localStorage.setItem("username", tempdata.username);
        localStorage.setItem("name", tempdata.name);
      }
      handleCloseModal();
      if (tempdata.username !== username) {
        navigate(`/profile/${tempdata.username}`);
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  }

  useEffect(() => {
    getProfileData();
  }, []);

  if (!userData) {
    return (
      <div style={{ color: "#fff", textAlign: "center", padding: "40px" }}>
        Loading profile...
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* Top Header (Sticky) */}
      <header className="profile-header">
        <div className="back-button" onClick={() => navigate("/")}>
          <svg viewBox="0 0 24 24" className="back-icon">
            <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z" />
          </svg>
        </div>
        <div className="header-info">
          <h2 className="header-name">{userData.name}</h2>
          <span className="header-posts-count">
            {userData.postsCount} posts
          </span>
        </div>
      </header>

      {/* Hero Section (Banner & Avatar) */}
      <div className="hero-section">
        <div className="profile-banner"></div>
        <div className="profile-avatar-row">
          <div className="profile-avatar"></div>
          {localStorage.getItem("username") === username && (
            <button
              className="edit-profile-btn"
              onClick={() => handleOpenModal()}
            >
              Edit profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Details */}
      <div className="profile-details">
        <h1 className="profile-name">{userData.name}</h1>
        <p className="bark-handle">@{userData.username}</p>
        <h2 className="profile-handle">{formatDate(userData.created_at)}</h2>

        <p className="profile-bio">{userData.bio}</p>

        <div className="profile-meta">
          <svg viewBox="0 0 24 24" className="meta-icon">
            <path d="M7 4V3h2v1h6V3h2v1h1.5C19.88 4 21 5.12 21 6.5v12c0 1.38-1.12 2.5-2.5 2.5h-13C4.12 21 3 19.88 3 18.5v-12C3 5.12 4.12 4 5.5 4H7zm0 2H5.5c-.27 0-.5.22-.5.5v12c0 .28.23.5.5.5h13c.28 0 .5-.22.5-.5v-12c0-.28-.22-.5-.5-.5H17v1h-2V6H9v1H7V6zm0 6h2v-2H7v2zm0 4h2v-2H7v2zm4-4h2v-2h-2v2zm0 4h2v-2h-2v2zm4-4h2v-2h-2v2z" />
          </svg>
          <span>{userData.joinDate}</span>
        </div>

        <div className="profile-stats">
          <div className="stat">
            <span className="stat-count">245 - fixed </span>
            <span className="stat-label">Following</span>
          </div>
          <div className="stat">
            <span className="stat-count">1042 - fixed </span>
            <span className="stat-label">Followers</span>
          </div>
        </div>
      </div>
      {editModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <button className="close-modal-btn" onClick={handleCloseModal}>
                ×
              </button>
              <h3>Profile</h3>
            </div>
            <form
              className="auth-form"
              style={{ padding: "16px" }}
              onSubmit={handleEditSubmit}
            >
              <div className="input-group">
                <input
                  type="text"
                  placeholder={tempdata?.name || "Name"}
                  value={tempdata?.name ?? ""}
                  onChange={(e) =>
                    setTempData({ ...tempdata, name: e.target.value })
                  }
                />
              </div>
              <div className="input-group">
                <input
                  type="text"
                  placeholder={tempdata?.username || "Username"}
                  value={tempdata?.username ?? ""}
                  onChange={(e) =>
                    setTempData({ ...tempdata, username: e.target.value })
                  }
                />
              </div>
              <div className="input-group">
                <input
                  type="text"
                  placeholder={tempdata?.bio || "Bio"}
                  value={tempdata?.bio ?? ""}
                  onChange={(e) =>
                    setTempData({ ...tempdata, bio: e.target.value })
                  }
                />
              </div>
              <button type="submit" className="auth-submit-btn">
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
