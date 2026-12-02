'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PICTORIAL_CATEGORIES, PICTORIAL_CATEGORY_META } from '@/lib/pictorial';

const SOURCE_LABELS = {
  news: 'Campus News',
  hero: 'Featured Highlight',
  leadership: 'Leadership',
  alumni: 'Alumni',
  learner: 'Student Voice',
  school: 'School',
  video: 'Video Highlight'
};

const COMMENT_ROLES = [
  'Visitor',
  'Parent / Guardian',
  'Partner / Donor',
  'Alumni',
  'Community Member',
  'Student',
  'Staff / Teacher'
];

const LIKED_STORAGE_KEY = 'paav_pictorial_likes_v1';

function getPhotoKey(p) {
  if (!p) return '';
  if (p.photo_key) return String(p.photo_key).trim();
  if (p.id != null && p.id !== '') return String(p.id).trim();
  return String(p.image || '').trim();
}

function formatCommentDate(raw) {
  if (!raw) return 'Just now';
  const normalized = String(raw).includes('T') ? String(raw) : String(raw).replace(' ', 'T');
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10);
  return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function PictorialGallery({
  photos = [],
  schools = [],
  initialCategory = 'All',
  initialSchool = '0',
  compact = false,
  maxCompactItems = 9,
  showSearch = false,
  showCampusFilter = false,
  fullPictorialHref = '/pictorial',
  fullPictorialLabel = 'Explore Full School Pictorial'
}) {
  const validPhotos = useMemo(
    () => (Array.isArray(photos) ? photos.filter(p => p && p.image) : []),
    [photos]
  );

  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState(initialCategory || 'All');
  const [activeSchool, setActiveSchool] = useState(String(initialSchool || '0'));
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  // Persistent Like & Comment state synced with backend
  const [likesByKey, setLikesByKey] = useState({});
  const [likedMap, setLikedMap] = useState({});
  const [likeBusyKey, setLikeBusyKey] = useState('');
  const [commentsByKey, setCommentsByKey] = useState({});

  // Lightbox comment composer state
  const [commentName, setCommentName] = useState('');
  const [commentRole, setCommentRole] = useState('Visitor');
  const [commentBody, setCommentBody] = useState('');
  const [commentHoney, setCommentHoney] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentFeedback, setCommentFeedback] = useState(null);
  const [shouldFocusComment, setShouldFocusComment] = useState(false);
  const commentInputRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(LIKED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setLikedMap(parsed);
        }
      }
    } catch {}

    // Always pull live DB counts & comments on mount so likes/comments stick even across cached navigation
    let active = true;
    fetch('/api/pictorial/engage?all=1', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!active || !data?.ok) return;
        if (data.likes && typeof data.likes === 'object') {
          setLikesByKey(prev => ({ ...prev, ...data.likes }));
        }
        if (data.comments && typeof data.comments === 'object') {
          setCommentsByKey(prev => ({ ...prev, ...data.comments }));
        }
      })
      .catch(() => {});

    const onSync = (ev) => {
      const d = ev?.detail;
      if (!d?.photoKey) return;
      if (typeof d.likes_count === 'number') {
        setLikesByKey(prev => ({ ...prev, [d.photoKey]: Math.max(0, d.likes_count) }));
      }
      if (Array.isArray(d.comments)) {
        setCommentsByKey(prev => ({ ...prev, [d.photoKey]: d.comments }));
      }
    };
    window.addEventListener('paav-pic-engage-sync', onSync);
    return () => {
      active = false;
      window.removeEventListener('paav-pic-engage-sync', onSync);
    };
  }, []);

  useEffect(() => {
    if (initialCategory) setActiveCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialSchool != null) setActiveSchool(String(initialSchool));
  }, [initialSchool]);

  // Initialize counts & comments from server props (only fill missing keys so live client state isn't overwritten)
  useEffect(() => {
    setLikesByKey(prev => {
      const next = { ...prev };
      for (const p of validPhotos) {
        const k = getPhotoKey(p);
        if (k && typeof p.likes_count === 'number' && next[k] == null) {
          next[k] = Math.max(0, p.likes_count);
        }
      }
      return next;
    });
    setCommentsByKey(prev => {
      const next = { ...prev };
      for (const p of validPhotos) {
        const k = getPhotoKey(p);
        if (k && Array.isArray(p.comments) && next[k] == null) {
          next[k] = p.comments;
        }
      }
      return next;
    });
  }, [validPhotos]);

  // Compute category counts after campus & search filtering so counts stay accurate
  const baseFilteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const schId = Number(activeSchool) || 0;

    return validPhotos.filter(p => {
      if (schId > 0 && Number(p.school_id) !== schId) {
        return false;
      }
      if (q) {
        const hay = `${p.title || ''} ${p.caption || ''} ${p.category || ''} ${p.school_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [validPhotos, activeSchool, searchQuery]);

  const categoryTabs = useMemo(() => {
    const counts = {};
    for (const p of baseFilteredPhotos) {
      const c = p.category || 'Campus & Facilities';
      counts[c] = (counts[c] || 0) + 1;
    }

    const extraCategories = Object.keys(counts).filter(c => !PICTORIAL_CATEGORIES.includes(c));
    const allOrdered = [...PICTORIAL_CATEGORIES, ...extraCategories];

    const tabs = allOrdered
      .filter(cat => (!compact ? true : (counts[cat] || 0) > 0 || cat === activeCategory))
      .map(cat => ({
        name: cat,
        count: counts[cat] || 0,
        icon: PICTORIAL_CATEGORY_META[cat]?.icon || 'fa-solid fa-camera',
        badgeBg: PICTORIAL_CATEGORY_META[cat]?.badgeBg || 'rgba(139, 30, 45, 0.92)',
        description: PICTORIAL_CATEGORY_META[cat]?.description || ''
      }));

    return [
      {
        name: 'All',
        count: baseFilteredPhotos.length,
        icon: 'fa-solid fa-layer-group',
        badgeBg: 'var(--primary-navy)',
        description: 'All moments across laboratories, sports pitches, classrooms, meals, and campus events'
      },
      ...tabs
    ];
  }, [baseFilteredPhotos, compact, activeCategory]);

  const filteredPhotos = useMemo(() => {
    if (!activeCategory || activeCategory === 'All') {
      return baseFilteredPhotos;
    }
    return baseFilteredPhotos.filter(p => (p.category || 'Campus & Facilities') === activeCategory);
  }, [baseFilteredPhotos, activeCategory]);

  const displayedPhotos = useMemo(() => {
    if (compact && maxCompactItems > 0) {
      return filteredPhotos.slice(0, maxCompactItems);
    }
    return filteredPhotos;
  }, [filteredPhotos, compact, maxCompactItems]);

  const currentLightboxPhoto = lightboxIndex >= 0 && lightboxIndex < displayedPhotos.length ? displayedPhotos[lightboxIndex] : null;
  const currentLightboxKey = getPhotoKey(currentLightboxPhoto);

  // Lightbox keyboard navigation & body scroll lock
  useEffect(() => {
    if (lightboxIndex < 0) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') {
        setLightboxIndex(-1);
        return;
      }
      const tag = String(e.target?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        setLightboxIndex(prev => (displayedPhotos.length ? (prev + 1) % displayedPhotos.length : -1));
        setCommentFeedback(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex(prev => (displayedPhotos.length ? (prev - 1 + displayedPhotos.length) % displayedPhotos.length : -1));
        setCommentFeedback(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, displayedPhotos.length]);

  // Auto-focus comment field when user clicks "Comment" on a photo card
  useEffect(() => {
    if (currentLightboxPhoto && shouldFocusComment) {
      const t = setTimeout(() => {
        if (commentInputRef.current) {
          commentInputRef.current.focus();
          commentInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        setShouldFocusComment(false);
      }, 80);
      return () => clearTimeout(t);
    }
  }, [currentLightboxPhoto, shouldFocusComment]);

  // Refresh engagement details when opening a photo in lightbox
  useEffect(() => {
    if (!currentLightboxKey) return;
    let cancelled = false;
    fetch(`/api/pictorial/engage?photoKey=${encodeURIComponent(currentLightboxKey)}`, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (cancelled || !data?.ok) return;
        setLikesByKey(prev => ({ ...prev, [currentLightboxKey]: Math.max(0, Number(data.likes_count || 0)) }));
        if (Array.isArray(data.comments)) {
          setCommentsByKey(prev => ({ ...prev, [currentLightboxKey]: data.comments }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentLightboxKey]);

  const handleToggleLike = async (photo, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const key = getPhotoKey(photo);
    if (!key || likeBusyKey === key) return;

    const currentlyLiked = Boolean(likedMap[key]);
    const delta = currentlyLiked ? -1 : 1;
    const baseCount = likesByKey[key] ?? Number(photo.likes_count || 0);
    const optimisticCount = Math.max(0, baseCount + delta);

    const nextLikedMap = { ...likedMap, [key]: !currentlyLiked };
    if (!nextLikedMap[key]) delete nextLikedMap[key];

    setLikeBusyKey(key);
    setLikedMap(nextLikedMap);
    setLikesByKey(prev => ({ ...prev, [key]: optimisticCount }));
    try {
      window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(nextLikedMap));
    } catch {}

    try {
      const res = await fetch('/api/pictorial/engage', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'like',
          photoKey: key,
          photoTitle: photo.title || photo.category || '',
          delta
        })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        const finalCount = Math.max(0, Number(data.likes_count || 0));
        setLikesByKey(prev => ({ ...prev, [key]: finalCount }));
        window.dispatchEvent(new CustomEvent('paav-pic-engage-sync', { detail: { photoKey: key, likes_count: finalCount } }));
        try { router.refresh(); } catch {}
      } else {
        // Revert optimistic update on server failure
        setLikedMap(likedMap);
        setLikesByKey(prev => ({ ...prev, [key]: baseCount }));
        try {
          window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedMap));
        } catch {}
      }
    } catch {
      setLikedMap(likedMap);
      setLikesByKey(prev => ({ ...prev, [key]: baseCount }));
    } finally {
      setLikeBusyKey('');
    }
  };

  const openLightbox = (idx, focusComment = false) => {
    setCommentFeedback(null);
    setShouldFocusComment(Boolean(focusComment));
    setLightboxIndex(idx);
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!currentLightboxPhoto || !currentLightboxKey || commentSubmitting) return;

    const cleanName = commentName.trim();
    const cleanText = commentBody.trim();
    if (cleanName.length < 2) {
      setCommentFeedback({ ok: false, message: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (cleanText.length < 2) {
      setCommentFeedback({ ok: false, message: 'Please write a short comment before posting.' });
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
          photoKey: currentLightboxKey,
          photoTitle: currentLightboxPhoto.title || currentLightboxPhoto.category || 'Campus Moment',
          authorName: cleanName,
          authorRole: commentRole,
          comment: cleanText,
          website: commentHoney
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setCommentFeedback({
          ok: false,
          message: data?.error || 'Could not post comment right now. Please try again.'
        });
      } else {
        if (Array.isArray(data.comments)) {
          setCommentsByKey(prev => ({ ...prev, [currentLightboxKey]: data.comments }));
          window.dispatchEvent(new CustomEvent('paav-pic-engage-sync', { detail: { photoKey: currentLightboxKey, comments: data.comments } }));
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

  const activeMeta = PICTORIAL_CATEGORY_META[activeCategory];
  const currentComments = currentLightboxKey ? (commentsByKey[currentLightboxKey] ?? currentLightboxPhoto?.comments ?? []) : [];
  const currentLikesCount = currentLightboxKey ? (likesByKey[currentLightboxKey] ?? Number(currentLightboxPhoto?.likes_count || 0)) : 0;
  const currentIsLiked = currentLightboxKey ? Boolean(likedMap[currentLightboxKey]) : false;

  return (
    <div>
      {/* SEARCH & CAMPUS FILTER CONTROLS */}
      {(showSearch || (showCampusFilter && schools.length > 0)) && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '18px',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--soft-bg)',
            padding: '14px 16px',
            borderRadius: '8px',
            border: '1px solid #dde2ec'
          }}
        >
          {showSearch && (
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <i
                className="fa-solid fa-magnifying-glass"
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                  fontSize: '13.5px'
                }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setLightboxIndex(-1);
                }}
                placeholder="Search pictorial (e.g. Science lab, football, choir, 4K farm, computer)..."
                aria-label="Search school pictorial photos"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 36px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  background: '#ffffff'
                }}
              />
            </div>
          )}

          {showCampusFilter && schools.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '0 1 auto', flexWrap: 'wrap' }}>
              <label
                htmlFor="pictorial-campus-select"
                style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary-navy)', margin: 0 }}
              >
                <i className="fa-solid fa-school" style={{ color: 'var(--gold-accent)', marginRight: '6px' }} />
                Campus:
              </label>
              <select
                id="pictorial-campus-select"
                value={activeSchool}
                onChange={e => {
                  setActiveSchool(e.target.value);
                  setLightboxIndex(-1);
                }}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: 'var(--primary-navy)'
                }}
              >
                <option value="0">All Campuses &amp; Group</option>
                {schools.map(s => (
                  <option key={s.id} value={String(s.id)}>
                    {String(s.name || '')}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* CATEGORY FILTER TABS */}
      <div
        role="tablist"
        aria-label="Pictorial Categories"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: activeMeta?.description && !compact ? '12px' : '24px'
        }}
      >
        {categoryTabs.map(tab => {
          const isSelected = activeCategory === tab.name;
          return (
            <button
              key={tab.name}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveCategory(tab.name);
                setLightboxIndex(-1);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '8px 14px',
                borderRadius: '999px',
                border: isSelected ? '1px solid var(--primary-red)' : '1px solid #d6dce8',
                background: isSelected ? 'var(--primary-red)' : '#ffffff',
                color: isSelected ? '#ffffff' : 'var(--primary-navy)',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: isSelected ? '0 4px 12px rgba(139,30,45,0.22)' : '0 1px 3px rgba(0,0,0,0.04)',
                transition: 'all 0.18s ease'
              }}
            >
              <i
                className={tab.icon}
                style={{
                  fontSize: '12px',
                  color: isSelected ? '#ffffff' : 'var(--primary-red)'
                }}
              />
              <span>{tab.name === 'All' ? 'All Photos' : tab.name}</span>
              <span
                style={{
                  background: isSelected ? 'rgba(255,255,255,0.22)' : '#eef2f7',
                  color: isSelected ? '#ffffff' : '#475569',
                  padding: '1px 7px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 800
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ACTIVE CATEGORY SUBTITLE ON FULL PICTORIAL PAGE */}
      {!compact && activeMeta?.description && (
        <div
          style={{
            marginBottom: '22px',
            padding: '10px 14px',
            borderRadius: '6px',
            background: '#f8fafc',
            borderLeft: '3px solid var(--gold-accent)',
            fontSize: '13.5px',
            color: '#475569',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <span>
            <strong style={{ color: 'var(--primary-navy)' }}>{activeCategory}:</strong> {activeMeta.description}
          </span>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748b' }}>
            Showing {displayedPhotos.length} {displayedPhotos.length === 1 ? 'photo' : 'photos'}
          </span>
        </div>
      )}

      {/* PHOTO GRID */}
      {displayedPhotos.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '48px 20px',
            background: 'var(--soft-bg)',
            borderRadius: '10px',
            border: '1px dashed #cbd5e1'
          }}
        >
          <i className="fa-regular fa-images" style={{ fontSize: '32px', color: '#94a3b8', marginBottom: '10px' }} />
          <h4 style={{ margin: '0 0 6px', color: 'var(--primary-navy)' }}>No photos match this filter yet</h4>
          <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#64748b' }}>
            New photos uploaded anywhere on the website automatically appear in their matching Pictorial category.
          </p>
          {(activeCategory !== 'All' || activeSchool !== '0' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setActiveSchool('0');
                setSearchQuery('');
              }}
              className="button button-tertiary"
              style={{ padding: '8px 16px', fontSize: '13px' }}
            >
              Reset Filters &amp; View All Photos
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: '22px'
          }}
        >
          {displayedPhotos.map((p, idx) => {
            const cat = p.category || 'Campus & Facilities';
            const meta = PICTORIAL_CATEGORY_META[cat];
            const badgeBg = meta?.badgeBg || 'rgba(139, 30, 45, 0.92)';
            const badgeIcon = meta?.icon || 'fa-solid fa-camera';
            const cleanSchool = p.school_name ? String(p.school_name) : '';
            const sourceLabel = p.source_section && SOURCE_LABELS[p.source_section] ? SOURCE_LABELS[p.source_section] : '';

            const key = getPhotoKey(p);
            const likeCount = likesByKey[key] ?? Number(p.likes_count || 0);
            const isLiked = Boolean(likedMap[key]);
            const commentCount = (commentsByKey[key]?.length ?? Number(p.comments_count || 0));
            const donateHref = `/donate?source=pictorial&topic=${encodeURIComponent(p.title || cat)}`;

            return (
              <article
                key={`${key || idx}-${p.image}`}
                className="pictorial-photo-card"
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid #dde2ec',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}
              >
                {/* IMAGE TRIGGER */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openLightbox(idx, false)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLightbox(idx, false);
                    }
                  }}
                  aria-label={`View ${p.title || cat} photo`}
                  style={{ position: 'relative', height: '235px', overflow: 'hidden', background: '#0f1d3a', cursor: 'pointer' }}
                >
                  <img
                    src={p.image}
                    alt={p.title || p.caption || cat || 'PAAV-Gitombo Pictorial'}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      background: badgeBg,
                      color: '#ffffff',
                      fontSize: '10.5px',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.22)'
                    }}
                  >
                    <i className={badgeIcon} style={{ fontSize: '10px' }} />
                    {cat}
                  </span>

                  <span
                    aria-hidden="true"
                    title="Click to enlarge"
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: 'rgba(15, 29, 58, 0.68)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px'
                    }}
                  >
                    <i className="fa-solid fa-expand" />
                  </span>

                  {(cleanSchool || sourceLabel) && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '10px',
                        left: '12px',
                        right: '12px',
                        display: 'flex',
                        gap: '6px',
                        flexWrap: 'wrap'
                      }}
                    >
                      {cleanSchool && (
                        <span
                          style={{
                            background: 'rgba(15, 29, 58, 0.82)',
                            color: '#ffffff',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '3px'
                          }}
                        >
                          {cleanSchool}
                        </span>
                      )}
                      {sourceLabel && (
                        <span
                          style={{
                            background: 'rgba(255, 255, 255, 0.9)',
                            color: 'var(--primary-navy)',
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '3px'
                          }}
                        >
                          {sourceLabel}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* TITLE & CAPTION */}
                {(p.title || p.caption) && (
                  <div
                    onClick={() => openLightbox(idx, false)}
                    style={{ padding: '15px 18px 12px', flex: 1, display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
                  >
                    {p.title && (
                      <h4 style={{ margin: '0 0 6px', fontSize: '15.5px', color: 'var(--primary-navy)', lineHeight: 1.35 }}>
                        {p.title}
                      </h4>
                    )}
                    {p.caption && (
                      <p style={{ margin: 0, fontSize: '13.5px', color: '#555', lineHeight: 1.55 }}>
                        {p.caption}
                      </p>
                    )}
                  </div>
                )}

                {/* LIKE, COMMENT & DONATE ACTION BAR ON EVERY PICTURE */}
                <div
                  className="pictorial-card-actions"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={e => handleToggleLike(p, e)}
                    aria-pressed={isLiked}
                    aria-label={isLiked ? `Unlike ${p.title || 'photo'} (${likeCount} likes)` : `Like ${p.title || 'photo'} (${likeCount} likes)`}
                    className={`pictorial-action-btn ${isLiked ? 'is-liked' : ''}`}
                  >
                    <i className={isLiked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                    <span>{isLiked ? 'Liked' : 'Like'}</span>
                    <span className="pictorial-count-pill">{likeCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openLightbox(idx, true)}
                    aria-label={`Comment on ${p.title || 'photo'} (${commentCount} comments)`}
                    className="pictorial-action-btn"
                  >
                    <i className="fa-regular fa-comment-dots" />
                    <span>Comment</span>
                    <span className="pictorial-count-pill">{commentCount}</span>
                  </button>

                  <Link
                    href={donateHref}
                    className="pictorial-donate-btn"
                    title="Donate to support our learners & mission"
                  >
                    <i className="fa-solid fa-hand-holding-heart" />
                    <span>Donate</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* COMPACT FOOTER CTA */}
      {compact && validPhotos.length > 0 && (
        <div style={{ marginTop: '28px', textAlign: 'center', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <Link
            href={
              activeCategory && activeCategory !== 'All'
                ? `${fullPictorialHref}?category=${encodeURIComponent(activeCategory)}`
                : fullPictorialHref
            }
            className="button button-gold"
            style={{ padding: '12px 26px', fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <i className="fa-solid fa-images" />
            <span>
              {fullPictorialLabel} ({validPhotos.length} {validPhotos.length === 1 ? 'Photo' : 'Photos'}) &rarr;
            </span>
          </Link>

          <Link
            href="/donate?source=pictorial"
            className="button button-primary"
            style={{ padding: '12px 24px', fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <i className="fa-solid fa-hand-holding-heart" />
            <span>Donate &amp; Support Learners</span>
          </Link>
        </div>
      )}

      {/* INTERACTIVE LIGHTBOX MODAL WITH LIKE, DONATE & COMMENTS (PORTALED TO BODY) */}
      {mounted && currentLightboxPhoto && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentLightboxPhoto.title || 'Photo preview'}
          onClick={() => setLightboxIndex(-1)}
          className="pictorial-lightbox-backdrop"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="pictorial-lightbox-box"
          >
            {/* TOP BAR */}
            <div className="pictorial-lightbox-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    background: PICTORIAL_CATEGORY_META[currentLightboxPhoto.category]?.badgeBg || 'var(--primary-red)',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '4px',
                    textTransform: 'uppercase'
                  }}
                >
                  {currentLightboxPhoto.category || 'Campus & Facilities'}
                </span>
                <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>
                  {lightboxIndex + 1} of {displayedPhotos.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(-1)}
                aria-label="Close photo viewer"
                className="pictorial-lightbox-close"
              >
                <i className="fa-solid fa-xmark" style={{ marginRight: '5px' }} />
                Close
              </button>
            </div>

            {/* SPLIT BODY: PHOTO + ENGAGEMENT / COMMENTS */}
            <div className="pictorial-lightbox-body">
              {/* IMAGE VIEWPORT */}
              <div className="pictorial-lightbox-media">
                <img
                  src={currentLightboxPhoto.image}
                  alt={currentLightboxPhoto.title || currentLightboxPhoto.caption || 'PAAV-Gitombo Pictorial'}
                  className="pictorial-lightbox-img"
                />

                {displayedPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() => {
                        setLightboxIndex(prev => (prev - 1 + displayedPhotos.length) % displayedPhotos.length);
                        setCommentFeedback(null);
                      }}
                      className="pictorial-nav-arrow pictorial-nav-prev"
                    >
                      <i className="fa-solid fa-chevron-left" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => {
                        setLightboxIndex(prev => (prev + 1) % displayedPhotos.length);
                        setCommentFeedback(null);
                      }}
                      className="pictorial-nav-arrow pictorial-nav-next"
                    >
                      <i className="fa-solid fa-chevron-right" />
                    </button>
                  </>
                )}
              </div>

              {/* SIDEBAR: DETAILS, LIKE, DONATE & COMMENTS */}
              <aside className="pictorial-lightbox-sidebar">
                <div className="pictorial-lightbox-details">
                  {currentLightboxPhoto.school_name && (
                    <span className="pictorial-school-chip">
                      <i className="fa-solid fa-school" /> {currentLightboxPhoto.school_name}
                    </span>
                  )}
                  {currentLightboxPhoto.title && (
                    <h4 className="pictorial-lightbox-title">{currentLightboxPhoto.title}</h4>
                  )}
                  {currentLightboxPhoto.caption && (
                    <p className="pictorial-lightbox-caption">{currentLightboxPhoto.caption}</p>
                  )}

                  {/* LIKE & DONATE ROW */}
                  <div className="pictorial-lightbox-cta-row">
                    <button
                      type="button"
                      onClick={e => handleToggleLike(currentLightboxPhoto, e)}
                      aria-pressed={currentIsLiked}
                      className={`pictorial-lightbox-like-btn ${currentIsLiked ? 'is-liked' : ''}`}
                    >
                      <i className={currentIsLiked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                      <span>{currentIsLiked ? 'Liked' : 'Like Photo'}</span>
                      <span className="pictorial-count-pill">{currentLikesCount}</span>
                    </button>

                    <Link
                      href={`/donate?source=pictorial&topic=${encodeURIComponent(currentLightboxPhoto.title || currentLightboxPhoto.category || 'Campus Ministry')}`}
                      className="pictorial-lightbox-donate-btn"
                    >
                      <i className="fa-solid fa-hand-holding-heart" />
                      <span>Donate &amp; Support</span>
                    </Link>
                  </div>
                </div>

                {/* COMMENTS PANEL */}
                <div className="pictorial-comments-section">
                  <div className="pictorial-comments-heading">
                    <span>
                      <i className="fa-regular fa-comments" style={{ color: 'var(--gold-accent)', marginRight: '7px' }} />
                      Comments ({currentComments.length})
                    </span>
                    <small>Share encouragement or feedback</small>
                  </div>

                  {/* COMMENT COMPOSER */}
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

                    <button
                      type="submit"
                      disabled={commentSubmitting}
                      className="pictorial-comment-submit"
                    >
                      <i className={`fa-solid ${commentSubmitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} />
                      <span>{commentSubmitting ? 'Posting...' : 'Post Comment'}</span>
                    </button>
                  </form>

                  {/* COMMENTS LIST */}
                  <div className="pictorial-comments-list">
                    {currentComments.length === 0 ? (
                      <div className="pictorial-comments-empty">
                        <i className="fa-regular fa-message" />
                        <p>No comments yet. Be the first to share a note on this moment!</p>
                      </div>
                    ) : (
                      currentComments.map(c => (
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
    </div>
  );
}
