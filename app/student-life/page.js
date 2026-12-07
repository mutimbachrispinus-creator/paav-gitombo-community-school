import Link from 'next/link';
import Page from '@/components/Page';
import PhotoEngagementBar from '@/components/PhotoEngagementBar';
import { getYearsOfExistence, getLearnerTestimonials } from '@/lib/db';

export const metadata = {
  title: 'Student Life, Ministries & Daily Nutrition | PAAV-Gitombo Community School',
  description: 'Experience student life at PAAV-Gitombo Community School: Christ-centered values, daily nutritious meals, Sunday School, Pillars parent ministry, and holistic mentorship in Gitombo, Kiambu County.'
};

export const dynamic = 'force-dynamic';

export default async function StudentLifePage() {
  const years = getYearsOfExistence();
  const learnerVoices = await getLearnerTestimonials().catch(() => []);

  const schedule = [
    { time: '8:00 AM', title: 'Arrival, Morning Prayer & Devotion', desc: 'Day learners arrive from Gitombo Village for joyful praise, Scripture reflection, and school assembly.' },
    { time: '8:30 AM – 10:30 AM', title: 'Morning Core CBC Learning', desc: 'Hands-on literacy, mathematics, and inquiry-based lessons across ECD, Primary, and Junior School.' },
    { time: '10:30 AM – 11:00 AM', title: 'Mid-Morning Porridge & Play Break', desc: 'Nutritious hot porridge, clean borehole drinking water, and active outdoor play.' },
    { time: '11:00 AM – 1:00 PM', title: 'Science, Pre-Technical & ICT Sessions', desc: 'Practical laboratory discovery, two-specialist computer training, and collaborative projects.' },
    { time: '1:00 PM – 2:00 PM', title: 'Nutritious Hot School Lunch', desc: 'Wholesome balanced hot lunch served on campus so every child learns healthy and energized.' },
    { time: '2:00 PM – 3:30 PM', title: 'Afternoon Creative Arts, Languages & CRE', desc: 'Kiswahili, Social Studies, Christian Religious Education, reading in the library, and art.' },
    { time: '3:30 PM – 4:45 PM', title: 'Clubs: 4K Agriculture, Debate, Music & Sports', desc: 'Thursday debates, keyboard/recorder/guitar music, chess, football, netball, and 4K farming.' },
    { time: 'Wednesdays 4–5 PM & Weekends', title: 'Staff Bible Study, Sunday School & Pillars', desc: 'Wednesday Staff Bible Study, Sunday School for 100+ children, and Youth/Parent Bible fellowships.' }
  ];

  return (
    <Page
      title="Student Life & Pastoral Care"
      subtitle="NURTURING HEARTS & CHARACTER"
      image="/images/campus/hero-prayer.jpg"
    >
      <div style={{ width: '100%', padding: '0 0 60px' }}>
        {/* INTRODUCTORY SECTION */}
        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 40px auto' }}>
          <span className="lead-badge">THE PAAV-GITOMBO EXPERIENCE</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', margin: '8px 0 14px' }}>
            A Sanctuary Where Every Child Thrives
          </h2>
          <div className="gold-divider" style={{ margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '17px', color: '#4b5563', lineHeight: 1.8 }}>
            Education at PAAV-Gitombo Community School extends far beyond the classroom walls. We cultivate an uplifting community where learners discover their God-given gifts, forge lifelong friendships, and develop the moral strength to lead lives of purpose, faith, and service.
          </p>
        </div>

        {/* PILLARS OF STUDENT LIFE */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          margin: '35px 0 50px'
        }}>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: '4px solid var(--primary-red)', borderRadius: '10px', padding: '28px', boxShadow: '0 4px 18px rgba(0,0,0,0.04)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(139,30,45,0.1)', color: 'var(--primary-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '16px' }}>
              <i className="fa-solid fa-cross" />
            </div>
            <h4 style={{ fontSize: '18px', color: 'var(--dark-grey)', marginBottom: '8px' }}>Christian Ethos &amp; Values</h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.65, margin: 0 }}>
              Morning devotions, weekly chapel, and Christian Union fellowship reinforce core values of integrity, respect, empathy, and servant leadership.
            </p>
          </div>

          <div id="meals" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: '4px solid var(--gold-accent)', borderRadius: '10px', padding: '28px', boxShadow: '0 4px 18px rgba(0,0,0,0.04)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(223,155,40,0.14)', color: 'var(--gold-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '16px' }}>
              <i className="fa-solid fa-bowl-food" />
            </div>
            <h4 style={{ fontSize: '18px', color: 'var(--dark-grey)', marginBottom: '8px' }}>Daily Nutritious Meals &amp; Books</h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.65, margin: 0 }}>
              As a supportive community day school, every child receives nutritious meals, clean borehole water, and textbooks on campus every day.
            </p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: '4px solid var(--primary-red)', borderRadius: '10px', padding: '28px', boxShadow: '0 4px 18px rgba(0,0,0,0.04)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(139,30,45,0.1)', color: 'var(--primary-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '16px' }}>
              <i className="fa-solid fa-users" />
            </div>
            <h4 style={{ fontSize: '18px', color: 'var(--dark-grey)', marginBottom: '8px' }}>Sunday School &amp; Pillars Ministry</h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.65, margin: 0 }}>
              Roughly 100 children attend Sunday School weekly, while the Pillars Program empowers parents and staff through business training and Bible study.
            </p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: '4px solid var(--gold-accent)', borderRadius: '10px', padding: '28px', boxShadow: '0 4px 18px rgba(0,0,0,0.04)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(223,155,40,0.14)', color: 'var(--gold-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '16px' }}>
              <i className="fa-solid fa-hand-holding-heart" />
            </div>
            <h4 style={{ fontSize: '18px', color: 'var(--dark-grey)', marginBottom: '8px' }}>100% Graduate Sponsorships</h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.65, margin: 0 }}>
              Over 25 academically gifted Gitombo learners have received 100% secondary &amp; college fee scholarships — with 6 graduating college in 2025–2026.
            </p>
          </div>
        </div>

        {/* A DAY IN THE LIFE TIMELINE */}
        <div style={{ margin: '50px 0' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <span className="lead-badge">ROUTINE &amp; STRUCTURE</span>
            <h3 style={{ fontSize: 'clamp(24px, 2.6vw, 34px)', color: 'var(--primary-navy)', margin: '6px 0' }}>
              A Day in the Life at PAAV-Gitombo
            </h3>
            <p style={{ color: '#64748b', fontSize: '15px' }}>
              A balanced, purposeful daily rhythm balancing disciplined study, physical activity, healthy nourishment, and spiritual peace.
            </p>
          </div>

          <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {schedule.map((s, idx) => (
              <div key={idx} style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderLeft: '4px solid var(--primary-red)',
                borderRadius: '8px',
                padding: '16px 22px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                flexWrap: 'wrap'
              }}>
                <div style={{
                  minWidth: '130px',
                  fontWeight: 800,
                  fontSize: '14px',
                  color: 'var(--primary-red)',
                  fontFamily: 'var(--font-serif)'
                }}>
                  {s.time}
                </div>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <strong style={{ display: 'block', fontSize: '15.5px', color: 'var(--dark-grey)', marginBottom: '2px' }}>
                    {s.title}
                  </strong>
                  <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* STUDENT VOICES SHOWCASE */}
        {learnerVoices.length > 0 && (
          <div style={{ margin: '60px 0 30px' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <span className="lead-badge">IN THEIR OWN WORDS</span>
              <h3 style={{ fontSize: 'clamp(24px, 2.6vw, 34px)', color: 'var(--primary-navy)', margin: '6px 0' }}>
                Reflections from Our Scholars
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              {learnerVoices.map((l, idx) => (
                <div key={l.id || idx} style={{
                  background: '#ffffff',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  padding: '24px',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                      <img
                        src={l.photo_url || '/images/campus/founder-students.jpg'}
                        alt={l.name}
                        style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-red)', flexShrink: 0 }}
                      />
                      <div>
                        <h4 style={{ margin: 0, fontSize: '17px', color: 'var(--dark-grey)' }}>{l.name}</h4>
                        <span style={{ fontSize: '12px', color: 'var(--primary-red)', fontWeight: 700 }}>{l.grade_or_class}</span>
                      </div>
                    </div>
                    <p style={{ fontStyle: 'italic', fontSize: '14px', color: '#4b5563', lineHeight: 1.6, margin: 0 }}>
                      &ldquo;{l.comment}&rdquo;
                    </p>
                  </div>

                  {(l.favorite_subject || l.future_aspiration) && (
                    <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
                      {l.favorite_subject && (
                        <span style={{ background: 'rgba(139,30,45,0.08)', color: 'var(--primary-red)', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          Subject: {l.favorite_subject}
                        </span>
                      )}
                      {l.future_aspiration && (
                        <span style={{ background: 'var(--soft-bg)', color: 'var(--dark-grey)', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          Goal: {l.future_aspiration}
                        </span>
                      )}
                    </div>
                  )}
                  <div style={{ marginTop: '14px', marginLeft: '-24px', marginRight: '-24px', marginBottom: '-24px' }}>
                    <PhotoEngagementBar
                      photoKey={`student:${l.id || idx}`}
                      image={l.photo_url || '/images/campus/founder-students.jpg'}
                      title={`${l.name} — ${l.grade_or_class}`}
                      caption={l.comment}
                      category="Student Voice"
                      compact={true}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CALL TO ACTION */}
        <div style={{
          background: 'var(--soft-bg)',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '36px',
          textAlign: 'center',
          marginTop: '40px'
        }}>
          <h3 style={{ fontSize: '24px', color: 'var(--dark-grey)', marginBottom: '8px' }}>
            Give Your Child the Gift of a Nurturing School Home
          </h3>
          <p style={{ fontSize: '15px', color: '#64748b', maxWidth: '600px', margin: '0 auto 24px auto' }}>
            Come experience the warmth of our day-school community and the energy of our Gitombo campus. Book a campus tour today.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link href="/admissions#visit" className="button button-gold">
              <i className="fa-regular fa-calendar-check" style={{ marginRight: '8px' }} /> Schedule Campus Visit
            </Link>
            <Link href="/contact" className="button button-tertiary">
              Contact Admissions
            </Link>
          </div>
        </div>
      </div>
    </Page>
  );
}
