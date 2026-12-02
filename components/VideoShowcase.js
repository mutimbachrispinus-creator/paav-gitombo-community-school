'use client';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';

export default function VideoShowcase({ videos = [] }) {
  const [activeVideo, setActiveVideo] = useState(null);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [mounted, setMounted] = useState(false);
  const reelRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!activeVideo) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeVideo]);

  const getEmbedUrl = (url) => {
    if (!url) return '';
    if (url.includes('embed/')) return url;
    const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[1] && match[1].length === 11) {
      return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
    }
    const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/[^\/]*\/videos\/|album\/\d+\/video\/|)(\d+)(?:$|\/|\?)/);
    if (vimeoMatch && vimeoMatch[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    }
    return url;
  };

  const isDirectVideo = (url) => {
    if (!url) return false;
    return url.startsWith('/img/') || url.startsWith('/videos/') || /\.(mp4|webm|ogg|mov)($|\?)/i.test(url);
  };

  const toggleReel = () => {
    const v = reelRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setReelPlaying(true);
    } else {
      v.pause();
      setReelPlaying(false);
    }
  };

  const primaryYoutube = videos[0] || {
    title: 'Welcome to Hope Gitombo & PAAV-Gitombo Community School — Founder Wanjiru Mukunga',
    youtube_url: 'https://www.youtube.com/watch?v=EuZuPsMAtvE',
    description: 'Founder Wanjiru Mukunga shares how PAAV-Gitombo grew from three learners in a mabati classroom into a thriving CBC school serving 220+ children in Gitombo.'
  };

  return (
    <section className="video-showcase-section" style={{ background: 'linear-gradient(165deg, #0D1119 0%, #151C28 100%)', color: '#ffffff', padding: '85px 0' }}>
      <div className="wrapper">
        <div className="section-header" style={{ textAlign: 'center', marginBottom: '44px' }}>
          <h5 style={{ color: 'var(--gold-accent)', letterSpacing: '2.2px' }}>EXPERIENCE GITOMBO IN MOTION</h5>
          <h2 style={{ color: '#ffffff', fontSize: 'clamp(28px, 3.2vw, 44px)', fontFamily: 'var(--font-display)' }}>
            Campus Life &amp; Ministry Stories
          </h2>
          <div className="gold-divider" />
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '680px', margin: '0 auto', fontSize: '15.5px' }}>
            Watch joyful classroom discovery, 4K agriculture, music, computer training, nutritious daily meals, and Christian discipleship across our Gitombo day campus.
          </p>
        </div>

        {/* AUTOPLAYING AMBIENT CINEMA FEATURE STAGE (SHADY SIDE ACADEMY INSPIRED) */}
        <div className="cinema-autoplay-stage">
          <div className="cinema-video-frame">
            <video
              ref={reelRef}
              src="/videos/student-life-reel.mp4"
              poster="/images/campus/founder-wanjiru-class.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="cinema-loop-video"
            />
            <div className="cinema-stage-gradient" />

            <div className="cinema-stage-top-badges">
              <span className="cinema-live-badge">
                <span className="cinema-rec-dot" /> AUTOPLAY CAMPUS REEL
              </span>
              <button
                type="button"
                onClick={toggleReel}
                className="cinema-pause-pill"
                aria-label={reelPlaying ? 'Pause campus video reel' : 'Play campus video reel'}
              >
                <i className={`fa-solid ${reelPlaying ? 'fa-pause' : 'fa-play'}`} />
                <span>{reelPlaying ? 'Pause Reel' : 'Play Reel'}</span>
              </button>
            </div>

            <div className="cinema-stage-caption">
              <div style={{ maxWidth: '620px' }}>
                <span style={{ color: 'var(--gold-accent)', fontSize: '11px', fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase' }}>
                  ADOPT &bull; EMPOWER &bull; TRANSFORM
                </span>
                <h3 style={{ color: '#ffffff', fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 2.5vw, 34px)', margin: '4px 0 8px' }}>
                  From 3 Children in a Mabati Room to 220+ Thriving Learners
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.86)', fontSize: '14.5px', margin: 0 }}>
                  Every school day removes rural barriers through Christ-centered CBC instruction, nutritious meals, textbooks, and mentorship.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveVideo(primaryYoutube)}
                  className="button button-gold"
                  style={{ borderRadius: '999px', padding: '12px 24px', fontSize: '13px' }}
                >
                  <i className="fa-solid fa-volume-high" /> Watch Full Film with Sound
                </button>
                <Link
                  href="/donate"
                  className="button"
                  style={{ borderRadius: '999px', padding: '12px 22px', fontSize: '13px', background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
                >
                  Support Our Mission &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURED DOCUMENTARY & MINISTRY VIDEOS GRID */}
        {videos && videos.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '26px',
            marginTop: '32px'
          }}>
            {videos.map(v => (
              <div
                key={v.id}
                style={{
                  background: 'rgba(255,255,255,0.045)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.3s ease, border-color 0.3s ease'
                }}
              >
                <div
                  onClick={() => setActiveVideo(v)}
                  style={{
                    position: 'relative',
                    aspectRatio: '16 / 9',
                    backgroundImage: `url('${v.thumbnail || '/images/campus/founder-wanjiru-class.jpg'}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(14,18,26,0.82) 100%)'
                  }} />

                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'rgba(14, 18, 26, 0.85)',
                    border: '1px solid rgba(223, 155, 40, 0.45)',
                    color: 'var(--gold-accent)',
                    fontWeight: 800,
                    fontSize: '10.5px',
                    padding: '4px 11px',
                    borderRadius: '999px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    zIndex: 2
                  }}>
                    {v.category || 'Ministry Film'}
                  </span>

                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'var(--primary-red)',
                    border: '2px solid rgba(223, 155, 40, 0.65)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    boxShadow: '0 0 25px rgba(128, 16, 32, 0.65)',
                    position: 'relative',
                    zIndex: 2
                  }}>
                    <i className="fa-solid fa-play" style={{ marginLeft: '3px' }} />
                  </div>
                </div>

                <div style={{ padding: '22px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h4 style={{ color: '#ffffff', fontSize: '17.5px', marginBottom: '8px', lineHeight: 1.35 }}>
                    {v.title}
                  </h4>
                  <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '13.5px', lineHeight: 1.6, flex: 1 }}>
                    {v.description || 'Watch our learners, teachers, and Gitombo community transformation.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(v)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--gold-accent)',
                      fontWeight: 700,
                      fontSize: '12.5px',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: 0,
                      cursor: 'pointer',
                      marginTop: '14px'
                    }}
                  >
                    <i className="fa-solid fa-circle-play" /> Watch Video
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL LIGHTBOX PLAYER (PORTALED TO BODY SO FULL PANEL IS ALWAYS VISIBLE ON DESKTOP & MOBILE) */}
        {mounted && activeVideo && createPortal(
          <div
            className="paav-video-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title || 'Video player'}
            onClick={() => setActiveVideo(null)}
          >
            <div
              className="paav-video-modal-box"
              onClick={e => e.stopPropagation()}
            >
              <div className="paav-video-modal-head">
                <h4 className="paav-video-modal-title">{activeVideo.title}</h4>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video player"
                  className="paav-video-modal-close"
                >
                  <i className="fa-solid fa-xmark" />
                </button>
              </div>

              <div className="paav-video-modal-player">
                {isDirectVideo(activeVideo.youtube_url) ? (
                  <video
                    src={activeVideo.youtube_url}
                    controls
                    autoPlay
                    playsInline
                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                  />
                ) : (
                  <iframe
                    src={getEmbedUrl(activeVideo.youtube_url)}
                    title={activeVideo.title}
                    style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>

              {activeVideo.description && (
                <div className="paav-video-modal-desc">
                  <p>{activeVideo.description}</p>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
      </div>
    </section>
  );
}
