'use client';
import { useState } from 'react';

export default function VmvSlideshow({ vision, mission, values, motto }) {
  const [tab, setTab] = useState(0);

  const slides = [
    {
      label: 'Vision',
      heading: 'Our Vision',
      sub: 'OUR GUIDING PRINCIPLE',
      text: vision || 'To have future godly and educated leaders guaranteeing healthy families that positively impact the Gitombo community.',
      image: '/images/campus/hero-whole-school.jpg'
    },
    {
      label: 'Mission',
      heading: 'Our Mission',
      sub: 'ADOPT, EMPOWER & TRANSFORM',
      text: mission || 'Bringing Hope and Opportunity to the children of Gitombo and surrounding areas through Christ-centered education and transformational ministries.',
      image: '/images/campus/founder-wanjiru-class.jpg'
    },
    {
      label: 'Core Values',
      heading: 'Our Core Values',
      sub: 'BUILDING CHARACTER • TRANSFORMING LIVES',
      text: `${values || 'Christ-Centered Faith, Building Character, Transforming Lives, Integrity, Stewardship, Diligence, Compassion.'} — “${motto || 'More Than Academics'}”`,
      image: '/images/campus/hero-prayer.jpg'
    }
  ];

  return (
    <section className="slideshow-section">
      {slides.map((s, idx) => (
        <div
          key={s.label}
          className={'vmv-slide' + (idx === tab ? ' active' : '')}
          style={{ backgroundImage: `url('${s.image}')` }}
        >
          <div className="vmv-overlay" />
          <div className="vmv-content">
            <h5>{s.sub}</h5>
            <h2>{s.heading}</h2>
            <h4>{s.text}</h4>
          </div>
        </div>
      ))}

      <div className="vmv-tabs">
        {slides.map((s, idx) => (
          <button
            key={s.label}
            className={'vmv-tab-btn' + (idx === tab ? ' active' : '')}
            onClick={() => setTab(idx)}
            type="button"
          >
            {s.label}
          </button>
        ))}
      </div>
    </section>
  );
}
