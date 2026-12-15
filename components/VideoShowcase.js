'use client';
import { useState, useRef } from 'react';
import Link from 'next/link';
import { VideoPlayerModal } from '@/components/VideoPlayerModal';

export default function VideoShowcase({ videos = [] }) {
  const [activeVideo, setActiveVideo] = useState(null);
  const [reelPlaying, setReelPlaying] = useState(true);
  const reelRef = useRef(null);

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

        {/* AUTOPLAYING AMBIENT CINEMA FEATURE STAGE */}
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
                <button
                  type="button"
                  onClick={() => setActiveVideo(v)}
                  aria-label={`Play video: ${v.title}`}
                  style={{
                    position: 'relative',
                    width: '100%',
                    border: 0,
                    padding: 0,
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

                  <span style={{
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
                  </span>
                </button>

                <div style={{ padding: '22px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h4 style={{ color: '#ffffff', fontSize: '17.5px', marginBottom: '8px', lineHeight: 1.35 }}>
                    {v.title}
                  </h4>
                  <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '13.5px', lineHeight: 1.6, flex: 1 }}>
                    {v.description || 'Watch our learners, teachers, and Gitombo community transformation.'}
                  </p>
                  <div style={{ marginTop: '14px' }}>
                    <button
                      type="button"
                      onClick={() => setActiveVideo(v)}
                      className="button button-gold"
                      style={{
                        borderRadius: '999px',
                        padding: '10px 18px',
                        fontSize: '12.5px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <i className="fa-solid fa-circle-play" /> Watch Video
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <VideoPlayerModal
          isOpen={Boolean(activeVideo)}
          onClose={() => setActiveVideo(null)}
          url={activeVideo?.youtube_url}
          title={activeVideo?.title}
          description={activeVideo?.description}
        />
      </div>
    </section>
  );
}
