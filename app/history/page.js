import Link from 'next/link';
import Page from '@/components/Page';
import { getYearsOfExistence } from '@/lib/db';

export const metadata = {
  title: 'Our Faith Journey & Heritage | PAAV-Gitombo Community School',
  description: 'The story and heritage of PAAV-Gitombo Community School: from a 2003 vision and 2014 opening with 3 children to a flourishing school of 230+ learners in Gitombo, Kiambu County.'
};

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const years = getYearsOfExistence();

  const milestones = [
    {
      year: '2003',
      title: 'The Vision Born in the Hills of Gitombo',
      desc: 'While studying at Denver Seminary, founder Wanjiru "Wanji" Mukunga walked through her family\'s ancestral land in Gitombo and felt a profound calling to establish a Christ-centred educational sanctuary for children in rural Kiambu County.'
    },
    {
      year: '2014',
      title: 'Opening Day with Three Pioneer Learners',
      desc: 'PAAV-Gitombo officially opened its gates with just three children in a modest wooden and mabati classroom, taught by pioneer teacher Margaret. Driven by deep Christian faith and community love, parents quickly witnessed the transformative care.'
    },
    {
      year: '2016',
      title: 'Community Building & The Pillars Program',
      desc: 'With support from builder Njoroge and community members, permanent classrooms were erected. PAAV launched the Pillars Mentorship Program and established Baraka, Imani, and Soma Houses to nurture character and Christian brotherhood.'
    },
    {
      year: '2018',
      title: 'Academic Excellence under Samuel Kivwalu',
      desc: 'Samuel Kivwalu joined as Headteacher, elevating academic standards, establishing continuous teacher development, and laying the groundwork for exemplary performance in national assessments.'
    },
    {
      year: '2021',
      title: 'YWAD, Uniforms Craft & Community Impact',
      desc: 'Community grandmothers Rachel and Miriam established the in-house uniform production centre. PAAV expanded Youth With A Destiny (YWAD), providing life skills, spiritual discipleship, and secondary transition guidance.'
    },
    {
      year: '2023',
      title: 'Junior Secondary (JSS) & Operational Growth',
      desc: 'PAAV seamlessly implemented the Competency Based Education (CBE) transition, launching Junior Secondary School with Pre-Technical, Agriculture, and Integrated Science practical studies. James Macharia joined as Operations Manager and Jescah Chiteri as Executive PA.'
    },
    {
      year: '2024',
      title: 'PAAV@10: A Decade of God\'s Faithfulness',
      desc: 'The school celebrated 10 glorious years of service with 230+ learners, 20+ dedicated educators, 25+ fully sponsored scholars, and published the historic PAAV@10 commemorative report.'
    },
    {
      year: '2025–2026',
      title: 'Pioneer Grade 9 & Senior School Campaign',
      desc: 'PAAV reaches full Junior Secondary completion with our Grade 9 cohort, while actively building the PAAV Senior School to provide continuous high school education right here in Gitombo.'
    }
  ];

  return (
    <Page
      title="Our Faith Journey &amp; Heritage"
      subtitle="ENVISIONED 2003 &bull; FOUNDED 2014 &bull; MORE THAN ACADEMICS"
      image="/images/campus/page-header-students.png"
    >
      <div style={{ width: '100%', padding: '0 0 60px' }}>
        {/* INTRODUCTORY SECTION */}
        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 40px auto' }}>
          <span className="lead-badge">A DECADE OF TRANSFORMATION</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', margin: '8px 0 14px' }}>
            Built on Faith, Community Love &amp; Academic Eminence
          </h2>
          <div className="gold-divider" style={{ margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '17px', color: '#4b5563', lineHeight: 1.8 }}>
            From three pioneer pupils in a humble classroom to over 230 learners thriving across ECDE, Primary, and Junior Secondary education, PAAV-Gitombo Community School is a living testament to what God can do through prayer, partnership, and dedicated community leadership.
          </p>
        </div>

        {/* TIMELINE */}
        <div className="timeline-container">
          {milestones.map((m, idx) => (
            <div key={idx} className="timeline-item">
              <div className="timeline-marker" />
              <div className="timeline-card">
                <span className="timeline-year-tag">{m.year}</span>
                <h4>{m.title}</h4>
                <p>{m.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ARCHIVAL SUMMARY PANEL */}
        <div style={{
          background: 'var(--soft-bg)',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '36px',
          margin: '40px 0',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '24px'
        }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              OUR FOUNDING MOTTO
            </span>
            <h4 style={{ fontSize: '20px', color: 'var(--dark-grey)', margin: '6px 0 10px' }}>
              &ldquo;More Than Academics&rdquo;
            </h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
              Chosen at our founding, our motto encapsulates our belief that education must transform the whole person — nurturing character, intellect, physical health, and spiritual resilience.
            </p>
          </div>

          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              GEOGRAPHIC SANCTUARY
            </span>
            <h4 style={{ fontSize: '20px', color: 'var(--dark-grey)', margin: '6px 0 10px' }}>
              Gitombo &apos;B&apos;, Kiambu County
            </h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
              Surrounded by lush green tea plantations and refreshing highland air, our campus provides a peaceful environment ~40km from Nairobi where young minds can focus on deep learning.
            </p>
          </div>

          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              READ OUR STORY
            </span>
            <h4 style={{ fontSize: '20px', color: 'var(--dark-grey)', margin: '6px 0 10px' }}>
              PAAV@10 Commemorative PDF
            </h4>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: 1.6, marginBottom: '12px' }}>
              Explore the full 24-page archival report celebrating ten great years of God&apos;s faithfulness, learner testimonies, and teacher profiles.
            </p>
            <a
              href="/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--primary-red)', fontWeight: 700, fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <i className="fa-solid fa-file-pdf" /> Download PAAV@10 Report &rarr;
            </a>
          </div>
        </div>

        {/* CTA TO VISIT OR DONATE */}
        <div style={{ textAlign: 'center', marginTop: '40px' }}>
          <Link href="/donate" className="btn-primary" style={{ marginRight: '15px' }}>
            <i className="fa-solid fa-hand-holding-heart" style={{ marginRight: '8px' }} /> Support Our Senior School Campaign
          </Link>
          <Link href="/contact" className="btn-secondary">
            <i className="fa-solid fa-calendar-check" style={{ marginRight: '8px' }} /> Plan a Campus Visit
          </Link>
        </div>
      </div>
    </Page>
  );
}
