import { useEffect, useState } from "react";
import { getProfile } from "../api/api.jsx";

const formatDate = (dateString) => {
  const options = { month: "short", day: "numeric" };
  return new Intl.DateTimeFormat("en-US", options).format(new Date(dateString));
};

export default function ProfilePage() {
  const [userData, setUserData] = useState({});

  async function getProfileData() {
    setUserData(
      await getProfile({ username: localStorage.getItem("username") }),
    );

    console.log(userData);
  }
  useEffect(() => {
    getProfileData();
    console.log(userData);
  }, []);

  return (
    <div className="profile-container">
      {/* Top Header (Sticky) */}
      <header className="profile-header">
        <div className="back-button">
          <svg viewBox="0 0 24 24" className="back-icon">
            <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z" />
          </svg>
        </div>
        <div className="header-info">
          <h2 className="header-name">{userData.data.user.name}</h2>
          <span className="header-posts-count">
            {userData.data.user.postsCount} posts
          </span>
        </div>
      </header>

      {/* Hero Section (Banner & Avatar) */}
      <div className="hero-section">
        <div className="profile-banner"></div>
        <div className="profile-avatar-row">
          <div className="profile-avatar"></div>
          <button className="edit-profile-btn">Edit profile</button>
        </div>
      </div>

      {/* Profile Details */}
      <div className="profile-details">
        <h1 className="profile-name">{userData.data.user.name}</h1>
        <h2 className="profile-handle">
          {formatDate(userData.data.user.created_at)}
        </h2>

        <p className="profile-bio">{userData.data.user.bio}</p>

        <div className="profile-meta">
          <svg viewBox="0 0 24 24" className="meta-icon">
            <path d="M7 4V3h2v1h6V3h2v1h1.5C19.88 4 21 5.12 21 6.5v12c0 1.38-1.12 2.5-2.5 2.5h-13C4.12 21 3 19.88 3 18.5v-12C3 5.12 4.12 4 5.5 4H7zm0 2H5.5c-.27 0-.5.22-.5.5v12c0 .28.23.5.5.5h13c.28 0 .5-.22.5-.5v-12c0-.28-.22-.5-.5-.5H17v1h-2V6H9v1H7V6zm0 6h2v-2H7v2zm0 4h2v-2H7v2zm4-4h2v-2h-2v2zm0 4h2v-2h-2v2zm4-4h2v-2h-2v2z" />
          </svg>
          <span>{userData.data.user.joinDate}</span>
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
    </div>
  );
}
