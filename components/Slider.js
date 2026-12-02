'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { getYearsOfExistence, syncHeritageYearsText } from '@/lib/heritage';

export default function Slider({ slides = [], base = '' }) {
  const [years, setYears] = useState(() => getYearsOfExistence());
  const [videoMode, setVideoMode] = useState(!base); // Autoplaying video reel on main homepage hero
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [filmModalOpen, setFilmModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!filmModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setFilmModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filmModalOpen]);

  useEffect(() => {
    const t = setInterval(() => setYears(getYearsOfExistence()), 60000);
    return () => clearInterval(t);
  }, []);

  const defaultImages = [
    '/images/campus/hero-prayer.jpg',
    '/images/campus/hero-kindergarten.jpg',
    '/images/campus/hero-whole-school.jpg',
    '/images/campus/grade-9-2026.jpg',
    '/images/campus/happy-field.jpg',
    '/images/campus/library-reading.jpg'
  ];

  const safeSlides = slides.length > 0 ? slides : [
    {
      image: '/images/campus/hero-prayer.jpg',
      headline: 'Transforming the Gitombo Community: One Child, One Family at a Time',
      sub: 'Your support helps us equip over 220+ learners with Christ-centered CBC skills, nutritious daily meals, textbooks, hope, and opportunities for a brighter future.',
      button_text: 'Donate & Support',
      button_link: '/donate',
      button_alt_text: 'Discover Our Story',
      button_alt_link: '/about'
    },
    {
      image: '/images/campus/hero-kindergarten.jpg',
      headline: 'Empowering Our Learners to Fulfill Their Potential',
      sub: 'Every Child Matters — from ECD, Primary & Junior School academics to music, Thursday debates, sports, ICT, and 4K agriculture, our learners enjoy a holistic school experience.',
      button_text: 'Take a Photo Tour',
      button_link: '/pictorial',
      button_alt_text: 'Explore 3 CBC Levels',
      button_alt_link: '/academics'
    },
    {
      image: '/images/campus/hero-whole-school.jpg',
      headline: 'Empowering the Future Through Christ-Centered Education Today',
      sub: 'Join us in making a lasting difference in Gitombo Village — empowering children to grow spiritually and academically while building Gitombo’s first Senior School.',
      button_text: 'Build Senior School',
      button_link: '/donate#senior-school',
      button_alt_text: 'Visit Gitombo Campus',
      button_alt_link: '/contact#visit'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const total = safeSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex(prev => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setCurrentIndex(prev => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (idx) => {
    setCurrentIndex(idx);
  };

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [total, isPaused, nextSlide]);

  const toggleAmbientVideo = () => {
    const v = videoRef.current;
    if (!v) {
      setVideoMode(prev => !prev);
      return;
    }
    if (v.paused) {
      v.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  };

  const active = safeSlides[currentIndex] || safeSlides[0];
  const primaryText = active?.button_text || (base ? 'Apply for Admission' : 'Explore Our Levels');
  const primaryLink = active?.button_link || (base ? base + '/contact' : '/#schools');
  const secondaryText = active?.button_alt_text || 'Visit Gitombo Campus';
  const secondaryLink = active?.button_alt_link || (base ? base + '/visit' : '/contact#visit');

  const rawHeadline = String(active?.headline || '').trim();
  const activeHeadline = syncHeritageYearsText(rawHeadline || `${years} Years of Impact in Gitombo`);
  const activeSub = syncHeritageYearsText(String(active?.sub || ''));

  return (
    <>
      <header
        className="hero"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label="Campus Hero Showcase"
      >
        <div className="hero-bg-slider">
          {safeSlides.map((s, n) => {
            const bgImg = s.image || defaultImages[n % defaultImages.length];
            return (
              <div
                key={n}
                className={'hero-slide' + (n === currentIndex && !videoMode ? ' active' : '')}
                style={{ backgroundImage: `url('${bgImg}')` }}
                role="img"
                aria-label={s.headline || `Slide ${n + 1}`}
              />
            );
          })}

          {/* SHADY SIDE & DALLAS ISD INSPIRED AUTOPLAYING AMBIENT CAMPUS VIDEO */}
          {!base && videoMode && (
            <video
              ref={videoRef}
              className="hero-ambient-video"
              src="/videos/hero-campus-reel.mp4"
              poster="/images/campus/hero-prayer.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onError={() => setVideoMode(false)}
            />
          )}
        </div>

        <div className="hero-overlay" />

        <div className="wrapper" style={{ position: 'relative', zIndex: 12 }}>
          <div className="hero-content">
            <div className="hero-eyebrow">
              <i className="fa-solid fa-diamond" style={{ fontSize: '7px', color: 'var(--gold-accent)' }} />
              <span>EST. 2014</span>
              <span className="hero-eyebrow-sep">&bull;</span>
              <span>GITOMBO &apos;B&apos;, KIAMBU COUNTY</span>
              <span className="hero-eyebrow-sep">&bull;</span>
              <span style={{ color: 'var(--gold-accent)' }}>MORE THAN ACADEMICS</span>
            </div>

            <h1 className="hero-main-title">
              {activeHeadline}
            </h1>

            <p className="hero-sub-text">
              {activeSub || 'A Christ-centered CBC Community Day School equipping over 220+ learners with daily meals, textbooks, hope, and godly leadership.'}
            </p>

            <div className="hero-actions">
              <Link className="button button-gold hero-btn-main" href={primaryLink}>
                <span>{primaryText}</span>
                <i className="fa-solid fa-arrow-right-long" />
              </Link>
              <Link className="button hero-btn-sec" href={secondaryLink}>
                <span>{secondaryText}</span>
              </Link>
              {!base && (
                <button
                  type="button"
                  onClick={() => setFilmModalOpen(true)}
                  className="hero-watch-film-btn"
                >
                  <span className="hero-film-play-ring">
                    <i className="fa-solid fa-play" />
                  </span>
                  <span>Watch Our Story</span>
                </button>
              )}
            </div>

            {!base && (
              <div className="hero-trust-pills">
                <div className="hero-trust-pill">
                  <i className="fa-solid fa-user-graduate" />
                  <span><strong>220+</strong> Day Learners</span>
                </div>
                <div className="hero-trust-pill">
                  <i className="fa-solid fa-layer-group" />
                  <span><strong>3 Levels:</strong> ECD, Primary &amp; Junior</span>
                </div>
                <div className="hero-trust-pill">
                  <i className="fa-solid fa-bowl-food" />
                  <span><strong>Daily Meals</strong> &amp; Textbooks</span>
                </div>
                <div className="hero-trust-pill">
                  <i className="fa-solid fa-users" />
                  <span><strong>1,500+</strong> People Impacted</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CAROUSEL & AMBIENT VIDEO ACCESSIBILITY CONTROLS */}
        <button
          type="button"
          className="hero-nav-arrow hero-nav-prev"
          onClick={prevSlide}
          aria-label="Previous Hero Story"
        >
          <i className="fa-solid fa-chevron-left" />
        </button>
        <button
          type="button"
          className="hero-nav-arrow hero-nav-next"
          onClick={nextSlide}
          aria-label="Next Hero Story"
        >
          <i className="fa-solid fa-chevron-right" />
        </button>

        <div className="hero-controls-bar">
          {!base && (
            <>
              <button
                type="button"
                onClick={toggleAmbientVideo}
                className="hero-video-ctrl-btn"
                aria-label={videoMode && videoPlaying ? 'Pause background video' : 'Play background video'}
                title={videoMode && videoPlaying ? 'Pause Ambient Video' : 'Play Ambient Video'}
              >
                <i className={`fa-solid ${videoMode && videoPlaying ? 'fa-pause' : 'fa-play'}`} />
                <span>{videoMode && videoPlaying ? 'Motion On' : 'Paused'}</span>
              </button>
              <button
                type="button"
                onClick={() => setVideoMode(prev => !prev)}
                className="hero-mode-switch-btn"
                title="Switch between Ambient Video Reel and Photo Slides"
              >
                <i className={`fa-solid ${videoMode ? 'fa-images' : 'fa-film'}`} />
                <span>{videoMode ? 'Photos' : 'Video'}</span>
              </button>
              <span className="hero-ctrl-sep" aria-hidden="true" />
            </>
          )}

          <div className="hero-counter">
            <span className="current-num">0{currentIndex + 1}</span>
            <span className="counter-divider">/</span>
            <span className="total-num">0{total}</span>
          </div>
          <div className="hero-indicators">
            {safeSlides.map((_, n) => (
              <button
                key={n}
                type="button"
                className={'hero-dot' + (n === currentIndex ? ' active' : '')}
                onClick={() => goToSlide(n)}
                aria-label={`Jump to hero story ${n + 1}`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* FULL-SCREEN SOUND DOCUMENTARY MODAL (PORTALED TO BODY FOR FULL VIEWPORT VISIBILITY) */}
      {mounted && filmModalOpen && createPortal(
        <div
          className="hero-film-modal-backdrop"
          onClick={() => setFilmModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="PAAV-Gitombo Documentary Film"
        >
          <div className="hero-film-modal-box" onClick={e => e.stopPropagation()}>
            <div className="hero-film-modal-head">
              <div style={{ minWidth: 0 }}>
                <small style={{ color: 'var(--gold-accent)', fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase', fontSize: '10.5px', display: 'block' }}>
                  OFFICIAL DOCUMENTARY
                </small>
                <h4 style={{ color: '#ffffff', margin: '2px 0 0', fontSize: '16px', lineHeight: 1.3 }}>
                  Adopt, Empower &amp; Transform — Founder Wanjiru Mukunga
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setFilmModalOpen(false)}
                aria-label="Close video player"
                className="hero-film-close"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <div className="paav-video-modal-player">
              <iframe
                src="https://www.youtube.com/embed/EuZuPsMAtvE?autoplay=1&rel=0"
                title="Welcome to Hope Gitombo & PAAV-Gitombo Community School"
                style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="paav-video-modal-desc">
              <p>
                Founder and Director Wanjiru (&ldquo;Wanji&rdquo;) Mukunga shares how God birthed PAAV-Gitombo Community School from a 3-student mabati classroom into a thriving ministry of Christ-centered education and community transformation.
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
