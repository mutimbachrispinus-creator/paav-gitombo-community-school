'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

export function isDirectVideoUrl(url = '') {
  const s = String(url || '').trim();
  if (!s) return false;
  return s.startsWith('/img/') || s.startsWith('/videos/') || /\.(mp4|webm|ogg|mov|m4v)($|\?)/i.test(s);
}

export function getVideoEmbedUrl(url = '') {
  const s = String(url || '').trim();
  if (!s) return '';
  if (s.includes('youtube.com/embed/')) {
    return s.includes('autoplay=') ? s : `${s}${s.includes('?') ? '&' : '?'}autoplay=1&rel=0`;
  }
  const ytMatch = s.match(/^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/);
  if (ytMatch && ytMatch[1] && ytMatch[1].length === 11) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
  }
  const vimeoMatch = s.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/[^\/]*\/videos\/|album\/\d+\/video\/|)(\d+)(?:$|\/|\?)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  }
  return s;
}

export function isPlayableVideoUrl(url = '') {
  const s = String(url || '').trim();
  if (!s) return false;
  if (isDirectVideoUrl(s)) return true;
  if (/(?:youtu\.be\/|youtube\.com\/(?:watch|embed|shorts|v\/)|vimeo\.com\/)/i.test(s)) return true;
  return false;
}

export function VideoPlayerModal({
  isOpen,
  onClose,
  url,
  title = 'PAAV-Gitombo Video',
  description = ''
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!mounted || !isOpen || !url) return null;

  return createPortal(
    <div
      className="paav-video-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Video player'}
      onClick={onClose}
    >
      <div
        className="paav-video-modal-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="paav-video-modal-head">
          <h4 className="paav-video-modal-title">{title}</h4>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="paav-video-modal-close"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div className="paav-video-modal-player">
          {isDirectVideoUrl(url) ? (
            <video
              src={url}
              controls
              autoPlay
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          ) : (
            <iframe
              src={getVideoEmbedUrl(url)}
              title={title}
              style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>

        {description && (
          <div className="paav-video-modal-desc">
            <p>{description}</p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export function InlineVideoButton({
  url,
  title = 'PAAV-Gitombo Community School Video',
  description = '',
  label = 'Watch Video',
  iconClass = 'fa-solid fa-play',
  className = 'button button-gold',
  style = undefined,
  ariaLabel = undefined,
  buttonTitle = undefined,
  children = null
}) {
  const [open, setOpen] = useState(false);
  const effectiveUrl = isPlayableVideoUrl(url)
    ? url
    : 'https://www.youtube.com/watch?v=EuZuPsMAtvE';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        style={style}
        aria-label={ariaLabel || label || title}
        title={buttonTitle || label || title}
      >
        {children || (
          <>
            <i className={iconClass} /> {label}
          </>
        )}
      </button>
      <VideoPlayerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        url={effectiveUrl}
        title={title}
        description={description}
      />
    </>
  );
}
