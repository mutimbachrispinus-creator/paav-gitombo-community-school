import Link from 'next/link';
import Page from '@/components/Page';
import PhotoEngagementBar from '@/components/PhotoEngagementBar';
import { getLeadershipMessages, getYearsOfExistence } from '@/lib/db';

export const metadata = {
  title: 'Leadership & Governance | PAAV-Gitombo Community School',
  description: 'Meet the Board of Directors, Executive Principal, Heads of Institutions, and academic leadership team guiding PAAV-Gitombo Community School in Gitombo, Kiambu County.'
};

export const dynamic = 'force-dynamic';

export default async function LeadershipPage() {
  const years = getYearsOfExistence();
  const leaders = await getLeadershipMessages(0).catch(() => []);

  return (
    <Page
      title="Leadership & Governance"
      subtitle="STEWARDSHIP & VISION"
      image="/images/campus/page-header-students.png"
    >
      <div style={{ width: '100%', padding: '0 0 60px' }}>
        {/* INTRODUCTORY SECTION */}
        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 40px auto' }}>
          <span className="lead-badge">EXECUTIVE STEWARDSHIP</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', margin: '8px 0 14px' }}>
            Guided by Wisdom, Integrity &amp; Faith
          </h2>
          <div className="gold-divider" style={{ margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '17px', color: '#4b5563', lineHeight: 1.8 }}>
            At PAAV-Gitombo Community School, leadership is servant leadership. Our Board of Directors, Executive Principal, and Heads of Institutions bring decades of educational expertise and an unwavering commitment to the academic and spiritual flourishing of every scholar.
          </p>
        </div>

        {/* LEADERSHIP ROSTER */}
        <div className="leadership-roster-grid">
          {leaders.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '48px 24px',
              gridColumn: '1 / -1',
              background: 'var(--soft-bg)',
              borderRadius: '10px',
              border: '1px dashed #cbd5e1'
            }}>
              <i className="fa-solid fa-users" style={{ fontSize: '32px', color: '#94a3b8', marginBottom: '12px', display: 'block' }} />
              <h4 style={{ color: '#475569', marginBottom: '6px' }}>Leadership Updates in Progress</h4>
              <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
                Executive statements and leadership profiles are currently being updated by the administration.
              </p>
            </div>
          ) : (
            leaders.map((lm, idx) => (
              <div key={lm.id || idx} className="leadership-profile-card">
                <div
                  className="profile-img-header"
                  style={{ backgroundImage: `url('${lm.image || '/images/campus/page-header-students.png'}')` }}
                >
                  <span className="profile-role-badge">
                    {lm.role || 'Leadership'}
                  </span>
                </div>
                <div className="profile-body">
                  <div>
                    <h3>{lm.name}</h3>
                    <span className="profile-title">{lm.title}</span>
                    {lm.message && <p>{lm.message}</p>}
                  </div>
                  {lm.quote && (
                    <div className="profile-quote">
                      &ldquo;{lm.quote}&rdquo;
                    </div>
                  )}
                </div>
                <PhotoEngagementBar
                  photoKey={`leadership:${lm.id || idx}`}
                  image={lm.image || '/images/campus/page-header-students.png'}
                  title={lm.name || 'School Leadership'}
                  caption={lm.quote || lm.message?.slice(0, 180) || ''}
                  category={lm.role || 'Leadership'}
                />
              </div>
            ))
          )}
        </div>

        {/* GOVERNANCE PRINCIPLES */}
        <div style={{
          background: 'var(--soft-bg)',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '36px',
          margin: '40px 0'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              OUR ETHICAL FOUNDATION
            </span>
            <h3 style={{ fontSize: '24px', color: 'var(--dark-grey)', margin: '4px 0' }}>
              Governance &amp; Quality Assurance Pillars
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div style={{ background: '#ffffff', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--primary-red)' }}>
              <strong style={{ display: 'block', fontSize: '16px', color: 'var(--dark-grey)', marginBottom: '4px' }}>
                100% TSC Certified Faculty
              </strong>
              <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0 }}>
                Every teacher is registered by the Teachers Service Commission (TSC) and undergoes continuous CBE curriculum development.
              </p>
            </div>

            <div style={{ background: '#ffffff', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--primary-red)' }}>
              <strong style={{ display: 'block', fontSize: '16px', color: 'var(--dark-grey)', marginBottom: '4px' }}>
                Child Protection &amp; Safety
              </strong>
              <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0 }}>
                Strict child safeguarding policies, safe fenced campus supervision, pastoral care, and health protocols.
              </p>
            </div>

            <div style={{ background: '#ffffff', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--primary-red)' }}>
              <strong style={{ display: 'block', fontSize: '16px', color: 'var(--dark-grey)', marginBottom: '4px' }}>
                Parent Advisory &amp; Partnership
              </strong>
              <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0 }}>
                Parent fellowship meetings, Sunday School (100+ children), Pillars parent ministry, and academic clinics connecting leadership and families.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <Link href="/admissions#visit" className="button button-gold" style={{ marginRight: '14px' }}>
            <i className="fa-regular fa-calendar-check" style={{ marginRight: '8px' }} /> Meet Us on Campus Tour
          </Link>
          <Link href="/contact" className="button button-tertiary">
            Contact Administration
          </Link>
        </div>
      </div>
    </Page>
  );
}
