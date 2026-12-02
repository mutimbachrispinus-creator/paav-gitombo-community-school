'use client';

import { useState } from 'react';
import Link from 'next/link';

const CAMPUS_ZONES = [
  {
    id: 'chapel',
    name: 'Morning Chapel & Prayer Grounds',
    category: 'Spiritual & Community',
    zoneCode: 'ZONE A1',
    image: '/images/campus/hero-prayer.jpg',
    capacity: '250+ Learners & Staff',
    highlights: [
      'Daily morning devotions anchoring learners in Christ-centred character',
      'Weekly Youth With A Destiny (YWAD) mentorship & discipleship assemblies',
      'Hosting site for Pillars parent entrepreneurship & community fellowships'
    ],
    story: 'Where every school day begins in gratitude and prayer — fulfilling founder Wanjiru Mukunga’s 2003 prayer on this very highland ridge.'
  },
  {
    id: 'soma-house',
    name: 'Soma House Library & Reading Hub',
    category: 'Academics & STEM',
    zoneCode: 'ZONE B1',
    image: '/images/campus/library-reading.jpg',
    capacity: '60+ Readers per Session',
    highlights: [
      'Stocked with CBE curriculum textbooks, storybooks & revision guides',
      'Individualized reading mentorship for ECDE through Grade 9',
      'Calm study sanctuary removing rural textbook barriers'
    ],
    story: 'Named "Soma" (Swahili for "Read"), this hub ensures no child at PAAV-Gitombo goes home without access to quality reading materials.'
  },
  {
    id: 'stem-ict',
    name: 'ICT, Computer & Pre-Technical Hub',
    category: 'Academics & STEM',
    zoneCode: 'ZONE B2',
    image: '/images/campus/club-computer.png',
    capacity: 'Junior School & Primary Labs',
    highlights: [
      'Hands-on digital literacy and foundational coding practice',
      'Integrated Science apparatus and Pre-Technical CBC project benches',
      'Preparing Grade 7–9 scholars for KSSEA Senior STEM pathways'
    ],
    story: 'Bridging the rural digital divide in Kiambu County by putting computers and scientific apparatus directly into our learners’ hands.'
  },
  {
    id: 'baraka-imani',
    name: 'Baraka & Imani Community Ministry Houses',
    category: 'Meals & Care',
    zoneCode: 'ZONE C1',
    image: '/images/campus/pillars-study.jpg',
    capacity: 'Dining, Junior Classrooms & Fellowships',
    highlights: [
      'Baraka House serving nutritious daily meals & hosting Wednesday/Sunday Bible studies',
      'Imani House hosting Junior School learning & Career Guidance mentorship',
      'Coordination hub for 25+ external secondary & college scholarship recipients'
    ],
    story: 'Baraka (Blessing) and Imani (Faith) anchor our holistic day-school care, family empowerment, and community fellowship.'
  },
  {
    id: 'agriculture-4k',
    name: '4K Club Farm & School Kitchen',
    category: 'Clubs & Community',
    zoneCode: 'ZONE D1',
    image: '/images/campus/club-agriculture.jpg',
    capacity: 'Daily Fresh Meals for 230+',
    highlights: [
      'Hands-on organic agriculture taught by our active 4K Club learners',
      'Clean drinking water & two nutritious hot meals served every school day',
      'Fresh sukuma wiki, beans & highland produce nourishing growing minds'
    ],
    story: 'You cannot learn well on an empty stomach. Our kitchen and student-tended plots turn agricultural skills into daily nutrition.'
  },
  {
    id: 'arts-uniforms',
    name: 'Music Studio & Grandmothers Uniform Workshop',
    category: 'Clubs & Community',
    zoneCode: 'ZONE D2',
    image: '/images/campus/club-music.png',
    capacity: 'Choir, Recorders & Tailoring',
    highlights: [
      'School choir, recorder ensembles & Kiambu county music festival practice',
      'In-house uniform workshop led by community grandmothers Rachel & Miriam',
      'Empowering local elders while guaranteeing dignified attire for every child'
    ],
    story: 'A multi-generational ecosystem where grandmothers stitch crisp maroon uniforms while learners discover their voices in harmony.'
  },
  {
    id: 'sports-grounds',
    name: 'Highland Sports Grounds & Chess Pavilion',
    category: 'Clubs & Community',
    zoneCode: 'ZONE E1',
    image: '/images/campus/sports-exercise.jpg',
    capacity: 'All Divisions',
    highlights: [
      'Open-air highland pitch for football, athletics & morning physical drill',
      'Strategic Chess Club tables sharpening concentration & analytical logic',
      'Debate Club speaking podium building fearless public confidence'
    ],
    story: 'Crisp mountain air at ~40 km from Nairobi nurtures strong bodies, strategic minds, and lifelong teamwork.'
  },
  {
    id: 'senior-wing',
    name: 'Future Senior School Wing (Campaign Site)',
    category: 'Academics & STEM',
    zoneCode: 'ZONE F1',
    image: '/images/campus/grade-9-2026.jpg',
    capacity: 'Grades 10–12 (In Construction)',
    highlights: [
      'Dedicated site for 4 permanent Senior School classrooms & wet science labs',
      'Ensuring seamless Grade 9 to Grade 10 transition inside Gitombo',
      'Supported by Tai Sacco, Equity Bank & Hope Gitombo partners'
    ],
    story: 'Our pioneer Grade 9 class is ready for the next step — help us finish these classrooms so they never have to leave home to complete high school.'
  }
];

const CATEGORIES = ['All Spaces', 'Academics & STEM', 'Meals & Care', 'Clubs & Community', 'Spiritual & Community'];

export default function CampusExplorer() {
  const [selectedCategory, setSelectedCategory] = useState('All Spaces');
  const [activeZoneId, setActiveZoneId] = useState('chapel');

  const filteredZones = selectedCategory === 'All Spaces'
    ? CAMPUS_ZONES
    : CAMPUS_ZONES.filter(z => z.category === selectedCategory);

  const activeZone = CAMPUS_ZONES.find(z => z.id === activeZoneId) || filteredZones[0] || CAMPUS_ZONES[0];

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const list = cat === 'All Spaces' ? CAMPUS_ZONES : CAMPUS_ZONES.filter(z => z.category === cat);
    if (list.length > 0 && !list.some(z => z.id === activeZoneId)) {
      setActiveZoneId(list[0].id);
    }
  };

  return (
    <section id="virtual-campus-tour" style={{
      background: 'linear-gradient(155deg, #FFFDF7 0%, #FDF2D6 100%)',
      border: '1.5px solid rgba(217, 155, 38, 0.68)',
      borderTop: '4px solid var(--gold-accent)',
      borderRadius: '18px',
      padding: 'clamp(24px, 3vw, 40px)',
      boxShadow: '0 14px 36px rgba(181, 118, 18, 0.14)',
      margin: '30px 0 55px'
    }}>
      {/* HEADER & FILTER BAR */}
      <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 28px' }}>
        <span className="lead-badge">INTERACTIVE CAMPUS TOUR</span>
        <h3 style={{ fontSize: 'clamp(24px, 2.5vw, 34px)', color: 'var(--primary-navy)', margin: '6px 0 10px' }}>
          Explore PAAV-Gitombo Campus Landmarks
        </h3>
        <p style={{ color: '#64748b', fontSize: '15px', margin: '0 0 20px' }}>
          Walk virtually through our classrooms, Soma House Library, 4K agriculture plots, and community workshops in Gitombo &apos;B&apos;.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: '24px',
                border: selectedCategory === cat ? '2px solid var(--primary-red)' : '1px solid #cbd5e1',
                background: selectedCategory === cat ? 'var(--primary-red)' : '#f8fafc',
                color: selectedCategory === cat ? '#ffffff' : '#334155',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN INTERACTIVE SPLIT VIEW */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '26px',
        alignItems: 'stretch'
      }}>
        {/* LEFT COLUMN: ZONE SELECTOR LIST */}
        <div style={{ display: 'grid', gap: '10px', alignContent: 'start' }}>
          {filteredZones.map(z => {
            const isActive = z.id === activeZone.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZoneId(z.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  width: '100%',
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: isActive ? '2px solid var(--primary-red)' : '1px solid #e2e8f0',
                  background: isActive ? 'rgba(137, 0, 7, 0.05)' : '#f8fafc',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div>
                  <span style={{
                    fontSize: '10.5px',
                    fontWeight: 800,
                    letterSpacing: '0.8px',
                    color: isActive ? 'var(--primary-red)' : '#64748b',
                    textTransform: 'uppercase',
                    display: 'block'
                  }}>
                    {z.zoneCode} &bull; {z.category}
                  </span>
                  <strong style={{ fontSize: '15px', color: isActive ? 'var(--primary-red)' : '#0f172a', display: 'block', marginTop: '2px' }}>
                    {z.name}
                  </strong>
                </div>
                <i
                  className={`fa-solid ${isActive ? 'fa-circle-dot' : 'fa-chevron-right'}`}
                  style={{ color: isActive ? 'var(--primary-red)' : '#94a3b8', fontSize: '14px' }}
                />
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN: ACTIVE LANDMARK STAGE */}
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            position: 'relative',
            height: '280px',
            backgroundImage: `url('${activeZone.image}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}>
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 40%, rgba(24,28,34,0.85) 100%)'
            }} />
            <span style={{
              position: 'absolute',
              top: '14px',
              left: '14px',
              background: 'var(--primary-red)',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: '20px',
              letterSpacing: '0.8px'
            }}>
              {activeZone.zoneCode} &bull; {activeZone.capacity}
            </span>
            <h4 style={{
              position: 'absolute',
              bottom: '16px',
              left: '18px',
              right: '18px',
              margin: 0,
              color: '#ffffff',
              fontSize: '22px',
              fontFamily: 'var(--font-serif)'
            }}>
              {activeZone.name}
            </h4>
          </div>

          <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <p style={{
                margin: '0 0 14px 0',
                fontSize: '14.5px',
                fontStyle: 'italic',
                color: '#334155',
                borderLeft: '3px solid var(--gold-accent)',
                paddingLeft: '12px',
                lineHeight: 1.6
              }}>
                &ldquo;{activeZone.story}&rdquo;
              </p>

              <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: '8px' }}>
                {activeZone.highlights.map((h, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13.5px', color: '#475569' }}>
                    <i className="fa-solid fa-circle-check" style={{ color: 'var(--primary-red)', marginTop: '3px' }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
              <Link href="/admissions#visit" className="btn-primary" style={{ padding: '10px 18px', fontSize: '12.5px' }}>
                <i className="fa-regular fa-calendar-check" /> Visit This Space in Person
              </Link>
              <Link href="/donate" className="btn-secondary" style={{ padding: '10px 18px', fontSize: '12.5px' }}>
                <i className="fa-solid fa-hand-holding-heart" /> Sponsor Facilities
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
