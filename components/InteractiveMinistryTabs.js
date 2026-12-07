'use client';
import { useState } from 'react';
import Link from 'next/link';

const MINISTRIES = [
  {
    id: 'sunday-school',
    tab: 'Sunday School',
    badge: 'MINISTRY TO THE CHILDREN',
    title: 'Sunday School & Weekly Chapel Discipleship',
    stat: '100+ Children Every Sunday',
    image: '/images/campus/event-bible.jpg',
    description:
      'PAAV-Gitombo provides joyful spiritual guidance for children through our Sunday School and weekday chapel program. Every Sunday, our teachers take turns teaching chapters of the Bible in engaging, interactive sessions.',
    bullets: [
      'Roughly 100 children from Gitombo attend Sunday School every week at Baraka & Imani Houses',
      'Clean drinking water from our 820-foot 2013 borehole & nutritious daily campus meals',
      'Annual Bible Week celebrations and Youth With a Difference mentorship'
    ],
    ctaLabel: 'Explore Student Spiritual Life',
    ctaHref: '/student-life'
  },
  {
    id: 'sponsorship',
    tab: 'Sponsorship Program',
    badge: 'SECONDARY & HIGHER EDUCATION',
    title: '100% High School & College Sponsorship Program',
    stat: '25+ Scholars • 6 College Grads (2025–26)',
    image: '/images/campus/graduation-2026.jpg',
    description:
      'Designed so academically gifted children from Gitombo whose families cannot afford secondary or higher education never lose hope. PAAV funds 100% of external secondary school and college fees for each sponsored scholar.',
    bullets: [
      'Over 25 young people from Gitombo supported into secondary & tertiary institutions',
      'Cohort of 6 sponsored students graduated from college between 2025 and 2026',
      'Bridging scholars to university while we build Gitombo’s own Senior School'
    ],
    ctaLabel: 'Sponsor a Gitombo Scholar',
    ctaHref: '/donate'
  },
  {
    id: 'pillars',
    tab: 'Pillars Program',
    badge: 'MINISTRY TO THE PARENTS',
    title: 'Pillars Family Entrepreneurship & Micro-Loans',
    stat: '2-Pronged Family Empowerment',
    image: '/images/campus/pillars-study.jpg',
    description:
      'An empowerment initiative aiding parents and staff at PAAV-Gitombo to start and grow small businesses so household incomes stabilize alongside their children’s education.',
    bullets: [
      'Practical training in business planning, financial management, and marketing',
      'Seed micro-loans issued upon completion of training to launch family enterprises',
      'Weekly Bible study anchoring families in integrity, stewardship, and diligence'
    ],
    ctaLabel: 'Support Community Ministries',
    ctaHref: '/donate'
  },
  {
    id: 'staff-ministry',
    tab: 'Ministry to Staff',
    badge: 'FACULTY FELLOWSHIP',
    title: 'Holistic Development & Weekly Staff Bible Study',
    stat: 'Wednesdays • 4:00 PM – 5:00 PM',
    image: '/images/campus/staff-team-2.jpg',
    description:
      'PAAV-Gitombo invests deeply in the spiritual and professional growth of all 20+ teachers and support staff. Every Wednesday afternoon, staff gather for dedicated Bible study and mutual encouragement.',
    bullets: [
      'Weekly Wednesday 4–5 PM Bible study deepening Scripture knowledge and faith',
      'Teachers co-facilitate Sunday School and mentor learners with Christ-like love',
      'Creating dignified local employment for families in Kiambu County'
    ],
    ctaLabel: 'Meet Our Leadership & Team',
    ctaHref: '/about/leadership'
  }
];

const CLUBS = [
  {
    id: 'agriculture',
    tab: 'Agriculture 4K Club',
    badge: 'SUSTAINABLE FARMING',
    title: 'Hands-On 4K Agriculture & Nutrition Club',
    stat: 'Rabbits, Dairy Cows & Gardens',
    image: '/images/campus/club-agriculture.jpg',
    description:
      'Agriculture remains the backbone of Kenya’s economy, and our 4K Club prepares children to embrace it with innovation and sustainability right on our Gitombo grounds.',
    bullets: [
      'Learners care for rabbits, dairy cows, and flourishing vegetable gardens',
      'Practical modern farming skills aligned with CBC Agriculture & Nutrition',
      'Fresh farm produce supporting our daily nutritious school meals'
    ],
    ctaLabel: 'Explore Co-Curricular Life',
    ctaHref: '/co-curricular'
  },
  {
    id: 'debate',
    tab: 'Thursday Debate',
    badge: 'PUBLIC SPEAKING & LEADERSHIP',
    title: 'Weekly Thursday Debate & Oratory Club',
    stat: 'Every Thursday Afternoon',
    image: '/images/campus/club-debate.png',
    description:
      'Every Thursday, our debate club comes alive with energy as learners tackle weekly motions — sharpening critical thinking, confidence in public speaking, and research habits.',
    bullets: [
      'Weekly structured debates building articulate, thoughtful young leaders',
      'Cultivates teamwork, active listening, and evidence-based reasoning',
      'Prepares Primary and Junior School learners for leadership roles'
    ],
    ctaLabel: 'Ask About Our Programs',
    ctaHref: '/contact'
  },
  {
    id: 'music',
    tab: 'Music Program',
    badge: 'EXPRESSIVE & SPIRITUAL ARTS',
    title: 'Instrumental Music, Descant Recorder & Choir',
    stat: 'Keyboard, Guitar, Drums & Recorder',
    image: '/images/campus/music-recorder.png',
    description:
      'Music at PAAV-Gitombo is both expressive and spiritual. Guided by a professional music teacher, learners master multiple instruments, compose original pieces, and lead weekly choir worship.',
    bullets: [
      'Hands-on training on keyboard, piano, drums, guitar, and descant recorder',
      'Weekly choir rehearsals and original student musical compositions',
      'Drama and creative performances during term closing days and chapel'
    ],
    ctaLabel: 'See Music & Arts Gallery',
    ctaHref: '/gallery'
  },
  {
    id: 'sports',
    tab: 'Sports & Chess',
    badge: 'FITNESS & STRATEGIC MINDS',
    title: 'Athletics, Ball Games & Champion Chess',
    stat: 'Football, Volleyball, Netball & Chess',
    image: '/images/campus/club-chess.jpg',
    description:
      'Sports at PAAV are an avenue for discipline, teamwork, and physical wellness, paired with indoor strategic board games where our learners excel remarkably at chess.',
    bullets: [
      'Football, volleyball, netball, and track athletics on our green school field',
      'Dedicated sports teachers keeping every learner active and healthy',
      'Indoor chess and board games sharpening strategic concentration'
    ],
    ctaLabel: 'Explore Sports & Clubs',
    ctaHref: '/co-curricular'
  },
  {
    id: 'computer',
    tab: 'Computer Training',
    badge: 'DIGITAL LITERACY LAB',
    title: 'Equipped ICT & Computer Training Laboratory',
    stat: 'Guided by 2 IT Specialists',
    image: '/images/campus/club-computer.png',
    description:
      'To prepare rural learners for the digital age, PAAV runs a well-equipped computer room where two dedicated IT personnel mentor children in practical computing and research.',
    bullets: [
      'Hands-on computer skills from foundational typing to digital research',
      'Two IT specialists guiding Upper Primary and Junior School projects',
      'Bridging the digital divide so Gitombo learners thrive in STEM careers'
    ],
    ctaLabel: 'Tour Campus Laboratories',
    ctaHref: '/facilities'
  }
];

export default function InteractiveMinistryTabs() {
  const [group, setGroup] = useState('ministries'); // 'ministries' | 'clubs'
  const [activeIdx, setActiveIdx] = useState(0);

  const items = group === 'ministries' ? MINISTRIES : CLUBS;
  const current = items[activeIdx] || items[0];

  const switchGroup = (nextGroup) => {
    setGroup(nextGroup);
    setActiveIdx(0);
  };

  return (
    <section className="ssa-story-tabs-section" id="pillars">
      <div className="wrapper">
        <div className="ssa-story-header">
          <div>
            <span className="lead-badge">MORE THAN ACADEMICS &bull; THE PAAV-GITOMBO WAY</span>
            <h2>Transforming Children, Families &amp; Gitombo Village</h2>
          </div>

          <div className="ssa-mode-toggle" role="group" aria-label="Program category">
            <button
              type="button"
              onClick={() => switchGroup('ministries')}
              className={`ssa-mode-btn ${group === 'ministries' ? 'active' : ''}`}
            >
              <i className="fa-solid fa-hands-holding-child" /> 4 Community Ministries
            </button>
            <button
              type="button"
              onClick={() => switchGroup('clubs')}
              className={`ssa-mode-btn ${group === 'clubs' ? 'active' : ''}`}
            >
              <i className="fa-solid fa-futbol" /> 5 Extracurricular Clubs
            </button>
          </div>
        </div>

        {/* PILL TABS */}
        <div className="ssa-pill-bar" role="tablist">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              onClick={() => setActiveIdx(idx)}
              className={`ssa-pill-tab ${idx === activeIdx ? 'active' : ''}`}
            >
              <span>0{idx + 1}.</span> {item.tab}
            </button>
          ))}
        </div>

        {/* INTERACTIVE FEATURE STAGE */}
        <div className="ssa-feature-stage">
          <div
            className="ssa-stage-media"
            style={{ backgroundImage: `url('${current.image}')` }}
            role="img"
            aria-label={current.title}
          >
            <div className="ssa-stage-overlay" />
            <span className="ssa-stage-stat">
              <i className="fa-solid fa-sparkles" style={{ color: 'var(--gold-accent)' }} /> {current.stat}
            </span>
          </div>

          <div className="ssa-stage-content">
            <span className="ssa-stage-badge">{current.badge}</span>
            <h3>{current.title}</h3>
            <p>{current.description}</p>

            <ul className="ssa-stage-list">
              {current.bullets.map((b, i) => (
                <li key={i}>
                  <i className="fa-solid fa-circle-check" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="ssa-stage-actions">
              <Link href={current.ctaHref} className="button button-gold" style={{ borderRadius: '999px', padding: '12px 26px' }}>
                <span>{current.ctaLabel}</span>
                <i className="fa-solid fa-arrow-right-long" />
              </Link>
              <Link href="/donate" className="ssa-secondary-link">
                Support This Initiative &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
