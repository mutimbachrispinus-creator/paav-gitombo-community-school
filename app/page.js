import Link from 'next/link';
import Slider from '@/components/Slider';
import VmvSlideshow from '@/components/VmvSlideshow';
import VideoShowcase from '@/components/VideoShowcase';
import PictorialGallery from '@/components/PictorialGallery';
import PhotoEngagementBar from '@/components/PhotoEngagementBar';
import AnimatedWordPlay from '@/components/AnimatedWordPlay';
import AudienceRoleHub from '@/components/AudienceRoleHub';
import InteractiveMinistryTabs from '@/components/InteractiveMinistryTabs';
import { calculateInstitutionalPopulation } from '@/lib/population';
import {
  q,
  S,
  schools,
  getSchoolMapsUrl,
  getYearsOfExistence,
  syncHeritageYearsText,
  getVideos,
  getLeadershipMessages,
  getQuickLinks,
  getSeniorAssessmentInfo,
  getGlanceMetrics,
  getParentTestimonials,
  getLearnerTestimonials,
  getAlumniStories,
  getEvents,
  getPhotos
} from '@/lib/db';
import PublicFormEnhancer from '@/components/PublicFormEnhancer';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const sp = (await searchParams) || {};
  const isReviewSubmitted = Boolean(sp?.review_submitted);
  const seniorInfo = getSeniorAssessmentInfo();

  let hero = [];
  let news = [];
  let sch = [];
  let st = {};
  let vids = [];
  let leadMessages = [];
  let quickLinks = [];
  let glanceMetrics = [];
  let approvedTestimonials = [];
  let learnerVoices = [];
  let alumniStories = [];
  let events = [];
  let schoolLifePhotos = [];

  try {
    const [
      heroRes,
      newsRes,
      schRes,
      stRes,
      vidsRes,
      leadMessagesRes,
      quickLinksRes,
      glanceMetricsRes,
      approvedTestimonialsRes,
      learnerVoicesRes,
      alumniStoriesRes,
      eventsRes,
      photosRes
    ] = await Promise.all([
      q('SELECT * FROM hero ORDER BY id DESC').catch(() => []),
      q('SELECT p.*, s.name sname FROM posts p LEFT JOIN schools s ON s.id=p.school_id ORDER BY p.id DESC LIMIT 12').catch(() => []),
      schools().catch(() => []),
      S().catch(() => ({})),
      getVideos(0).catch(() => []),
      getLeadershipMessages(0).catch(() => []),
      getQuickLinks().catch(() => []),
      getGlanceMetrics().catch(() => []),
      getParentTestimonials('approved').catch(() => []),
      getLearnerTestimonials().catch(() => []),
      getAlumniStories(false).catch(() => []),
      getEvents(0).catch(() => []),
      getPhotos().catch(() => [])
    ]);

    hero = Array.isArray(heroRes) ? heroRes : [];
    news = Array.isArray(newsRes) ? newsRes : [];
    sch = (Array.isArray(schRes) ? schRes : []).filter(s => s && s.slug !== 'paav-senior');
    st = stRes || {};
    vids = Array.isArray(vidsRes) ? vidsRes : [];
    leadMessages = Array.isArray(leadMessagesRes) ? leadMessagesRes : [];
    quickLinks = Array.isArray(quickLinksRes) ? quickLinksRes : [];
    glanceMetrics = Array.isArray(glanceMetricsRes) ? glanceMetricsRes : [];
    approvedTestimonials = Array.isArray(approvedTestimonialsRes) ? approvedTestimonialsRes : [];
    learnerVoices = Array.isArray(learnerVoicesRes) ? learnerVoicesRes : [];
    alumniStories = Array.isArray(alumniStoriesRes) ? alumniStoriesRes : [];
    events = Array.isArray(eventsRes) ? eventsRes : [];
    schoolLifePhotos = Array.isArray(photosRes) ? photosRes : [];
  } catch (err) {
    console.warn('[Home Data Fetch Fallback]:', err?.message);
  }

  const years = getYearsOfExistence();
  const popSummary = calculateInstitutionalPopulation(sch);

  const slides = hero.length
    ? hero.map(h => ({
        id: h.id,
        image: h.image,
        headline: syncHeritageYearsText(h.headline),
        sub: syncHeritageYearsText(h.sub),
        button_text: h.button_text,
        button_link: h.button_link,
        button_alt_text: h.button_alt_text,
        button_alt_link: h.button_alt_link
      }))
    : [
        {
          image: '/images/campus/club-computer.png',
          headline: 'PAAV-GITOMBO COMMUNITY SCHOOL',
          sub: 'More Than Academics — Transforming Hearts, Minds, Bodies and Souls of Tomorrow’s Leaders',
          button_text: 'Discover More',
          button_link: '/#pillars',
          button_alt_text: 'Book A Visit',
          button_alt_link: '/contact#visit'
        },
        {
          image: '/images/campus/sports-exercise.jpg',
          headline: 'HOLISTIC CHARACTER & ADVENTURE',
          sub: 'Cultivating sportsmanship, physical resilience, teamwork, and Christian leadership on expansive green grounds',
          button_text: 'Sports & Co-Curricular',
          button_link: '/quick-links/sports-fixtures',
          button_alt_text: 'Our Campuses',
          button_alt_link: '/#schools'
        },
        {
          image: '/images/campus/library-reading.jpg',
          headline: `${years} YEARS OF ACADEMIC DISTINCTION`,
          sub: 'Outstanding KPSEA (EE — Exceeding Expectations) and KJSEA (ME1) distinction, with maiden Senior School B+ university transition',
          button_text: 'Academic Curriculum',
          button_link: '/about#academics',
          button_alt_text: 'Apply Now',
          button_alt_link: '/contact'
        }
      ];

  // If there is an explicit Director statement, prioritize it; otherwise use the first published leadership message
  const directorLeader = leadMessages.find(m => /director/i.test(m.role || ''));
  const rawPrimary = directorLeader || leadMessages[0] || null;
  const primaryLeader = rawPrimary
    ? {
        ...rawPrimary,
        message: syncHeritageYearsText(rawPrimary.message || '')
      }
    : null;
  const secondaryLeaders = primaryLeader
    ? leadMessages.filter(m => m.id !== primaryLeader.id)
    : [];

  return (
    <>
      <Slider slides={slides} base="" />

      {/* FLOATING ARCHITECTURAL GATEWAY DOCK */}
      <section className="quick-overview-bar" aria-label="Key Gateways">
        <div className="wrapper">
          <div className="overview-grid">
            <Link href="/#schools" className="overview-card">
              <div className="overview-icon-box">
                <i className="fa-solid fa-graduation-cap" />
              </div>
              <div className="overview-meta">
                <h4>3 CBC School Levels</h4>
                <p>ECD Education &bull; Primary &bull; Junior School</p>
              </div>
              <span className="overview-arrow" aria-hidden="true"><i className="fa-solid fa-arrow-up-right-from-square" /></span>
            </Link>

            <Link href="/student-life" className="overview-card">
              <div className="overview-icon-box">
                <i className="fa-solid fa-bowl-food" />
              </div>
              <div className="overview-meta">
                <h4>Daily Meals &amp; Care</h4>
                <p>Nutritious meals, textbooks &amp; Sunday School</p>
              </div>
              <span className="overview-arrow" aria-hidden="true"><i className="fa-solid fa-arrow-up-right-from-square" /></span>
            </Link>

            <Link href="/donate" className="overview-card">
              <div className="overview-icon-box">
                <i className="fa-solid fa-hand-holding-heart" />
              </div>
              <div className="overview-meta">
                <h4>Sponsor &amp; Build Senior</h4>
                <p>Senior School Campaign &amp; Scholarships</p>
              </div>
              <span className="overview-arrow" aria-hidden="true"><i className="fa-solid fa-arrow-up-right-from-square" /></span>
            </Link>

            <Link href="/contact#visit" className="overview-card">
              <div className="overview-icon-box">
                <i className="fa-regular fa-calendar-check" />
              </div>
              <div className="overview-meta">
                <h4>Visit Gitombo Campus</h4>
                <p>Gitombo &apos;B&apos;, Komothai, Kiambu County</p>
              </div>
              <span className="overview-arrow" aria-hidden="true"><i className="fa-solid fa-arrow-up-right-from-square" /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* DALLAS ISD INSPIRED "I AM A..." PERSONA QUICK-ACTION HUB */}
      <AudienceRoleHub />

      {/* COMMUNITY VOICES & PERSPECTIVES FAST-NAV RIBBON */}
      <section className="voices-nav-ribbon" aria-label="Community Perspectives Directory">
        <div className="wrapper">
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span className="lead-badge">VOICES OF OUR SCHOOL COMMUNITY</span>
            <h3 style={{ fontSize: 'clamp(22px, 2.5vw, 32px)', color: 'var(--heading-ink)', margin: '4px 0 8px', fontFamily: 'var(--font-display)' }}>
              Reflections from School Heads, Parents, Scholars &amp; Alumni
            </h3>
            <p style={{ fontSize: '15px', color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto' }}>
              Explore firsthand accounts, governance insights, and transformation stories across our Gitombo community.
            </p>
          </div>

          <div className="voices-directory-grid">
            <Link href="/leadership" className="voice-link-card panel-reveal">
              <div className="voice-link-icon crimson">
                <i className="fa-solid fa-user-tie" />
              </div>
              <div>
                <strong>School Heads &amp; Leadership</strong>
                <small>Governance &amp; Remarks &rarr;</small>
              </div>
            </Link>

            <Link href="#parent-reviews" className="voice-link-card panel-reveal">
              <div className="voice-link-icon gold">
                <i className="fa-solid fa-comments" />
              </div>
              <div>
                <strong>Parent Endorsements</strong>
                <small>Verified Parent Reviews &rarr;</small>
              </div>
            </Link>

            <Link href="/alumni" className="voice-link-card panel-reveal">
              <div className="voice-link-icon crimson">
                <i className="fa-solid fa-graduation-cap" />
              </div>
              <div>
                <strong>Alumni Stories &amp; Impact</strong>
                <small>Where Our Alumni Lead &rarr;</small>
              </div>
            </Link>

            <Link href="/student-life" className="voice-link-card panel-reveal">
              <div className="voice-link-icon obsidian">
                <i className="fa-solid fa-book-open-reader" />
              </div>
              <div>
                <strong>Learner Perspectives</strong>
                <small>Student Life &amp; Voices &rarr;</small>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* PAAV-GITOMBO AT A GLANCE */}
      <section className="at-a-glance-section" aria-label="PAAV-Gitombo at a Glance">
        <div className="wrapper">
          <div style={{ textAlign: 'center', marginBottom: '38px' }}>
            <span style={{ color: 'var(--gold-accent)', fontSize: '12px', fontWeight: 800, letterSpacing: '2.5px', textTransform: 'uppercase' }}>
              DISTINCTION BY NUMBERS
            </span>
            <h2 style={{ color: '#ffffff', fontSize: 'clamp(28px, 3vw, 40px)', fontFamily: 'var(--font-display)', margin: '8px 0 0' }}>
              PAAV-Gitombo at a Glance
            </h2>
            <div className="gold-divider" style={{ margin: '14px auto 0' }} />
          </div>

          <div className="at-a-glance-grid">
            {glanceMetrics.map((m, idx) => (
              <div key={m.id || idx} className="at-a-glance-card">
                <div className="stat-num">{m.stat_value}</div>
                <div className="stat-label">{m.stat_label}</div>
                <div className="stat-desc">{m.stat_desc}</div>
              </div>
            ))}
          </div>

          {/* ABOUT GITOMBO VILLAGE & 3 AUTHENTIC SCHOOL LEVELS */}
          <div className="population-tally-container" style={{
            marginTop: '36px',
            background: 'linear-gradient(145deg, rgba(245, 148, 27, 0.14) 0%, rgba(14, 18, 26, 0.65) 100%)',
            backdropFilter: 'blur(12px)',
            border: '1.5px solid rgba(245, 148, 27, 0.5)',
            borderRadius: '18px',
            padding: '28px 30px',
            color: '#ffffff'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div style={{ maxWidth: '720px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--gold-accent)', letterSpacing: '1.8px', textTransform: 'uppercase' }}>
                  ABOUT GITOMBO VILLAGE &bull; COMMUNITY DAY SCHOOL
                </span>
                <h3 style={{ margin: '4px 0 6px', fontSize: 'clamp(19px, 2.1vw, 25px)', color: '#ffffff', fontFamily: 'var(--font-display)' }}>
                  Over 220+ Learners Across 3 CBC School Levels (ECD, Primary &amp; Junior School)
                </h3>
                <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.65 }}>
                  Located about 40 km from Nairobi and home to roughly 1,500 residents, Gitombo Village largely depends on subsistence farming and casual labor. PAAV-Gitombo operates as a supportive <strong>Community Day School</strong> — providing education, nutritious daily meals, textbooks, and mentorship across three CBC levels while impacting the entire community through Sunday School, Youth With a Difference, and the Pillars Ministry.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ background: 'rgba(245, 148, 27, 0.22)', border: '1px solid rgba(245, 148, 27, 0.55)', padding: '10px 18px', borderRadius: '12px', textAlign: 'center' }}>
                  <span className="stat-num" style={{ display: 'block', fontSize: '21px', fontWeight: 800, color: '#FDE68A' }}>220+</span>
                  <small style={{ fontSize: '11px', color: '#ffffff' }}>Day Learners</small>
                </div>
                <div style={{ background: 'rgba(245, 148, 27, 0.14)', border: '1px solid rgba(245, 148, 27, 0.4)', padding: '10px 18px', borderRadius: '12px', textAlign: 'center' }}>
                  <span className="stat-num" style={{ display: 'block', fontSize: '21px', fontWeight: 800, color: '#ffffff' }}>3</span>
                  <small style={{ fontSize: '11px', color: '#f1f5f9' }}>CBC School Levels</small>
                </div>
                <div style={{ background: 'rgba(128, 16, 32, 0.5)', border: '1px solid rgba(245, 148, 27, 0.45)', padding: '10px 18px', borderRadius: '12px', textAlign: 'center' }}>
                  <span className="stat-num" style={{ display: 'block', fontSize: '21px', fontWeight: 800, color: '#FDE68A' }}>100%</span>
                  <small style={{ fontSize: '11px', color: '#f1f5f9' }}>Daily Meals &amp; Books</small>
                </div>
              </div>
            </div>

            {/* BREAKDOWN GRID ACROSS THE 3 AUTHENTIC SCHOOL LEVELS */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '14px',
              paddingTop: '18px',
              borderTop: '1px solid rgba(245, 148, 27, 0.28)'
            }}>
              {popSummary.schools.map((ps, idx) => (
                <Link
                  key={ps.slug || idx}
                  href={`/s/${ps.slug}`}
                  style={{
                    display: 'block',
                    background: 'linear-gradient(145deg, rgba(245, 148, 27, 0.16) 0%, rgba(10, 14, 22, 0.65) 100%)',
                    borderRadius: '14px',
                    padding: '16px 18px',
                    border: '1px solid rgba(245, 148, 27, 0.42)',
                    borderLeft: '4px solid var(--gold-accent)',
                    transition: 'all 0.25s ease',
                    textDecoration: 'none',
                    color: 'inherit'
                  }}
                  className="population-division-card"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '15px', color: '#FDE68A' }}>
                      {ps.name}
                    </strong>
                    <span style={{ fontSize: '11.5px', color: 'var(--gold-accent)', fontWeight: 700 }}>
                      View Level &rarr;
                    </span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.85)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span>&bull; Stage: <strong style={{ color: '#ffffff' }}>{ps.level}</strong></span>
                    <span>&bull; Mode: <strong style={{ color: '#FDE68A' }}>Community Day School (Meals &amp; Books)</strong></span>
                    <span style={{ borderTop: '1px dashed rgba(245,148,27,0.3)', paddingTop: '5px', marginTop: '3px' }}>
                      &bull; Class Ratio: <strong style={{ color: 'var(--gold-accent)' }}>{ps.ratio}</strong> ({ps.totalLearners}+ {ps.unit})
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* OUR SCHOOL INTRODUCTION & SENIOR SCHOOL CAMPAIGN SPOTLIGHT */}
      <section className="text-component">
        <div className="wrapper">
          <span className="lead-badge reveal-on-scroll">
            {st.home_intro_badge || 'OUR SCHOOL • EST. 2014 IN GITOMBO VILLAGE'}
          </span>
          <h2 className="reveal-on-scroll">
            {st.home_intro_heading ? (
              st.home_intro_heading
            ) : (
              <>
                Transforming Lives, One Child at a Time &ndash; Raising Godly{' '}
                <AnimatedWordPlay words={['Leaders', 'Scholars', 'Innovators', 'Stewards', 'Visionaries']} />
              </>
            )}
          </h2>
          <div className="gold-divider reveal-on-scroll" />
          <p className="lead scroll-word-reveal">
            {st.home_intro_lead ||
              'At PAAV-Gitombo Community School, education goes beyond classrooms — it is a ministry of hope. Birthed from the vision of Gitombo native Wanjiru Mukunga in 2003 and opened in 2014 with just three learners and one teacher in a small mabati classroom, the school has grown to over 220+ children and 20+ dedicated teachers and staff.'}
          </p>
          <p className="body-text scroll-word-reveal" style={{ fontSize: '16.5px', lineHeight: 1.85, color: '#475569' }}>
            {st.home_intro_body ||
              "Officially registered in 2022 as PAAV-Gitombo Community Primary and Junior School, we deliver Kenya's Competency-Based Curriculum (CBC) across ECD Education, Primary School, and Junior School. Our approach is holistic: we provide academic excellence, nurture spiritual growth, and encourage learners to explore their talents through music, sports, Thursday debates, ICT computer training, and 4K agriculture. By ensuring each child receives nutritious daily meals and textbooks, we remove barriers that often hinder education in rural communities."}
          </p>

          {/* SENIOR SCHOOL CAPITAL CAMPAIGN SPOTLIGHT CARD */}
          {(() => {
            const targetKes = Math.max(1, Number(st.campaign_target_kes) || 15000000);
            const raisedKes = Math.max(0, Number(st.campaign_raised_kes) || 6850000);
            const pct = Math.min(100, Math.round((raisedKes / targetKes) * 100));
            const taiPaybill = st.tai_paybill || '644700';
            return (
              <div className="home-campaign-spotlight reveal-on-scroll">
                <div className="hcs-left">
                  <span className="hcs-eyebrow">
                    <i className="fa-solid fa-seedling" /> FLAGSHIP CAPITAL CAMPAIGN
                  </span>
                  <h3>{st.campaign_title || "Help Build Gitombo Village's First Senior School"}</h3>
                  <p>
                    {st.campaign_goal_desc ||
                      `Join friends and partners worldwide to ensure zero Grade 9 graduates drop out for lack of fees. Support classroom construction, STEM labs, or sponsor a scholar directly via M-Pesa (${taiPaybill}) or US 501(c)(3).`}
                  </p>
                </div>
                <div className="hcs-right">
                  <div className="hcs-progress-head">
                    <strong>KES {raisedKes.toLocaleString()} Raised</strong>
                    <span>{pct}% of KES {(targetKes / 1000000).toFixed(targetKes % 1000000 === 0 ? 0 : 1)}M Goal</span>
                  </div>
                  <div className="hcs-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div className="hcs-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="hcs-actions">
                    <Link href="/donate" className="button button-gold" style={{ padding: '11px 22px', fontSize: '13px', borderRadius: '999px' }}>
                      <i className="fa-solid fa-hand-holding-heart" /> Donate or Sponsor
                    </Link>
                    <Link href="/facilities#virtual-campus-tour" className="hcs-tour-link">
                      Explore Future Wing &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* THE FOUR PILLARS SECTION (Hearts, Minds, Bodies and Souls - St Andrew's Turi Match) */}
      <section className="four-pillars-section" id="pillars">
        <div className="wrapper">
          <div className="pillars-header">
            <h5>HOLISTIC CHRISTIAN EDUCATION</h5>
            <h2>
              Transforming Hearts, Minds, Bodies &amp; Souls for{' '}
              <AnimatedWordPlay words={['Victory', 'Excellence', 'Distinction', 'Integrity', 'Leadership']} />
            </h2>
            <div className="gold-divider" />
            <p className="lead scroll-word-reveal" style={{ fontSize: '17px', color: '#555', margin: 0 }}>
              Guided by our motto &ldquo;More Than Academics&rdquo;, we educate the whole child through four foundational pillars that equip every learner to thrive academically, spiritually, and socially.
            </p>
          </div>

          <div className="pillars-grid">
            {/* PILLAR 1: MINDS */}
            <div className="pillar-card">
              <div className="pillar-header-img" style={{ backgroundImage: `url('/images/campus/our-school-1.png')` }}>
                <div className="overlay" />
                <span className="pillar-tag">Pillar I</span>
                <div className="pillar-icon-badge">
                  <i className="fa-solid fa-brain" />
                </div>
              </div>
              <div className="pillar-body">
                <h4>Minds &ndash; CBC Excellence</h4>
                <p>
                  Learner-centered CBC instruction across ECD, Primary (KPSEA), and Junior School (KJSEA), supported by our Science Room, Library, and ICT Computer Lab.
                </p>
                <Link href="/academics" className="pillar-link">
                  Academic Curriculum <i className="fa-solid fa-arrow-right-long" />
                </Link>
              </div>
              <PhotoEngagementBar
                photoKey="pillar:minds"
                image="/images/campus/our-school-1.png"
                title="Minds – CBC Excellence"
                category="Pillar I"
                compact={true}
              />
            </div>

            {/* PILLAR 2: HEARTS */}
            <div className="pillar-card">
              <div className="pillar-header-img" style={{ backgroundImage: `url('/images/campus/club-agriculture.jpg')` }}>
                <div className="overlay" />
                <span className="pillar-tag">Pillar II</span>
                <div className="pillar-icon-badge">
                  <i className="fa-solid fa-heart" />
                </div>
              </div>
              <div className="pillar-body">
                <h4>Hearts &ndash; Daily Meals &amp; Care</h4>
                <p>
                  Removing rural barriers to learning by providing nutritious daily meals, textbooks, loving mentorship, and 100% secondary &amp; college scholarships for graduates.
                </p>
                <Link href="/student-life" className="pillar-link">
                  Meals &amp; Ministries <i className="fa-solid fa-arrow-right-long" />
                </Link>
              </div>
              <PhotoEngagementBar
                photoKey="pillar:hearts"
                image="/images/campus/club-agriculture.jpg"
                title="Hearts – Daily Meals & Care"
                category="Pillar II"
                compact={true}
              />
            </div>

            {/* PILLAR 3: BODIES */}
            <div className="pillar-card">
              <div className="pillar-header-img" style={{ backgroundImage: `url('/images/campus/sports-exercise.jpg')` }}>
                <div className="overlay" />
                <span className="pillar-tag">Pillar III</span>
                <div className="pillar-icon-badge">
                  <i className="fa-solid fa-person-running" />
                </div>
              </div>
              <div className="pillar-body">
                <h4>Bodies &ndash; Sports &amp; Adventure</h4>
                <p>
                  Competitive athletics, football, basketball, volleyball, and co-curricular outdoor exploration cultivating physical stamina, grit, and teamwork.
                </p>
                <Link href="/co-curricular" className="pillar-link">
                  Sports Fixtures &amp; Clubs <i className="fa-solid fa-arrow-right-long" />
                </Link>
              </div>
              <PhotoEngagementBar
                photoKey="pillar:bodies"
                image="/images/campus/sports-exercise.jpg"
                title="Bodies – Sports & Adventure"
                category="Pillar III"
                compact={true}
              />
            </div>

            {/* PILLAR 4: SOULS */}
            <div className="pillar-card">
              <div className="pillar-header-img" style={{ backgroundImage: `url('/images/campus/hero-prayer.jpg')` }}>
                <div className="overlay" />
                <span className="pillar-tag">Pillar IV</span>
                <div className="pillar-icon-badge">
                  <i className="fa-solid fa-cross" />
                </div>
              </div>
              <div className="pillar-body">
                <h4>Souls &ndash; Christian Character</h4>
                <p>
                  Rooted in Christian faith and ethics, instilling unwavering courage, integrity, compassion, and servant leadership so pupils impact society with moral purpose.
                </p>
                <Link href="/about#christian" className="pillar-link">
                  Christian Ethos <i className="fa-solid fa-arrow-right-long" />
                </Link>
              </div>
              <PhotoEngagementBar
                photoKey="pillar:souls"
                image="/images/campus/hero-prayer.jpg"
                title="Souls – Christian Character"
                category="Pillar IV"
                compact={true}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SHADY SIDE INSPIRED INTERACTIVE MINISTRIES & CLUBS SHOWCASE */}
      <InteractiveMinistryTabs />

      {/* OUR 3 AUTHENTIC SCHOOL LEVELS (ECD, PRIMARY & JUNIOR SCHOOL) */}
      <section className="program-finder-section" id="schools">
        <span id="programs" style={{ display: 'block', height: 0, overflow: 'hidden' }} aria-hidden="true" />
        <div className="wrapper">
          <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto' }}>
            <span style={{ color: 'var(--gold-dark)', fontSize: '12px', fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase' }}>
              REGISTERED CBC DAY SCHOOL LEVELS
            </span>
            <h2 style={{ fontSize: 'clamp(26px, 2.8vw, 38px)', fontFamily: 'var(--font-display)', color: 'var(--heading-ink)', margin: '6px 0' }}>
              Explore Our 3 School Levels
            </h2>
            <div className="gold-divider" style={{ margin: '12px auto' }} />
            <p style={{ color: '#5B6474', fontSize: '15px' }}>
              Officially registered as PAAV-Gitombo Community Primary and Junior School — offering Christ-centred Competency-Based Curriculum (CBC) education from Playgroup to Grade 9.
            </p>
          </div>

          <div className="program-finder-grid">
            {sch.map(s => (
              <div key={s.id} className="program-card">
                <div
                  className="program-card-img"
                  style={{ backgroundImage: `url('${s.image || '/images/campus/hero-prayer.jpg'}')` }}
                >
                  <span className="program-card-badge">{s.category || 'CBC Level'}</span>
                </div>
                <div className="program-card-body">
                  <h4>{String(s.name || '')}</h4>
                  <div className="program-level">{String(s.level || '')}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '12.5px', color: '#475569', margin: '6px 0 8px', flexWrap: 'wrap' }}>
                    <span>
                      <i className="fa-solid fa-location-dot" style={{ color: 'var(--primary-red)', marginRight: '5px' }} />
                      {s.location || "Gitombo 'B', Komothai, Kiambu County"}
                    </span>
                    <a
                      href={getSchoolMapsUrl(s, st.maps_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary-red)', fontWeight: 700, fontSize: '11.5px', textDecoration: 'none', whiteSpace: 'nowrap' }}
                    >
                      Map &rarr;
                    </a>
                  </div>
                  <p>{s.tagline || s.about?.slice(0, 120) + '...' || 'Christ-centred CBC learning tailored for every child.'}</p>
                  <div className="program-card-meta">
                    <span>
                      <i className="fa-solid fa-sun" style={{ color: 'var(--gold-dark)', marginRight: '5px', fontSize: '11.5px' }} />
                      Mode: <strong>Community Day School</strong>
                    </span>
                    <span>
                      <i className="fa-solid fa-bowl-food" style={{ color: 'var(--primary-red)', marginRight: '5px', fontSize: '11.5px' }} />
                      Support: <strong>Daily Meals &amp; Textbooks</strong>
                    </span>
                  </div>
                  <div className="program-card-actions">
                    <Link href={`/s/${s.slug}`} className="program-action-explore">
                      <span>Explore Level</span>
                      <i className="fa-solid fa-arrow-right" />
                    </Link>
                    <Link href={`/admissions?school=${s.slug}#visit`} className="program-action-apply">
                      <i className="fa-regular fa-calendar-check" />
                      <span>Enrol / Visit</span>
                    </Link>
                  </div>
                </div>
                <PhotoEngagementBar
                  photoKey={`school:${s.slug || s.id}`}
                  image={s.image || '/images/campus/hero-prayer.jpg'}
                  title={String(s.name || '')}
                  caption={String(s.tagline || '')}
                  category={String(s.category || 'CBC Level')}
                  compact={true}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO SHOWCASE SECTION (Admins upload / update video links) */}
      <VideoShowcase videos={vids} />

      {/* SCHOOL PICTORIAL & CAMPUS PHOTO GALLERY (Auto-synced & Smart-Categorized) */}
      {schoolLifePhotos.length > 0 && (
        <section id="gallery" style={{ background: '#ffffff', padding: '75px 0', borderTop: '1px solid #e2e8f0' }}>
          <div className="wrapper">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px', flexWrap: 'wrap', gap: '15px' }} className="reveal-on-scroll">
              <div>
                <span className="lead-badge" style={{ color: 'var(--primary-red)' }}>SCHOOL PICTORIAL &amp; CAMPUS MOMENTS</span>
                <h2 style={{ margin: '6px 0 0', color: 'var(--primary-navy)' }}>PAAV-Gitombo in Pictures</h2>
                <div className="gold-divider" style={{ marginLeft: 0 }} />
              </div>
              <Link href="/pictorial" className="button button-tertiary" style={{ padding: '8px 18px', fontSize: '13px' }}>
                Explore Full Pictorial &rarr;
              </Link>
            </div>

            <PictorialGallery
              photos={schoolLifePhotos}
              compact={true}
              maxCompactItems={12}
              fullPictorialHref="/pictorial"
              fullPictorialLabel="Explore Full School Pictorial"
            />
          </div>
        </section>
      )}

      {/* EXECUTIVE & LEADERSHIP MESSAGE (DIRECTOR / HOI / DEAN / SPORTS MASTER) */}
      {primaryLeader && (
        <section className="director-welcome-section" id="leadership">
          <div className="wrapper">
            <div className="director-container">
              <div className="director-image-wrapper">
                <img
                  src={primaryLeader.image || '/images/campus/page-header-students.png'}
                  alt={primaryLeader.name}
                  className="director-portrait"
                />
                <div className="director-frame-badge">
                  <i className="fa-solid fa-award" style={{ marginRight: '8px', color: 'var(--gold-accent)' }} />
                  {years} Years of Existence
                </div>
                <div style={{ marginTop: '12px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <PhotoEngagementBar
                    photoKey={`leadership:${primaryLeader.id || 'primary'}`}
                    image={primaryLeader.image || '/images/campus/page-header-students.png'}
                    title={primaryLeader.name}
                    caption={primaryLeader.quote || ''}
                    category={primaryLeader.role || 'Leadership'}
                    compact={true}
                  />
                </div>
              </div>

              <div className="director-content">
                <h5>{primaryLeader.role ? primaryLeader.role.toUpperCase() : "EXECUTIVE LEADERSHIP MESSAGE"}</h5>
                <h2 className="reveal-on-scroll">A Tradition of Victory &amp; Academic Eminence</h2>
                <div className="gold-divider reveal-on-scroll" style={{ margin: '0 0 25px 0' }} />
                {primaryLeader.quote && (
                  <div className="director-quote scroll-word-reveal">
                    &ldquo;{primaryLeader.quote}&rdquo;
                  </div>
                )}
                {primaryLeader.message && (
                  <p className="scroll-word-reveal" style={{ whiteSpace: 'pre-line' }}>
                    {primaryLeader.message}
                  </p>
                )}
                <div className="director-signature">
                  {primaryLeader.name}
                </div>
                <span className="director-title">{primaryLeader.title}</span>
              </div>
            </div>

            {secondaryLeaders.length > 0 && (
              <div style={{ marginTop: '45px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {secondaryLeaders.map((lm) => (
                  <div
                    key={lm.id}
                    className="leadership-card panel-reveal"
                    style={{
                      background: '#ffffff',
                      border: '1px solid #dde2ec',
                      borderTop: '4px solid var(--primary-red)',
                      borderRadius: '10px',
                      padding: '24px',
                      boxShadow: '0 8px 24px rgba(30, 35, 42, 0.06)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <img
                        src={lm.image || '/images/campus/page-header-students.png'}
                        alt={lm.name}
                        style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-red)', flexShrink: 0 }}
                      />
                      <div>
                        <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: 800, color: 'var(--primary-red)', background: 'rgba(139, 30, 45, 0.09)', padding: '3px 9px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '4px' }}>
                          {lm.role || 'Leadership'}
                        </span>
                        <h4 style={{ margin: '2px 0', color: '#1E232A', fontSize: '17.5px', fontWeight: 800 }}>{lm.name}</h4>
                        <small style={{ color: '#475569', fontSize: '13px', fontWeight: 600 }}>{lm.title}</small>
                      </div>
                    </div>
                    {lm.quote && (
                      <blockquote style={{ margin: 0, padding: '10px 14px', background: 'var(--soft-bg)', borderLeft: '3px solid var(--primary-red)', borderRadius: '4px', fontStyle: 'italic', color: '#1E232A', fontSize: '14px', fontWeight: 600, lineHeight: 1.55 }}>
                        &ldquo;{lm.quote}&rdquo;
                      </blockquote>
                    )}
                    {lm.message && (
                      <p style={{ margin: 0, color: '#334155', fontSize: '14.5px', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                        {lm.message}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* QUICK LINKS HUB RIBBON */}
      <section style={{ background: '#ffffff', padding: '50px 0', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="wrapper">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
            <div>
              <span style={{ color: 'var(--gold-dark)', fontSize: '12px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase' }}>FAST DIRECTORY</span>
              <h3 style={{ margin: 0, fontFamily: 'Cinzel, serif', color: 'var(--primary-navy)', fontSize: '24px' }}>Essential Quick Links</h3>
            </div>
            <Link href="/quick-links" className="button button-tertiary" style={{ padding: '8px 18px', fontSize: '13px' }}>
              View All Portals &rarr;
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
            {quickLinks.map(l => (
              <Link
                key={l.id}
                href={l.url}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  background: 'var(--soft-bg)',
                  border: '1px solid #dde2ec',
                  borderRadius: '6px',
                  padding: '16px',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'all 0.25s ease'
                }}
                className="quick-gateway-card"
              >
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--primary-navy)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', flexShrink: 0 }}>
                  <i className="fa-solid fa-arrow-up-right-from-square" />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--primary-navy)' }}>{l.title}</h4>
                  <small style={{ color: '#777', fontSize: '12px' }}>{l.category}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SLIDESHOW (VISION, MISSION, VALUES) */}
      <VmvSlideshow
        vision={st.vision}
        mission={st.mission}
        values={st.values}
        motto={st.motto}
      />

      {/* NEWS POSTS (TURI SPLIT SLIDER LAYOUT) */}
      <section className="news-posts-section">
        <div className="wrapper">
          <div className="news-split-container">
            <div className="news-static-box">
              <h5>WHAT&apos;S HAPPENING</h5>
              <h3>Latest News &amp; Stories</h3>
              <div className="line" />
              <p>Stay informed with updates on examinations, co-curricular highlights, academic symposiums, and admissions across all PAAV-Gitombo campuses.</p>
              <Link className="button button-secondary" href="/news">
                All News &amp; Updates
              </Link>
            </div>

            <div className="news-grid">
              {news.map(p => (
                <div key={p.id} className="single-news-item">
                  <Link className="single-news-image" href={`/news/${p.slug}`}>
                    <img src={p.image || '/images/campus/our-school-1.png'} alt={p.title} />
                    <div className="news-arrow-badge">
                      <i className="fa-solid fa-arrow-right-long" />
                    </div>
                  </Link>
                  <div className="single-news-content">
                    <h6>{p.category || p.sname || 'School News'}</h6>
                    <h4>
                      <Link href={`/news/${p.slug}`}>{p.title}</Link>
                    </h4>
                    <p className="excerpt">
                      {p.body ? p.body.slice(0, 130) + '...' : 'Read the latest updates and announcements.'}
                    </p>
                    <span className="news-date">
                      <i className="fa-regular fa-calendar" style={{ marginRight: '6px' }} />
                      {p.created ? p.created.slice(0, 10) : '2026-11-01'}
                    </span>
                  </div>
                  <PhotoEngagementBar
                    photoKey={`news:${p.slug || p.id}`}
                    image={p.image || '/images/campus/our-school-1.png'}
                    title={p.title}
                    caption={p.body ? p.body.slice(0, 200) : ''}
                    category={p.category || p.sname || 'School News'}
                    compact={true}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* UPCOMING CALENDAR EVENTS & ANNOUNCEMENTS (Set by Admin) */}
      <section className="events-calendar-section" id="events" style={{ background: '#ffffff', padding: '75px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="wrapper">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '35px', flexWrap: 'wrap', gap: '15px' }} className="reveal-on-scroll">
            <div>
              <span className="lead-badge" style={{ color: 'var(--primary-red)' }}>DATES FOR YOUR DIARY</span>
              <h2 style={{ margin: '6px 0 0', color: 'var(--primary-navy)' }}>Upcoming Events &amp; Announcements</h2>
              <div className="gold-divider" style={{ marginLeft: 0 }} />
            </div>
            <Link href="/quick-links/term-dates" className="button button-tertiary" style={{ padding: '8px 18px', fontSize: '13px' }}>
              Full Term Calendar &amp; VISOs &rarr;
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '22px' }}>
            {events.map((ev, idx) => {
              const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
              let day = '15';
              let month = 'NOV';
              try {
                const parts = String(ev?.event_date || '').split('-');
                if (parts.length >= 3) {
                  day = parts[2].slice(0, 2).padStart(2, '0');
                  const mIdx = parseInt(parts[1], 10) - 1;
                  month = monthNames[mIdx] || 'NOV';
                }
              } catch {}

              return (
                <div
                  key={ev.id || idx}
                  className={`reveal-on-scroll reveal-delay-${(idx % 4) + 1}`}
                  style={{
                    background: 'var(--soft-bg)',
                    borderRadius: '8px',
                    border: '1px solid #dde2ec',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease'
                  }}
                >
                  <div>
                    {/* DATE BLOCK & CATEGORY */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                      <div style={{
                        width: '56px',
                        height: '60px',
                        background: 'linear-gradient(135deg, var(--primary-red), var(--primary-navy))',
                        color: '#ffffff',
                        borderRadius: '6px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(139,30,45,0.22)'
                      }}>
                        <span style={{ fontSize: '20px', fontWeight: 800, lineHeight: 1 }}>{day}</span>
                        <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', marginTop: '2px' }}>{month}</span>
                      </div>
                      <div>
                        <span style={{
                          background: 'rgba(139,30,45,0.08)',
                          color: 'var(--primary-red)',
                          padding: '3px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}>
                          {ev.category}
                        </span>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                          <i className="fa-regular fa-clock" style={{ marginRight: '4px' }} />
                          {ev.event_time}
                        </div>
                      </div>
                    </div>

                    <h4 style={{ fontSize: '17px', color: 'var(--primary-navy)', margin: '0 0 8px', lineHeight: 1.4 }}>
                      {ev.title}
                    </h4>

                    {ev.description && (
                      <p style={{ fontSize: '13.5px', color: '#555', lineHeight: 1.55, margin: '0 0 12px' }}>
                        {ev.description}
                      </p>
                    )}
                  </div>

                  <div style={{ paddingTop: '12px', borderTop: '1px dashed #d5dce8', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#777' }}>
                    <span>
                      <i className="fa-solid fa-location-dot" style={{ marginRight: '5px', color: 'var(--primary-red)' }} />
                      {ev.location ? ev.location.slice(0, 24) + '...' : 'Main Campus'}
                    </span>
                    <span style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                      {ev.school_name || 'All Campuses'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 1. TESTIMONIALS & TRUST (APPROVED PARENT REVIEWS) */}
      <section className="testimonials-section" id="parent-reviews">
        <div className="wrapper">
          {/* TOAST ON SUCCESSFUL REVIEW SUBMISSION */}
          {isReviewSubmitted && (
            <div style={{
              background: '#d4edda',
              color: '#155724',
              borderRadius: '8px',
              padding: '24px',
              marginBottom: '35px',
              borderLeft: '6px solid #28a745',
              textAlign: 'center',
              boxShadow: '0 6px 20px rgba(0,0,0,0.06)'
            }}>
              <i className="fa-solid fa-circle-check" style={{ fontSize: '36px', color: '#28a745', marginBottom: '8px' }} />
              <h3 style={{ margin: '0 0 6px', fontSize: '20px' }}>Review Submitted Successfully!</h3>
              <p style={{ margin: 0, fontSize: '15px' }}>
                Thank you for your feedback! Your review has been forwarded to the General School Administrator for moderation and will appear on the landing page once approved.
              </p>
            </div>
          )}

          <div className="testimonials-header reveal-on-scroll">
            <h5>TESTIMONIALS &amp; PARENT VOICES</h5>
            <h3>What Parents Say About PAAV-Gitombo</h3>
            <div className="gold-divider" />
            <p style={{ maxWidth: '680px', margin: '10px auto 0', color: '#666', fontSize: '15px' }}>
              Real perspectives from our parent community across our Early Learning, Primary, Junior Secondary (JSS), and Senior High Schools.
            </p>
          </div>

          <div className="testimonials-grid">
            {approvedTestimonials.map((t, idx) => {
              const stars = Math.max(1, Math.min(5, Math.round(Number(t?.rating) || 5)));
              const initial = (t?.parent_name ? String(t.parent_name).trim().charAt(0) : 'P') || 'P';
              return (
                <div key={t.id || t.parent_name || idx} className={`testimonial-card reveal-on-scroll reveal-delay-${(idx % 3) + 1}`}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div className="quote-icon"><i className="fa-solid fa-quote-left" /></div>
                      <div style={{ color: 'var(--gold-accent)', fontSize: '15px' }}>
                        {'★'.repeat(stars)}
                      </div>
                    </div>
                    <p className="testimonial-text">&ldquo;{t.comment}&rdquo;</p>
                  </div>
                  <div className="testimonial-author">
                    <div className="author-avatar">{initial}</div>
                    <div className="author-info">
                      <h4>{t.parent_name}</h4>
                      <span>{t.relationship || 'Parent'} &bull; {t.grade_or_division}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PARENT COMMENT SUBMISSION FORM */}
          <div className="reveal-on-scroll entry-panel-card" style={{
            marginTop: '50px',
            background: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 6px 25px rgba(0,0,0,0.06)',
            borderTop: '4px solid var(--gold-accent)',
            maxWidth: '850px',
            width: '100%',
            boxSizing: 'border-box',
            margin: '50px auto 0'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--gold-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                SHARE YOUR PERSPECTIVE
              </span>
              <h4 style={{ fontSize: '22px', color: 'var(--primary-navy)', margin: '6px 0 8px' }}>
                Are You a PAAV-Gitombo Parent or Guardian?
              </h4>
              <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
                We welcome your reflections on your child&apos;s academic progress, clubs, and Christ-centred day school experience. Submissions are reviewed by the school administrator before publication.
              </p>
            </div>

            <PublicFormEnhancer />
            <form action="/api/public/submit?action=submitParentReview" method="POST" data-public-action="submitParentReview" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div className="form-group">
                <label>Parent / Guardian Full Name *</label>
                <input name="parent_name" placeholder="e.g. Mrs. Jane Kimani" required />
              </div>

              <div className="form-group">
                <label>Learner&apos;s Name (Optional)</label>
                <input name="learner_name" placeholder="e.g. Samuel Kimani" />
              </div>

              <div className="form-group">
                <label>School &amp; Grade / Class *</label>
                <input name="grade_or_division" placeholder="e.g. Grade 7 JSS or Form 2 Senior" required />
              </div>

              <div className="form-group">
                <label>Rating (1 to 5 Stars) *</label>
                <select name="rating" defaultValue="5">
                  <option value="5">★★★★★ (5 Stars - Exceptional)</option>
                  <option value="4">★★★★☆ (4 Stars - Highly Satisfied)</option>
                  <option value="3">★★★☆☆ (3 Stars - Good)</option>
                  <option value="2">★★☆☆☆ (2 Stars - Fair)</option>
                  <option value="1">★☆☆☆☆ (1 Star - Needs Improvement)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input name="phone" placeholder="+254 722 000 000" />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input name="email" type="email" placeholder="jane.kimani@example.com" />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Your Comment / Review *</label>
                <textarea
                  name="comment"
                  rows="3"
                  placeholder="Tell us about the teaching, science laboratories, spiritual guidance, sports, or pastoral care..."
                  required
                />
              </div>

              <input name="website" className="hp" tabIndex="-1" autoComplete="off" style={{ display: 'none' }} />

              <button
                type="submit"
                className="button button-gold"
                style={{ gridColumn: '1 / -1', padding: '14px', fontSize: '15px', fontWeight: 800 }}
              >
                <i className="fa-solid fa-paper-plane" style={{ marginRight: '8px' }} /> Submit Review
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. EXISTING LEARNERS & STUDENT BODY VOICES (WITH PHOTOS) */}
      <section className="student-voices-section" id="student-voices" style={{ background: '#f8fafc', padding: '80px 0', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="wrapper">
          <div className="testimonials-header reveal-on-scroll">
            <h5 style={{ color: 'var(--primary-red)' }}>SCHOLAR PERSPECTIVES &amp; DREAMS</h5>
            <h3 style={{ color: 'var(--primary-navy)' }}>Voices from Our Student Body</h3>
            <div className="gold-divider" />
            <p style={{ maxWidth: '680px', margin: '10px auto 0', color: '#666', fontSize: '15px' }}>
              Hear directly from our pupils and senior scholars about their discoveries in modern science laboratories, coding classes, and campus friendships.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '25px', marginTop: '40px' }}>
            {learnerVoices.map((l, idx) => (
              <div
                key={l.id || idx}
                className="voices-card panel-reveal"
                style={{
                  background: '#ffffff',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  boxShadow: '0 6px 24px rgba(0,0,0,0.05)',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                }}
              >
                <div style={{
                  height: '220px',
                  backgroundImage: `url('${l.photo_url || '/images/campus/founder-students.jpg'}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center top',
                  position: 'relative'
                }}>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(20,24,30,0.85) 0%, transparent 60%)'
                  }} />
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'var(--primary-red)',
                    color: '#ffffff',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.5px'
                  }}>
                    {l.grade_or_class}
                  </span>
                  <div style={{ position: 'absolute', bottom: '12px', left: '16px', right: '16px' }}>
                    <h4 style={{ color: '#ffffff', margin: 0, fontSize: '18px', fontWeight: 700 }}>{l.name}</h4>
                    <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12.5px', fontWeight: 600 }}>{l.school_name}</span>
                  </div>
                </div>

                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <p className="voices-quote" style={{ fontSize: '14.5px', color: '#444', lineHeight: 1.65, fontStyle: 'italic', margin: '0 0 16px' }}>
                    &ldquo;{l.comment}&rdquo;
                  </p>

                  <div style={{ paddingTop: '14px', borderTop: '1px solid #edf1f7', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {l.favorite_subject && (
                      <span style={{ background: 'rgba(139,30,45,0.08)', color: 'var(--primary-red)', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                        <i className="fa-solid fa-book-open" style={{ marginRight: '5px', color: 'var(--gold-accent)' }} />
                        {l.favorite_subject}
                      </span>
                    )}
                    {l.future_aspiration && (
                      <span style={{ background: 'rgba(139,30,45,0.06)', color: 'var(--primary-red)', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 700 }}>
                        <i className="fa-solid fa-compass" style={{ marginRight: '5px' }} />
                        {l.future_aspiration}
                      </span>
                    )}
                  </div>
                </div>
                <PhotoEngagementBar
                  photoKey={`student:${l.id || idx}`}
                  image={l.photo_url || '/images/campus/founder-students.jpg'}
                  title={`${l.name} — ${l.grade_or_class}`}
                  caption={l.comment}
                  category="Student Voice"
                  compact={true}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ALUMNI SUCCESS STORIES & TESTIMONIALS */}
      {alumniStories.length > 0 && (
        <section className="alumni-section" id="alumni" style={{ background: '#ffffff', padding: '80px 0' }}>
          <div className="wrapper">
            <div className="testimonials-header reveal-on-scroll">
              <h5>MORE THAN ACADEMICS</h5>
              <h3>Alumni Milestones &amp; Success Stories</h3>
              <div className="gold-divider" />
              <p style={{ maxWidth: '680px', margin: '10px auto 0', color: '#666', fontSize: '15px' }}>
                PAAV-Gitombo alumni thrive across East Africa and globally in computer science, medicine, engineering, law, and entrepreneurship.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px', marginTop: '40px' }}>
              {alumniStories.map((a, idx) => (
                <div
                  key={a.id || idx}
                  className="alumni-card panel-reveal"
                  style={{
                    background: '#ffffff',
                    borderRadius: '10px',
                    border: '1px solid #dde2ec',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div style={{
                    height: '220px',
                    backgroundImage: `url('${a.image_url || '/images/campus/founder-students.jpg'}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative'
                  }}>
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(20,24,30,0.85) 0%, transparent 60%)'
                    }} />
                    <span style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      background: 'var(--primary-red)',
                      color: '#ffffff',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 800,
                      letterSpacing: '0.5px'
                    }}>
                      {a.grad_year}
                    </span>
                    <div style={{ position: 'absolute', bottom: '12px', left: '16px', right: '16px' }}>
                      <h4 style={{ color: '#ffffff', margin: 0, fontSize: '19px', fontWeight: 700 }}>{a.name}</h4>
                      <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '13px' }}>{a.campus_division}</span>
                    </div>
                  </div>

                  <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '14px', color: 'var(--primary-red)', fontWeight: 700, marginBottom: '4px' }}>
                        {a.current_role}
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#666', marginBottom: '14px' }}>
                        {a.university_or_company}
                      </div>
                      {a.quote && (
                        <blockquote className="alumni-quote" style={{
                          margin: '0 0 14px',
                          padding: '12px 14px',
                          background: 'var(--soft-bg)',
                          borderLeft: '4px solid var(--gold-accent)',
                          fontStyle: 'italic',
                          color: '#333',
                          fontSize: '13.5px',
                          lineHeight: 1.55,
                          borderRadius: '4px'
                        }}>
                          &ldquo;{a.quote}&rdquo;
                        </blockquote>
                      )}
                      <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.65, margin: 0 }}>
                        {a.story}
                      </p>
                    </div>

                    {a.video_url && (
                      <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #edf1f7' }}>
                        {a.video_url.startsWith('/img/') || /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(a.video_url) ? (
                          <video
                            src={a.video_url}
                            poster={a.image_url || undefined}
                            controls
                            playsInline
                            preload="metadata"
                            style={{ width: '100%', maxHeight: '220px', borderRadius: '6px', background: '#000', display: 'block' }}
                          />
                        ) : (
                          <a
                            href={a.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="button button-gold"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '12.5px' }}
                          >
                            <i className="fa-solid fa-play" /> Watch Video Story &rarr;
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <PhotoEngagementBar
                    photoKey={`alumni:${a.id || idx}`}
                    image={a.image_url || '/images/campus/founder-students.jpg'}
                    title={a.name}
                    caption={a.quote || a.story?.slice(0, 180) || ''}
                    category={a.grad_year || 'Alumni'}
                    compact={true}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CAMPUS LIFE: EXTRACURRICULAR TALENTS & SENIOR SCHOOL CAMPAIGN */}
      <section className="facilities-spotlight">
        <div className="wrapper">
          <div className="spotlight-grid">
            <div className="spotlight-box" style={{ backgroundImage: `url('/images/campus/club-music.png')` }}>
              <div className="overlay" />
              <div className="spotlight-box-content">
                <h5>EXTRACURRICULAR TALENTS</h5>
                <h3>Music, 4K Agriculture, Debate, Chess &amp; ICT</h3>
                <p>Guided by dedicated mentors and two IT specialists, learners explore keyboard, guitar, drums, descant recorder, Thursday debates, chess, sports, computing, and sustainable farming.</p>
                <Link href="/co-curricular" className="button button-gold">
                  Explore Clubs &amp; Programs
                </Link>
                <div style={{ marginTop: '14px', borderRadius: '10px', overflow: 'hidden' }}>
                  <PhotoEngagementBar
                    photoKey="spotlight:clubs"
                    image="/images/campus/club-music.png"
                    title="Music, 4K Agriculture, Debate, Chess & ICT"
                    category="Extracurricular Talents"
                    dark={true}
                    compact={true}
                  />
                </div>
              </div>
            </div>

            <div className="spotlight-box" style={{ backgroundImage: `url('/images/campus/grade-9-2026.jpg')` }}>
              <div className="overlay" />
              <div className="spotlight-box-content">
                <h5>YOUR SUPPORT CAN CHANGE LIVES</h5>
                <h3>Help Us Build a Senior School in Gitombo</h3>
                <p>Having grown from 3 kindergarteners to over 220+ learners across ECD, Primary, and Junior School, we are partnering to build classes, equip laboratories, and launch Gitombo&apos;s first Senior School.</p>
                <Link href="/donate#senior-school" className="button button-primary">
                  Click To Donate &rarr;
                </Link>
                <div style={{ marginTop: '14px', borderRadius: '10px', overflow: 'hidden' }}>
                  <PhotoEngagementBar
                    photoKey="spotlight:senior-school"
                    image="/images/campus/grade-9-2026.jpg"
                    title="Help Us Build a Senior School in Gitombo"
                    category="Senior School Campaign"
                    donateHref="/donate#senior-school"
                    dark={true}
                    compact={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GRAND ADMISSIONS CALL-TO-ACTION BANNER */}
      <section className="admissions-cta-strip" style={{
        background: 'linear-gradient(135deg, #0E131C 0%, #151B26 55%, var(--dark-red) 100%)',
        color: '#ffffff',
        padding: '90px 0',
        position: 'relative',
        overflow: 'hidden',
        borderTop: '4px solid var(--gold-accent)'
      }}>
        <div className="wrapper" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <span style={{
            fontSize: '12px',
            fontWeight: 800,
            letterSpacing: '2.5px',
            textTransform: 'uppercase',
            color: 'var(--gold-accent)',
            display: 'inline-block',
            marginBottom: '12px'
          }}>
            {st.home_cta_eyebrow || 'BECOME A PART OF OUR VICTORY STORY'}
          </span>
          <h2 style={{
            color: '#ffffff',
            fontSize: 'clamp(28px, 3.4vw, 46px)',
            fontFamily: 'var(--font-display)',
            margin: '0 0 16px',
            letterSpacing: '-0.01em'
          }}>
            {st.home_cta_title || `Admissions Open for ${new Date().getFullYear()} – ${new Date().getFullYear() + 1}`}
          </h2>
          <div className="gold-divider" style={{ margin: '0 auto 24px auto' }} />
          <p style={{
            fontSize: 'clamp(16px, 1.6vw, 18px)',
            color: 'rgba(255,255,255,0.82)',
            maxWidth: '720px',
            margin: '0 auto 36px auto',
            lineHeight: 1.8
          }}>
            {st.home_cta_desc ||
              'Give your child the lifelong foundation of Christian character, rigorous academic scholarship, and holistic leadership. Applications are accepted for Playgroup through Senior High School.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link href="/admissions#visit" className="button button-gold" style={{ padding: '15px 34px', fontSize: '14.5px', borderRadius: '999px' }}>
              <i className="fa-regular fa-calendar-check" style={{ marginRight: '8px' }} /> Book a Campus Walking Tour
            </Link>
            <Link href="/admissions" className="button button-primary" style={{ padding: '15px 34px', fontSize: '14.5px', borderRadius: '999px' }}>
              Explore Admissions Journey &rarr;
            </Link>
            <a
              href={st.whatsapp_url || "https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire."}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-tertiary"
              style={{ padding: '15px 28px', fontSize: '14.5px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.22)' }}
            >
              <i className="fa-brands fa-whatsapp" style={{ marginRight: '8px', color: '#4ade80' }} /> Inquire via WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
