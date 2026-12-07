import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  viewPosts,
  barkComment,
  addComment,
  addLike,
  deleteLike,
  getLikes,
  editComment,
  deleteComment,
} from "../api/api";

export default function Posts() {
  const [barks, setBarks] = useState([]);
  const [likesData, setLikesData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchPosts() {
      const posts = await viewPosts();
      setBarks(posts.data.data);
      const likes = await getLikes(localStorage.getItem("userId"));
      setLikesData(likes.data.likes);
    }
    fetchPosts();
  }, []);

  const [comments, setComments] = useState([]); //list of comments of a bark
  const [activeBarkPost, setActiveBarkPost] = useState(null); //the selected bark
  const [replyActive, setReplyActive] = useState(true);
  const [newCommentText, setNewCommentText] = useState(""); //reply to a comment's text
  const [replyingToId, setReplyingToId] = useState(null); // Tracks parent_comment_id
  const [nestedReplyText, setNestedReplyText] = useState("");

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");

  function formatDate(dateString) {
    const options = { month: "short", day: "numeric" };
    return new Intl.DateTimeFormat("en-US", options).format(
      new Date(dateString),
    );
  }

  //Opening comment on that specific bark
  async function handleOpenModal(post) {
    setReplyActive(true);
    setActiveBarkPost(post);
    setReplyingToId(null);
    setEditingCommentId(null);
    try {
      const res = await barkComment(post.id);
      setComments(res.data.comments);
      console.log(res.data.comments);
    } catch (err) {
      console.error("Failed to load comments", err);
    }
  }

  const handleCloseModal = () => {
    setActiveBarkPost(null);
    setComments([]);
  };

  // Add top-level comment
  async function handleAddComment(e) {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const payload = {
      bark_id: activeBarkPost.id,
      parent_comment_id: null, // Top-level comment
      content: newCommentText,
      user_id: localStorage.getItem("userId"),
    };

    // TODO: Send payload to your Backend API
    console.log("Sending comment:", payload);

    // Optimistic UI update (simulate backend return)
    const res = await addComment(payload);
    setComments([...comments, res.data.data]);
    setNewCommentText("");
  }

  // Add nested reply to a specific comment
  async function handleAddNestedReply(e, parentId) {
    e.preventDefault();
    if (!nestedReplyText.trim()) return;

    const payload = {
      bark_id: activeBarkPost.id,
      parent_comment_id: parentId, // Linked to parent
      content: nestedReplyText,
      user_id: localStorage.getItem("userId"),
    };

    // TODO: Send payload to your Backend API
    console.log("Sending nested reply:", payload);

    // Optimistic UI update
    const res = await addComment(payload);
    setComments([...comments, res.data.data]);
    setNestedReplyText("");
    setReplyingToId(null);
  }

  // Delete comment / reply
  async function handleDeleteComment(commentId) {
    // TODO: API call to delete
    try {
      const res = await deleteComment({ comment_id: commentId });
      console.json(res);
    } catch (error) {
      console.error(error);
    }
    setComments(
      comments.filter(
        (c) => c.id !== commentId && c.parent_comment_id !== commentId,
      ),
    );
  }

  // Helper to structure comments into nested trees or filtered lists
  const topLevelComments = comments.filter((c) => !c.parent_comment_id);
  function getRepliesFor(parentId) {
    return comments.filter((c) => c.parent_comment_id == parentId);
  }

  async function handleLike(index, bark_id) {
    console.log(likesData.includes(bark_id));
    if (likesData.includes(bark_id) || barks[index].isLiked === true) {
      barks[index].isLiked = false;
      setBarks([...barks]);
      try {
        const res = await deleteLike({
          user_id: localStorage.getItem("userId"),
          bark_id,
        });
      } catch (error) {
        console.error("Cannot unlike bark", error);
      }
    } else {
      barks[index].isLiked = true;
      setBarks([...barks]);
      try {
        const res = await addLike({
          user_id: localStorage.getItem("userId"),
          bark_id,
        });
      } catch (error) {
        console.error("Cannot like bark", error);
      }
    }
    const likes = await getLikes(localStorage.getItem("userId"));
    setLikesData(likes.data.likes);
  }

  if (!barks && !likesData) {
    return (
      <div style={{ color: "#fff", textAlign: "center", padding: "40px" }}>
        Loading profile...
      </div>
    );
  }

  return (
    <>
      {barks.map((bark, index) => {
        return (
          <div key={bark.id}>
            <article className="bark-post" key={bark.id}>
              <div className="avatar-placeholder"></div>

              <div className="bark-content">
                {/* User Info & Time */}
                <div
                  className="bark-meta"
                  onClick={() => navigate(`/profile/${bark.username}`)}
                >
                  <span className="bark-name">{bark.name}</span>
                  <span className="bark-handle">@{bark.username}</span>
                  <span className="bark-dot">·</span>
                  <span className="bark-time">
                    {formatDate(bark.created_at)}
                  </span>
                </div>

                {/* Post Text */}
                <p className="bark-text">{bark.text}</p>

                {/* Post Actions (Likes, Comments) */}
                <div className="bark-actions">
                  <div
                    className="action-group comment-action"
                    onClick={() => handleOpenModal(bark)}
                  >
                    <svg viewBox="0 0 24 24" className="action-icon">
                      <path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z" />
                    </svg>
                    <span>
                      {bark.comments_count > 0 ? bark.comments_count : ""}
                    </span>
                  </div>

                  <div
                    className={`action-group like-action ${bark.isLiked || likesData.includes(bark.id) ? "liked" : ""}`}
                    onClick={() => handleLike(index, bark.id)}
                  >
                    <Heart className="action-icon" />
                    <span>{bark.likes_count > 0 ? bark.likes_count : ""}</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        );
      })}

      {/* --- COMMENTS MODAL --- */}
      {activeBarkPost && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <button className="close-modal-btn" onClick={handleCloseModal}>
                ×
              </button>
              <h3>Bark</h3>
            </div>

            <div className="modal-original-post">
              <div className="avatar-placeholder"></div>
              <div>
                <div className="bark-meta">
                  <span className="bark-name">{activeBarkPost.name}</span>
                  <span className="bark-handle">
                    @{activeBarkPost.username}
                  </span>
                </div>
                <p className="bark-text">{activeBarkPost.text}</p>
              </div>
            </div>

            <div className="comments-list">
              {topLevelComments.length === 0 ? (
                <p className="no-comments">No comments yet.</p>
              ) : (
                topLevelComments.map((comment) => {
                  return (
                    <div key={comment.id} className="comment-thread-group">
                      {/* Parent Comment */}
                      <div className="comment-item">
                        <div className="avatar-placeholder-small"></div>
                        <div className="comment-body">
                          <div className="comment-meta">
                            <span className="bark-name">{comment.name}</span>
                            <span className="bark-handle">
                              @{comment.username}
                            </span>
                          </div>
                          <p className="comment-text">{comment.content}</p>
                          <div className="comment-actions">
                            <button
                              onClick={() => {
                                setReplyActive(false);
                                setReplyingToId(comment.id);
                              }}
                            >
                              Reply
                            </button>
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="delete-btn"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Nested Replies matching parent_comment_id */}
                      {getRepliesFor(comment.id).map((reply) => {
                        return (
                          <div
                            key={reply.id}
                            className="comment-item nested-reply"
                          >
                            <div className="avatar-placeholder-small"></div>
                            <div className="comment-body">
                              <div className="comment-meta">
                                <span className="bark-name">{reply.name}</span>
                                <span className="bark-handle">
                                  @{reply.username}
                                </span>
                              </div>
                              <p className="comment-text">{reply.content}</p>
                              <div className="comment-actions">
                                <button
                                  onClick={() => handleDeleteComment(reply.id)}
                                  className="delete-btn"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Inline Nested Reply Input box */}
                      {replyingToId === comment.id && (
                        <form
                          onSubmit={(e) => handleAddNestedReply(e, comment.id)}
                          className="nested-reply-form"
                        >
                          <input
                            type="text"
                            placeholder="Replying to comment"
                            value={nestedReplyText}
                            onChange={(e) => setNestedReplyText(e.target.value)}
                            className="comment-input"
                          />
                          <button type="submit" className="reply-btn">
                            Reply
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Top-Level Add Comment Form */}
            {replyActive && (
              <form onSubmit={handleAddComment} className="add-comment-form">
                <input
                  type="text"
                  placeholder="Replying to post"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="comment-input"
                />
                <button type="submit" className="reply-btn">
                  Reply
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
