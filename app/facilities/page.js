import Link from 'next/link';
import Page from '@/components/Page';
import CampusExplorer from '@/components/CampusExplorer';
import PhotoEngagementBar from '@/components/PhotoEngagementBar';
import { S, getYearsOfExistence } from '@/lib/db';

export const metadata = {
  title: 'Campus Facilities & Interactive Tour | PAAV-Gitombo Community School',
  description: 'Explore Soma House Library, Integrated Science & ICT labs, Baraka & Imani pastoral wings, 4K agriculture gardens, and the Future Senior School wing in Gitombo, Kiambu County.'
};

export const dynamic = 'force-dynamic';

export default async function FacilitiesPage() {
  const years = getYearsOfExistence();
  const st = await S();
  const mapsUrl = st.maps_url || 'https://www.google.com/maps/search/?api=1&query=PAAV-Gitombo+community+school,+XR69%2BP2H,+Gitombo,+Kiambu+County';

  const facilities = [
    {
      id: 'laboratories',
      title: 'ICT, Computer & Integrated Science Hub',
      tag: 'STEM & DIGITAL LITERACY',
      image: '/images/campus/club-computer.png',
      desc: 'Dedicated Junior School computer lab and hands-on Integrated Science apparatus equipping Gitombo learners with digital literacy, coding, and empirical experimentation.',
      features: [
        'Digital learning workstations bridging the rural technology gap',
        'Pre-Technical, Physics, Chemistry & Biology practical kits',
        'Structured safety protocols and supervised practicals',
        'Individualized preparation for Grade 9 KJSEA & Senior STEM pathways'
      ]
    },
    {
      id: 'library',
      title: 'Soma House Library & Reading Sanctuary',
      tag: 'LITERACY & RESEARCH',
      image: '/images/campus/library-reading.jpg',
      desc: 'Named after the Swahili word "Soma" (Read), our community library ensures every learner enjoys uninterrupted access to CBE textbooks, storybooks, and revision resources.',
      features: [
        '100% curriculum textbook and workbook availability for scholars',
        'Quiet individual reading tables & guided literacy sessions',
        'Storybook lending supporting reading culture from ECDE to Grade 9',
        'Dedicated academic mentoring spaces for small groups'
      ]
    },
    {
      id: 'sports',
      title: 'Highland Sports Grounds & Chess Pavilion',
      tag: 'ATHLETICS & STRATEGY',
      image: '/images/campus/sports-exercise.jpg',
      desc: 'Refreshing open-air highland grounds nestled amidst Gitombo tea plantations, featuring football pitches, athletics lanes, morning physical exercises, and Chess Club stations.',
      features: [
        'Open-air football field and morning group fitness routines',
        'Competitive Chess & Debate Clubs building analytical thinking',
        'Inter-house athletics nurturing Baraka, Imani & Soma House spirit',
        'Safe, fenced playground zones specifically for ECDE children'
      ]
    },
    {
      id: 'ministry-houses',
      title: 'Baraka & Imani Community Ministry Houses',
      tag: 'MINISTRY & SPONSORSHIP',
      image: '/images/campus/pillars-study.jpg',
      desc: 'Dedicated day-school ministry spaces hosting daily dining, Junior School learning, Wednesday Staff Bible Study, Sunday Pillars parent fellowships, and our 25+ secondary/college sponsorship office.',
      features: [
        'Baraka House dining & weekly parent/staff Bible study fellowship',
        'Imani House Junior School classrooms & career guidance mentorship',
        'Weekly Youth With a Difference (YWAD) character discipleship',
        '820-foot clean water borehole serving learners & Gitombo households'
      ]
    },
    {
      id: 'nutrition',
      title: 'School Kitchen & 4K Agriculture Farm',
      tag: 'DAILY NUTRITION',
      image: '/images/campus/club-agriculture.jpg',
      desc: 'Our on-campus kitchen and student-tended 4K Club gardens work hand-in-hand to ensure every learner receives nutritious porridge and hot lunches every school day.',
      features: [
        'Daily hot meals served to all 230+ learners — zero hunger barriers',
        'Hands-on organic horticulture tended by the 4K Agriculture Club',
        'Clean filtered drinking water stations across campus blocks',
        'Community hospitality led by dedicated kitchen staff like Joseph'
      ]
    },
    {
      id: 'uniforms',
      title: 'Grandmothers Uniform Workshop & Arts Room',
      tag: 'COMMUNITY EMPOWERMENT',
      image: '/images/campus/club-music.png',
      desc: 'An extraordinary multi-generational hub where grandmothers Rachel & Miriam craft dignified maroon uniforms in-house alongside music choir and recorder studios.',
      features: [
        'In-house uniform tailoring empowering local Gitombo grandmothers',
        'Music room equipped with recorders, keyboards & choir rehearsal space',
        'Pillars parent entrepreneurship workshops hosted on campus',
        'Direct partnership connecting community artisans with learners'
      ]
    }
  ];

  return (
    <Page
      title="Campus Facilities &amp; Grounds"
      subtitle="A CHRIST-CENTRED LEARNING SANCTUARY"
      image="/images/campus/club-computer.png"
    >
      <div style={{ width: '100%', padding: '0 0 60px' }}>
        {/* INTRODUCTORY SECTION */}
        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 30px auto' }}>
          <span className="lead-badge">PURPOSE-BUILT FOR HOLISTIC GROWTH</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', margin: '8px 0 14px' }}>
            Transforming Every Acre into Opportunity
          </h2>
          <div className="gold-divider" style={{ margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '17px', color: '#4b5563', lineHeight: 1.8 }}>
            Over {years} years in the green highlands of Gitombo &apos;B&apos;, Kiambu County, our school has grown from a single wooden mabati classroom into a vibrant community ecosystem featuring Soma House Library, digital labs, active 4K gardens, and our upcoming Senior School wing.
          </p>
        </div>

        {/* INTERACTIVE CAMPUS EXPLORER */}
        <CampusExplorer />

        {/* DETAILED FACILITIES GRID */}
        <div style={{ textAlign: 'center', margin: '45px 0 25px' }}>
          <span className="lead-badge">FACILITIES DIRECTORY</span>
          <h3 style={{ fontSize: 'clamp(24px, 2.5vw, 34px)', color: 'var(--primary-navy)', margin: '6px 0' }}>
            Campus Infrastructure &amp; Community Hubs
          </h3>
        </div>

        <div className="facilities-grid">
          {facilities.map(f => (
            <div key={f.id} id={f.id} className="facility-card">
              <div
                className="facility-img-box"
                style={{ backgroundImage: `url('${f.image}')` }}
              >
                <span className="facility-tag">{f.tag}</span>
              </div>
              <div className="facility-body">
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
                <ul className="facility-highlights">
                  {f.features.map((feat, idx) => (
                    <li key={idx}>
                      <i className="fa-solid fa-circle-check" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <PhotoEngagementBar
                photoKey={`facility:${f.id}`}
                image={f.image}
                title={f.title}
                caption={f.desc}
                category={f.tag || 'Campus Facility'}
              />
            </div>
          ))}
        </div>

        {/* MAP & LOCATION OVERVIEW */}
        <div style={{
          background: 'linear-gradient(135deg, var(--dark-grey), #111419)',
          color: '#ffffff',
          borderRadius: '16px',
          padding: '40px',
          margin: '50px 0',
          borderLeft: '6px solid var(--primary-red)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '30px',
          alignItems: 'center'
        }}>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#fda4af' }}>
              SERENE HIGHLAND SANCTUARY
            </span>
            <h3 style={{ color: '#ffffff', fontSize: 'clamp(24px, 2.6vw, 34px)', margin: '8px 0 16px', fontFamily: 'var(--font-serif)' }}>
              Visit Our Campus in Gitombo &apos;B&apos;
            </h3>
            <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.75, marginBottom: '20px' }}>
              PAAV-Gitombo Community School sits approximately 40 km from Nairobi in Komothai, Kiambu County — offering learners clean mountain air, caring Christian mentorship, and freedom from urban distractions.
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-gold"
              >
                <i className="fa-solid fa-location-dot" style={{ marginRight: '8px' }} /> Open Google Maps Directions
              </a>
              <Link href="/admissions#visit" className="button button-primary">
                Book Campus Tour
              </Link>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h4 style={{ color: '#ffffff', marginBottom: '14px', fontSize: '18px' }}>
              <i className="fa-solid fa-clock" style={{ color: '#fda4af', marginRight: '8px' }} /> Visiting Hours
            </h4>
            <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: 1.6, margin: '0 0 14px 0' }}>
              <strong>Monday &ndash; Friday:</strong> 8:00 AM &ndash; 6:00 PM<br />
              <strong>Saturdays:</strong> 9:00 AM &ndash; 1:00 PM<br />
              <strong>Sunday Fellowships / Visits:</strong> By prior arrangement
            </p>
            <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
              * Visitors welcome! Call +254 758 922 915 or book online so our Headteacher Samuel Kivwalu or Operations Manager James Macharia can host you.
            </p>
          </div>
        </div>
      </div>
    </Page>
  );
}
