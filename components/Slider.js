'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { getYearsOfExistence, syncHeritageYearsText } from '@/lib/heritage';

export default function Slider({ slides = [], base = '' }) {
  const [years, setYears] = useState(() => getYearsOfExistence());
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
      headline: 'TRANSFORMING THE GITOMBO COMMUNITY: ONE CHILD, ONE FAMILY AT A TIME',
      sub: 'Your support helps us equip over 230 learners with Christ-centered CBC skills, nutritious daily meals, hope, and opportunities for a brighter future.',
      button_text: 'Donate & Support',
      button_link: '/donate',
      button_alt_text: 'Discover Our Story',
      button_alt_link: '/about'
    },
    {
      image: '/images/campus/hero-kindergarten.jpg',
      headline: `${years} YEARS OF IMPACT IN GITOMBO (EST. 2014)`,
      sub: 'Every Child Matters — from CBC ECDE, Primary & Junior School to ICT, 4K agriculture, music, Thursday debates, and 25+ sponsored high school & college scholars.',
      button_text: 'Take a Photo Tour',
      button_link: '/pictorial',
      button_alt_text: 'Explore CBC Levels',
      button_alt_link: '/academics'
    },
    {
      image: '/images/campus/hero-whole-school.jpg',
      headline: 'EMPOWERING THE FUTURE THROUGH CHRIST-CENTERED EDUCATION',
      sub: 'Building Gitombo Village’s first Senior School while nurturing over 1,500 community members through Sunday School, Pillars micro-loans, and clean water.',
      button_text: 'Build Senior School',
      button_link: '/donate#senior-school',
      button_alt_text: 'Visit Gitombo Campus',
      button_alt_link: '/admissions#visit'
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
    }, 5500);
    return () => clearInterval(timer);
  }, [total, isPaused, nextSlide]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  const active = safeSlides[currentIndex] || safeSlides[0];
  const primaryText = active?.button_text || (base ? 'Apply for Admission' : 'Explore Our Schools');
  const primaryLink = active?.button_link || (base ? base + '/contact' : '/#schools');
  const secondaryText = active?.button_alt_text || 'Book a Campus Tour';
  const secondaryLink = active?.button_alt_link || (base ? base + '/visit' : '/contact#visit');

  const rawHeadline = String(active?.headline || '').trim();
  const activeHeadline = syncHeritageYearsText(rawHeadline || 'MORE THAN ACADEMICS — SINCE 2014');
  const activeSub = syncHeritageYearsText(String(active?.sub || ''));

  return (
    <header
      className="hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Campus Hero Carousel"
    >
      <div className="hero-bg-slider">
        {safeSlides.map((s, n) => {
          const bgImg = s.image || defaultImages[n % defaultImages.length];
          return (
            <div
              key={n}
              className={'hero-slide' + (n === currentIndex ? ' active' : '')}
              style={{ backgroundImage: `url('${bgImg}')` }}
              role="img"
              aria-label={s.headline || `Slide ${n + 1}`}
            />
          );
        })}
      </div>

      <div className="hero-overlay" />

      <div className="wrapper" style={{ position: 'relative', zIndex: 12 }}>
        <div className="hero-content">
          <div className="hero-eyebrow">
            <i className="fa-solid fa-diamond" style={{ fontSize: '7px', color: 'var(--gold-accent)' }} />
            <span>EST. 2014</span>
            <span className="hero-eyebrow-sep">&bull;</span>
            <span>GITOMBO, KIAMBU COUNTY</span>
            <span className="hero-eyebrow-sep">&bull;</span>
            <span style={{ color: 'var(--gold-accent)' }}>MORE THAN ACADEMICS</span>
          </div>

          <h1 className="hero-main-title">
            {activeHeadline}
          </h1>

          <p className="hero-sub-text">
            {activeSub || 'More Than Academics — Transforming Hearts, Minds, Bodies and Souls of Tomorrow’s Leaders.'}
          </p>

          <div className="hero-actions">
            <Link className="button button-gold hero-btn-main" href={primaryLink}>
              <span>{primaryText}</span>
              <i className="fa-solid fa-arrow-right-long" />
            </Link>
            <Link className="button hero-btn-sec" href={secondaryLink}>
              <span>{secondaryText}</span>
            </Link>
          </div>

          {!base && (
            <div className="hero-trust-pills">
              <div className="hero-trust-pill">
                <i className="fa-solid fa-user-graduate" />
                <span><strong>230+</strong> Active Learners</span>
              </div>
              <div className="hero-trust-pill">
                <i className="fa-solid fa-bowl-food" />
                <span><strong>100%</strong> Daily Hot Meals</span>
              </div>
              <div className="hero-trust-pill">
                <i className="fa-solid fa-award" />
                <span><strong>25+</strong> Sponsored Scholars</span>
              </div>
              <div className="hero-trust-pill">
                <i className="fa-solid fa-microscope" />
                <span><strong>CBC &amp; KSSEA</strong> Pathways</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            className="hero-nav-arrow hero-nav-prev"
            onClick={prevSlide}
            aria-label="Previous Hero Slide"
          >
            <i className="fa-solid fa-chevron-left" />
          </button>
          <button
            type="button"
            className="hero-nav-arrow hero-nav-next"
            onClick={nextSlide}
            aria-label="Next Hero Slide"
          >
            <i className="fa-solid fa-chevron-right" />
          </button>

          <div className="hero-controls-bar">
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
                  aria-label={`Jump to hero slide ${n + 1}`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
