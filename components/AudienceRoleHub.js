'use client';
import { useState } from 'react';
import Link from 'next/link';

const ROLES = [
  {
    id: 'parent',
    label: 'Parent / Guardian',
    icon: 'fa-solid fa-people-roof',
    eyebrow: 'FOR GITOMBO FAMILIES & PARENTS',
    headline: 'Christ-Centered Day Education with Daily Meals & Textbooks',
    summary: 'Officially registered as PAAV-Gitombo Community Primary and Junior School — serving Playgroup to Grade 9 as a supportive day school where every child receives nutritious meals and learning materials.',
    links: [
      { label: 'Explore 3 CBC Levels', sub: 'ECD, Primary & Junior School', href: '/#schools', icon: 'fa-solid fa-graduation-cap' },
      { label: 'Admissions & Enrolment', sub: 'Playgroup through Grade 9', href: '/admissions', icon: 'fa-solid fa-file-signature' },
      { label: 'Pillars Parent Program', sub: 'Business training & micro-loans', href: '/student-life#pillars', icon: 'fa-solid fa-seedling' },
      { label: 'Visit Gitombo Campus', sub: 'Mon – Fri: 8:00 AM – 6:00 PM', href: '/contact#visit', icon: 'fa-regular fa-calendar-check' }
    ]
  },
  {
    id: 'learner',
    label: 'Learner / Student',
    icon: 'fa-solid fa-user-graduate',
    eyebrow: 'EVERY CHILD MATTERS',
    headline: 'Discover Your God-Given Talents in Class, Labs & Clubs',
    summary: 'From hands-on Integrated Science and our two-specialist ICT Computer Lab to 4K Agriculture, Thursday Debates, Music, Chess, and Sunday School.',
    links: [
      { label: 'CBC & Career Navigator', sub: 'KPSEA, KJSEA & Senior Pathways', href: '/academics', icon: 'fa-solid fa-compass' },
      { label: '5 Extracurricular Clubs', sub: '4K Agri, Debate, Music, ICT & Sports', href: '/co-curricular', icon: 'fa-solid fa-music' },
      { label: 'Virtual Campus Tour', sub: 'Library, Science & ICT Lab', href: '/facilities#virtual-campus-tour', icon: 'fa-solid fa-flask-vial' },
      { label: 'Our Story in Pictures', sub: 'Trips, Camps & Graduations', href: '/pictorial', icon: 'fa-solid fa-camera-retro' }
    ]
  },
  {
    id: 'donor',
    label: 'Donor / Partner',
    icon: 'fa-solid fa-hand-holding-heart',
    eyebrow: 'ADOPT, EMPOWER & TRANSFORM',
    headline: "Partner With Us to Build Gitombo's First Senior School",
    summary: 'Help us construct classrooms, equip laboratories, and fund 100% secondary & college scholarships for academically gifted graduates from Gitombo Village.',
    links: [
      { label: 'Senior School Campaign', sub: 'KES 6.85M / 15M Progress Hub', href: '/donate#senior-school', icon: 'fa-solid fa-trowel-bricks' },
      { label: 'Sponsorship Calculator', sub: 'Sponsor a scholar monthly/yearly', href: '/donate', icon: 'fa-solid fa-calculator' },
      { label: 'PAAV@10 Impact Report', sub: 'Read our 10-year journey (PDF)', href: '/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf', external: true, icon: 'fa-solid fa-file-pdf' },
      { label: 'Hope Gitombo (US 501c3)', sub: 'International tax-deductible giving', href: 'https://www.coloradogives.org/donate/Paav-gitombo', external: true, icon: 'fa-solid fa-globe' }
    ]
  },
  {
    id: 'staff',
    label: 'Teacher / Staff',
    icon: 'fa-solid fa-chalkboard-user',
    eyebrow: '20+ DEDICATED EDUCATORS & STAFF',
    headline: 'Serving Together in Faith, Excellence & Mentorship',
    summary: 'Access the Staff & Administrative Console, explore open teaching opportunities, and grow together through our weekly Wednesday Staff Bible Study.',
    links: [
      { label: 'Staff & Admin Portal', sub: 'Secure console sign-in', href: '/staff-portal', icon: 'fa-solid fa-user-shield' },
      { label: 'Join Our Team (Careers)', sub: 'careers@paavgitomboschool.com', href: '/careers', icon: 'fa-solid fa-briefcase' },
      { label: 'Academic Curriculum Hub', sub: 'CBC facilitation & assessments', href: '/academics', icon: 'fa-solid fa-book-open' },
      { label: 'Term Calendar & Events', sub: 'Bible Week, Trips & Closing Day', href: '/quick-links/term-dates', icon: 'fa-regular fa-calendar-days' }
    ]
  },
  {
    id: 'community',
    label: 'Alumni & Community',
    icon: 'fa-solid fa-earth-africa',
    eyebrow: '1,500+ PEOPLE IMPACTED ACROSS 2 SQ KMS',
    headline: 'A Ministry of Hope Anchored in Gitombo Village',
    summary: 'Over 25 sponsored graduates have advanced to high schools and colleges across Kenya — with 6 graduating from college between 2025 and 2026.',
    links: [
      { label: 'Alumni & Sponsored Cohort', sub: '6 college graduates in 2025–26', href: '/alumni', icon: 'fa-solid fa-award' },
      { label: 'Sunday School & Youth', sub: '100+ children every Sunday', href: '/student-life', icon: 'fa-solid fa-church' },
      { label: 'Our Faith History (2014)', sub: 'From 3 learners in a mabati room', href: '/history', icon: 'fa-solid fa-landmark' },
      { label: 'Campus Directions', sub: "Gitombo 'B', Kiambu (40km from Nairobi)", href: '/contact', icon: 'fa-solid fa-location-dot' }
    ]
  }
];

export default function AudienceRoleHub() {
  const [activeId, setActiveId] = useState('parent');
  const [copied, setCopied] = useState(false);

  const active = ROLES.find(r => r.id === activeId) || ROLES[0];

  const handleCopyPaybill = () => {
    navigator.clipboard?.writeText('644700');
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section className="audience-role-section" aria-label="Personalized Role Gateway">
      <div className="wrapper">
        <div className="audience-role-card">
          <div className="audience-role-top">
            <div className="audience-prompt">
              <span className="audience-prompt-badge">
                <i className="fa-solid fa-compass" /> QUICK PATHWAY FINDER
              </span>
              <h3>I am a&hellip;</h3>
            </div>

            <div className="audience-tabs" role="tablist" aria-label="Select your role">
              {ROLES.map(role => {
                const selected = role.id === active.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(role.id)}
                    className={`audience-tab-btn ${selected ? 'active' : ''}`}
                  >
                    <i className={role.icon} />
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="audience-role-body" role="tabpanel">
            <div className="audience-role-intro">
              <span className="audience-eyebrow">{active.eyebrow}</span>
              <h4>{active.headline}</h4>
              <p>{active.summary}</p>
              {active.id === 'donor' && (
                <button type="button" onClick={handleCopyPaybill} className="audience-copy-pill">
                  <i className="fa-solid fa-mobile-screen-button" />
                  <span>{copied ? '✓ Copied Paybill 644700!' : 'Copy M-Pesa Paybill: 644700 (Acc: 005003818401)'}</span>
                </button>
              )}
            </div>

            <div className="audience-links-grid">
              {active.links.map((lnk, idx) =>
                lnk.external ? (
                  <a
                    key={idx}
                    href={lnk.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="audience-shortcut-tile"
                  >
                    <div className="ast-icon">
                      <i className={lnk.icon} />
                    </div>
                    <div className="ast-text">
                      <strong>{lnk.label}</strong>
                      <small>{lnk.sub}</small>
                    </div>
                    <i className="fa-solid fa-arrow-up-right-from-square ast-arrow" />
                  </a>
                ) : (
                  <Link key={idx} href={lnk.href} className="audience-shortcut-tile">
                    <div className="ast-icon">
                      <i className={lnk.icon} />
                    </div>
                    <div className="ast-text">
                      <strong>{lnk.label}</strong>
                      <small>{lnk.sub}</small>
                    </div>
                    <i className="fa-solid fa-chevron-right ast-arrow" />
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
