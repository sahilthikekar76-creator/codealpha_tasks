import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './PostCard.css';

/* 🔑 SAFE NORMALIZER */
const getUsername = (author) => {
  if (!author) return 'Unknown';
  if (typeof author === 'string') return author;
  if (typeof author === 'object' && author.username) return author.username;
  return 'Unknown';
};

function PostCard({ post, currentUser, onLike, onComment, onDelete, onEdit }) {
  const navigate = useNavigate();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editText, setEditText] = useState(post?.text || '');
  const [isEditing, setIsEditing] = useState(false);

  /* ❤️ LIKE STATE (ID SAFE) */
  const [isLiked, setIsLiked] = useState(
    post?.likes?.some(
      (u) => u === currentUser?._id || u?._id === currentUser?._id
    ) || false
  );

  const authorName = getUsername(post?.author);
  const isOwnPost = currentUser?.username === authorName;

  const formatTime = (date) => {
    if (!date) return '';
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
    return `${Math.floor(diff / 604800)}w`;
  };

  /* ❤️ LIKE */
  const handleLike = async () => {
    if (!currentUser) return navigate('/login');
    setIsLiked((p) => !p);
    await onLike(post._id);
  };

  /* 💬 COMMENT */
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return navigate('/login');
    if (!commentText.trim()) return;
    await onComment(post._id, commentText);
    setCommentText('');
  };

  /* 🗑 DELETE */
  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    await api.delete(`/posts/${post._id}`);
    onDelete?.(post._id);
    setShowMenu(false);
  };

  /* ✏️ EDIT */
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    setIsEditing(true);
    await api.put(`/posts/${post._id}`, { text: editText });
    onEdit?.(post._id, editText);
    setIsEditing(false);
    setShowEditModal(false);
  };

  return (
    <>
      <div className="post-card">
        {/* HEADER */}
        <div className="post-header">
          <div
            className="post-author"
            onClick={() => navigate(`/profile/${authorName}`)}
          >
            <div className="author-avatar">
              {authorName.charAt(0).toUpperCase()}
            </div>
            <span>{authorName}</span>
          </div>

          <button className="post-menu" onClick={() => setShowMenu(!showMenu)}>
            ⋮
          </button>

          {showMenu && (
            <div className="post-menu-dropdown">
              {isOwnPost ? (
                <>
                  <button onClick={() => setShowEditModal(true)}>Edit</button>
                  <button className="delete-btn" onClick={handleDelete}>
                    Delete
                  </button>
                </>
              ) : (
                <button onClick={() => setShowMenu(false)}>Cancel</button>
              )}
            </div>
          )}
        </div>

        {/* IMAGE */}
        {post?.imageUrl && (
          <img
            src={`http://localhost:5000${post.imageUrl}`}
            className="post-image"
            alt="post"
          />
        )}

        {/* ACTIONS */}
        <div className="post-actions">
          <button
            className={`action-btn ${isLiked ? 'liked' : ''}`}
            onClick={handleLike}
          >
            ❤️
          </button>
          <button
            className="action-btn"
            onClick={() => setShowComments(!showComments)}
          >
            💬
          </button>
        </div>

        {/* STATS */}
        <div className="post-stats">
          {post?.likes?.length || 0} likes
        </div>

        {/* TEXT */}
        <div className="post-content">
          <strong>{authorName}</strong> {post?.text || ''}
          <div className="post-time">{formatTime(post?.createdAt)}</div>
        </div>

        {/* COMMENTS (CRASH-PROOF) */}
        {showComments && (
          <div className="comments-list">
            {(post?.comments || [])
              .filter(Boolean)
              .map((c, i) => {
                const commentUser = getUsername(c?.user || c?.username);
                return (
                  <div key={c?._id || i} className="comment">
                    <div className="comment-avatar">
                      {commentUser.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{commentUser}</strong> {c?.text || ''}
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* COMMENT FORM */}
        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
          />
          <button disabled={!commentText.trim()}>Post</button>
        </form>
      </div>

      {/* EDIT MODAL */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Edit Post</h3>
            <form onSubmit={handleEditSubmit}>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />
              <button disabled={isEditing}>
                {isEditing ? 'Saving...' : 'Save'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default PostCard;