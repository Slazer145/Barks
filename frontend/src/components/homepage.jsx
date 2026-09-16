import Posts from "./barks.jsx";

export default function HomePage() {
  return (
    <div className="home-container">
      {/* Top Header */}
      <header className="home-header">
        <h2 className="header-title">Home</h2>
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
          />
          <div className="compose-actions">
            <button className="post-btn">Post</button>
          </div>
        </div>
      </div>

      <div className="feed-section">
        <Posts />
      </div>
    </div>
  );
}
