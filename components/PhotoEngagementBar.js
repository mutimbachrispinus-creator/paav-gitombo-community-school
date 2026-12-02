'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const LIKED_STORAGE_KEY = 'paav_pictorial_likes_v1';
const COMMENT_ROLES = [
  'Visitor',
  'Parent / Guardian',
  'Partner / Donor',
  'Alumni',
  'Community Member',
  'Student',
  'Staff / Teacher'
];

let sharedFetchPromise = null;
let sharedFetchTime = 0;

function fetchAllEngagementShared() {
  const now = Date.now();
  if (!sharedFetchPromise || now - sharedFetchTime > 1500) {
    sharedFetchTime = now;
    sharedFetchPromise = fetch('/api/pictorial/engage?all=1', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null);
  }
  return sharedFetchPromise;
}

function formatCommentDate(raw) {
  if (!raw) return 'Just now';
  const normalized = String(raw).includes('T') ? String(raw) : String(raw).replace(' ', 'T');
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10);
  return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function PhotoEngagementBar({
  photoKey,
  image,
  title = 'PAAV-Gitombo Campus Moment',
  caption = '',
  category = '',
  donateHref = '',
  dark = false,
  compact = false,
  initialLikes = 0,
  initialComments = []
}) {
  const router = useRouter();
  const resolvedKey = String(photoKey || image || title || '').trim();
  const resolvedDonateHref = donateHref || `/donate?source=pic&topic=${encodeURIComponent(title || category || 'Campus Ministry')}`;

  const [mounted, setMounted] = useState(false);
  const [likesCount, setLikesCount] = useState(Math.max(0, Number(initialLikes || 0)));
  const [isLiked, setIsLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [comments, setComments] = useState(Array.isArray(initialComments) ? initialComments : []);
  const [modalOpen, setModalOpen] = useState(false);

  const [commentName, setCommentName] = useState('');
  const [commentRole, setCommentRole] = useState('Visitor');
  const [commentBody, setCommentBody] = useState('');
  const [commentHoney, setCommentHoney] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentFeedback, setCommentFeedback] = useState(null);
  const commentInputRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    if (!resolvedKey) return undefined;

    try {
      const saved = window.localStorage.getItem(LIKED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed[resolvedKey]) {
          setIsLiked(true);
        }
      }
    } catch {}

    let active = true;
    fetchAllEngagementShared().then(data => {
      if (!active || !data?.ok) return;
      if (data.likes && typeof data.likes[resolvedKey] === 'number') {
        setLikesCount(Math.max(0, data.likes[resolvedKey]));
      }
      if (data.comments && Array.isArray(data.comments[resolvedKey])) {
        setComments(data.comments[resolvedKey]);
      }
    });

    const onSync = ev => {
      const d = ev?.detail;
      if (!d || d.photoKey !== resolvedKey) return;
      if (typeof d.likes_count === 'number') setLikesCount(Math.max(0, d.likes_count));
      if (Array.isArray(d.comments)) setComments(d.comments);
    };
    window.addEventListener('paav-pic-engage-sync', onSync);
    return () => {
      active = false;
      window.removeEventListener('paav-pic-engage-sync', onSync);
    };
  }, [resolvedKey]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = e => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => {
      commentInputRef.current?.focus();
    }, 80);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [modalOpen]);

  const handleToggleLike = async e => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!resolvedKey || likeBusy) return;

    const delta = isLiked ? -1 : 1;
    const prevLiked = isLiked;
    const prevCount = likesCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + delta);

    setLikeBusy(true);
    setIsLiked(nextLiked);
    setLikesCount(nextCount);

    try {
      const saved = window.localStorage.getItem(LIKED_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : {};
      if (nextLiked) parsed[resolvedKey] = true;
      else delete parsed[resolvedKey];
      window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(parsed));
    } catch {}

    try {
      const res = await fetch('/api/pictorial/engage', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'like',
          photoKey: resolvedKey,
          photoTitle: title || category || '',
          delta
        })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        const finalCount = Math.max(0, Number(data.likes_count || 0));
        setLikesCount(finalCount);
        sharedFetchTime = 0;
        window.dispatchEvent(new CustomEvent('paav-pic-engage-sync', { detail: { photoKey: resolvedKey, likes_count: finalCount } }));
        try { router.refresh(); } catch {}
      } else {
        setIsLiked(prevLiked);
        setLikesCount(prevCount);
      }
    } catch {
      setIsLiked(prevLiked);
      setLikesCount(prevCount);
    } finally {
      setLikeBusy(false);
    }
  };

  const handlePostComment = async e => {
    e.preventDefault();
    if (!resolvedKey || commentSubmitting) return;
    const cleanName = commentName.trim();
    const cleanText = commentBody.trim();
    if (cleanName.length < 2) {
      setCommentFeedback({ ok: false, message: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (cleanText.length < 2) {
      setCommentFeedback({ ok: false, message: 'Please write a comment before posting.' });
      return;
    }

    setCommentSubmitting(true);
    setCommentFeedback(null);

    try {
      const res = await fetch('/api/pictorial/engage', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'comment',
          photoKey: resolvedKey,
          photoTitle: title || category || 'Campus Photo',
          authorName: cleanName,
          authorRole: commentRole,
          comment: cleanText,
          website: commentHoney
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setCommentFeedback({ ok: false, message: data?.error || 'Could not post comment. Please try again.' });
      } else {
        if (Array.isArray(data.comments)) {
          setComments(data.comments);
          sharedFetchTime = 0;
          window.dispatchEvent(new CustomEvent('paav-pic-engage-sync', { detail: { photoKey: resolvedKey, comments: data.comments } }));
        }
        setCommentBody('');
        setCommentFeedback({ ok: true, message: 'Thank you! Your comment has been posted.' });
        try { router.refresh(); } catch {}
      }
    } catch {
      setCommentFeedback({ ok: false, message: 'Network error while posting comment. Please try again.' });
    } finally {
      setCommentSubmitting(false);
    }
  };

  return (
    <>
      <div
        className={`pictorial-card-actions ${dark ? 'is-dark-bar' : ''} ${compact ? 'is-compact-bar' : ''}`}
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          aria-pressed={isLiked}
          aria-label={isLiked ? `Unlike ${title} (${likesCount} likes)` : `Like ${title} (${likesCount} likes)`}
          className={`pictorial-action-btn ${isLiked ? 'is-liked' : ''}`}
        >
          <i className={isLiked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
          <span>{isLiked ? 'Liked' : 'Like'}</span>
          <span className="pictorial-count-pill">{likesCount}</span>
        </button>

        <button
          type="button"
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            setCommentFeedback(null);
            setModalOpen(true);
          }}
          aria-label={`Comment on ${title} (${comments.length} comments)`}
          className="pictorial-action-btn"
        >
          <i className="fa-regular fa-comment-dots" />
          <span>Comment</span>
          <span className="pictorial-count-pill">{comments.length}</span>
        </button>

        <Link
          href={resolvedDonateHref}
          onClick={e => e.stopPropagation()}
          className="pictorial-donate-btn"
          title="Donate to support our learners & mission"
        >
          <i className="fa-solid fa-hand-holding-heart" />
          <span>Donate</span>
        </Link>
      </div>

      {mounted && modalOpen && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Photo details and comments'}
          onClick={() => setModalOpen(false)}
          className="pictorial-lightbox-backdrop"
        >
          <div onClick={e => e.stopPropagation()} className="pictorial-lightbox-box">
            <div className="pictorial-lightbox-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {category && (
                  <span style={{ background: 'var(--primary-red)', color: '#fff', fontSize: '11px', fontWeight: 800, padding: '3px 10px', borderRadius: '4px', textTransform: 'uppercase' }}>
                    {category}
                  </span>
                )}
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#e2e8f0' }}>{title}</span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close photo dialog"
                className="pictorial-lightbox-close"
              >
                <i className="fa-solid fa-xmark" style={{ marginRight: '5px' }} />
                Close
              </button>
            </div>

            <div className="pictorial-lightbox-body">
              <div className="pictorial-lightbox-media">
                {image && (
                  <img
                    src={image}
                    alt={title}
                    className="pictorial-lightbox-img"
                  />
                )}
              </div>

              <aside className="pictorial-lightbox-sidebar">
                <div className="pictorial-lightbox-details">
                  <h4 className="pictorial-lightbox-title">{title}</h4>
                  {caption && <p className="pictorial-lightbox-caption">{caption}</p>}

                  <div className="pictorial-lightbox-cta-row">
                    <button
                      type="button"
                      onClick={handleToggleLike}
                      aria-pressed={isLiked}
                      className={`pictorial-lightbox-like-btn ${isLiked ? 'is-liked' : ''}`}
                    >
                      <i className={isLiked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                      <span>{isLiked ? 'Liked' : 'Like Photo'}</span>
                      <span className="pictorial-count-pill">{likesCount}</span>
                    </button>

                    <Link href={resolvedDonateHref} className="pictorial-lightbox-donate-btn">
                      <i className="fa-solid fa-hand-holding-heart" />
                      <span>Donate &amp; Support</span>
                    </Link>
                  </div>
                </div>

                <div className="pictorial-comments-section">
                  <div className="pictorial-comments-heading">
                    <span>
                      <i className="fa-regular fa-comments" style={{ color: 'var(--gold-accent)', marginRight: '7px' }} />
                      Comments ({comments.length})
                    </span>
                    <small>Share encouragement or feedback</small>
                  </div>

                  <form onSubmit={handlePostComment} className="pictorial-comment-form">
                    <div className="pictorial-comment-form-row">
                      <input
                        ref={commentInputRef}
                        type="text"
                        value={commentName}
                        onChange={e => setCommentName(e.target.value)}
                        placeholder="Your name *"
                        maxLength={80}
                        required
                        aria-label="Your name"
                        className="pictorial-comment-input"
                      />
                      <select
                        value={commentRole}
                        onChange={e => setCommentRole(e.target.value)}
                        aria-label="Your role"
                        className="pictorial-comment-select"
                      >
                        {COMMENT_ROLES.map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      value={commentBody}
                      onChange={e => setCommentBody(e.target.value)}
                      placeholder="Write a comment or word of encouragement about this picture..."
                      rows={2}
                      maxLength={600}
                      required
                      aria-label="Write a comment"
                      className="pictorial-comment-textarea"
                    />
                    <input
                      type="text"
                      name="website"
                      value={commentHoney}
                      onChange={e => setCommentHoney(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      style={{ display: 'none' }}
                      aria-hidden="true"
                    />

                    {commentFeedback && (
                      <div className={`pictorial-comment-alert ${commentFeedback.ok ? 'is-ok' : 'is-err'}`}>
                        <i className={`fa-solid ${commentFeedback.ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}`} />
                        <span>{commentFeedback.message}</span>
                      </div>
                    )}

                    <button type="submit" disabled={commentSubmitting} className="pictorial-comment-submit">
                      <i className={`fa-solid ${commentSubmitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} />
                      <span>{commentSubmitting ? 'Posting...' : 'Post Comment'}</span>
                    </button>
                  </form>

                  <div className="pictorial-comments-list">
                    {comments.length === 0 ? (
                      <div className="pictorial-comments-empty">
                        <i className="fa-regular fa-message" />
                        <p>No comments yet. Be the first to share a note on this moment!</p>
                      </div>
                    ) : (
                      comments.map(c => (
                        <div key={c.id} className="pictorial-comment-item">
                          <div className="pictorial-comment-meta">
                            <div className="pictorial-comment-author">
                              <span className="pictorial-comment-avatar" aria-hidden="true">
                                {String(c.author_name || 'C').slice(0, 1).toUpperCase()}
                              </span>
                              <strong>{c.author_name}</strong>
                              <span className="pictorial-comment-role">{c.author_role || 'Visitor'}</span>
                            </div>
                            <time className="pictorial-comment-date">{formatCommentDate(c.created_at)}</time>
                          </div>
                          <p className="pictorial-comment-text">{c.comment}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
