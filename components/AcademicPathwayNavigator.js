'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AcademicPathwayNavigator() {
  const [activeTab, setActiveTab] = useState('pathways'); // 'pathways', 'grades', 'career'
  const [selectedPathway, setSelectedPathway] = useState('stem');
  const [selectedGrade, setSelectedGrade] = useState('junior');
  const [selectedCareer, setSelectedCareer] = useState('engineer');

  const pathways = {
    stem: {
      name: 'STEM Pathway (Science, Technology, Engineering & Math)',
      icon: 'fa-solid fa-atom',
      badge: 'High Demand',
      color: '#10B981',
      description: 'Engineered for future innovators, doctors, programmers, and aeronautical engineers. Focuses on empirical science, computational thinking, and advanced mathematical reasoning.',
      tracks: [
        { title: 'Pure Sciences Track', subjects: 'Physics, Chemistry, Biology, Advanced Mathematics' },
        { title: 'Applied Sciences Track', subjects: 'Agriculture, Computer Science, Health Sciences' },
        { title: 'Technical & Engineering Track', subjects: 'Pre-Engineering, Power Mechanics, Electronics, Architectural Drawing' }
      ],
      careers: ['Medical Doctor', 'Software Engineer', 'Aeronautical Specialist', 'Data Scientist', 'Agronomist', 'Civil Engineer'],
      paavFacilities: ['Modern Integrated Science Wet Labs', 'Computer & Robotics Hub', '4K Agriculture Greenhouse']
    },
    social: {
      name: 'Social Sciences Pathway (Humanities & Business)',
      icon: 'fa-solid fa-scale-balanced',
      badge: 'Leadership & Commerce',
      color: '#3B82F6',
      description: 'Cultivating ethical leaders, diplomats, economists, entrepreneurs, and legal scholars equipped with critical analysis, rhetorical eloquence, and Christian moral governance.',
      tracks: [
        { title: 'Humanities Track', subjects: 'History & Citizenship, Geography, Christian Religious Education (CRE)' },
        { title: 'Business & Economics Track', subjects: 'Business Studies, Accounting, Entrepreneurship, Economics' },
        { title: 'Languages & Literature Track', subjects: 'English Literature, Fasihi ya Kiswahili, French, Foreign Languages' }
      ],
      careers: ['Corporate Attorney', 'Economist', 'Diplomat / UN Officer', 'Journalist / Editor', 'Financial Analyst', 'Social Entrepreneur'],
      paavFacilities: ['Soma House Library', 'Debate & Model UN Forum', 'YWAD Entrepreneurship Incubator']
    },
    arts: {
      name: 'Arts & Sports Science Pathway',
      icon: 'fa-solid fa-palette',
      badge: 'Creative & Athletics',
      color: '#F59E0B',
      description: 'Nurturing god-given creative talents and elite athletic capabilities into distinguished, disciplined professional careers in arts, sports science, and cultural leadership.',
      tracks: [
        { title: 'Performing Arts Track', subjects: 'Music Theory & Instruments, Theatre Arts, Dance & Choreography' },
        { title: 'Visual & Applied Arts Track', subjects: 'Fine Arts, Graphic Design, Photography, Fashion & Textiles' },
        { title: 'Sports Science Track', subjects: 'Physical Education, Sports Nutrition, Kinesiology, Sports Coaching' }
      ],
      careers: ['Professional Musician', 'Sports Physiotherapist', 'Athletic Coach', 'Creative Director', 'Fashion Designer', 'Sound Engineer'],
      paavFacilities: ['Music Performance Studio', 'Full-Size Sports Field', 'Grandmothers Tailoring Centre']
    }
  };

  const gradesData = {
    ecde: {
      level: 'Early Childhood Development (Playgroup, PP1, PP2)',
      ages: 'Ages 2.5 to 5 Years',
      assessment: 'Continuous Formative Observation & Child Developmental Portfolio',
      coreAreas: ['Language & Pre-Literacy Activities', 'Mathematical & Concept Activities', 'Environmental & Nature Activities', 'Psychomotor & Creative Arts', 'Religious Education & Social Values'],
      highlights: 'Play-based sensory exploration, phonics foundation, daily mid-morning porridge, nurturing maternal care with small group ratios.'
    },
    primary: {
      level: 'Upper Primary School (Grades 1 to 6)',
      ages: 'Ages 6 to 11 Years',
      assessment: 'School-Based Assessments (60% SBA) + KPSEA National Assessment (40%)',
      coreAreas: ['English Language', 'Kiswahili / KSL', 'Mathematics', 'Science & Technology', 'Agriculture & Nutrition', 'Social Studies', 'CRE / Moral Education', 'Creative Arts & Sports'],
      highlights: 'Hands-on practical experiments, 100% textbook provision, 4K Club agriculture plots, and daily meals with Christian mentorship.'
    },
    junior: {
      level: 'Junior Secondary School (Grades 7, 8, 9)',
      ages: 'Ages 12 to 14 Years',
      assessment: 'KJSEA National Assessment + Individualized Senior School Pathway Profile',
      coreAreas: ['English & Literature', 'Kiswahili & Fasihi', 'Mathematics', 'Integrated Science (Physics/Chem/Bio)', 'Health Education', 'Pre-Technical & Pre-Career Studies', 'Agriculture', 'Social Studies', 'CRE', 'Computer Science'],
      highlights: 'Subject-specialist teachers, lab experimentation, digital coding stations, and career pathway mapping.'
    },
    senior: {
      level: 'Senior School (Grades 10, 11, 12 — In Construction)',
      ages: 'Ages 15 to 18 Years',
      assessment: 'Kenya Senior School Education Assessment (KSSEA) for Direct University Admission',
      coreAreas: ['3 Core Subjects (English, Kiswahili, Math)', 'Specialized Pathway Subjects (STEM, Social Sciences, or Arts)', 'Community Service Learning (CSL)'],
      highlights: 'Under current capital campaign to construct permanent classrooms and high-tech STEM labs in Gitombo.'
    }
  };

  const careersList = [
    {
      id: 'doctor',
      title: 'Medical Doctor / Surgeon',
      pathway: 'stem',
      subjects: ['Biology', 'Chemistry', 'Physics', 'Mathematics'],
      paavPrep: 'Integrated Science lab experiments, health hygiene projects, and strong KJSEA science foundations.'
    },
    {
      id: 'engineer',
      title: 'Software Engineer / AI Developer',
      pathway: 'stem',
      subjects: ['Computer Science', 'Mathematics', 'Physics'],
      paavPrep: 'Computer lab coding sessions, algorithmic thinking, and Pre-Technical digital studies.'
    },
    {
      id: 'lawyer',
      title: 'Advocate / Legal Scholar',
      pathway: 'social',
      subjects: ['English & Literature', 'History & Citizenship', 'CRE'],
      paavPrep: 'Debate Club oratory, critical analysis of ethical dilemmas, and mock parliament sessions.'
    },
    {
      id: 'agronomist',
      title: 'Agri-Tech & Farm Enterprise Leader',
      pathway: 'stem',
      subjects: ['Agriculture & Nutrition', 'Biology', 'Business Studies'],
      paavPrep: 'Hands-on organic farming in the 4K Club plot, drip irrigation testing, and crop management.'
    },
    {
      id: 'musician',
      title: 'Music Producer / Choral Director',
      pathway: 'arts',
      subjects: ['Music Theory & Instruments', 'Creative Arts', 'English'],
      paavPrep: 'School choir, recorder and keyboard training, chapel worship leadership, and music competitions.'
    }
  ];

  return (
    <div className="academic-pathway-navigator" style={{
      background: 'linear-gradient(155deg, #FFFDF7 0%, #FDF2D6 100%)',
      border: '1.5px solid rgba(217, 155, 38, 0.68)',
      borderTop: '4px solid var(--gold-accent)',
      boxShadow: '0 14px 36px rgba(181, 118, 18, 0.14)',
      borderRadius: '16px',
      padding: '36px',
      margin: '40px 0'
    }}>
      {/* HEADER WITH TABS */}
      <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 30px' }}>
        <span className="lead-badge">COMPETENCY BASED EDUCATION (CBE)</span>
        <h3 style={{ fontSize: 'clamp(24px, 2.6vw, 34px)', color: 'var(--primary-navy)', margin: '8px 0 10px' }}>
          Interactive Academic Pathway Navigator
        </h3>
        <p style={{ color: '#64748b', fontSize: '15px', margin: 0 }}>
          Explore Kenya&apos;s new curriculum framework, understand grade-by-grade milestones, and discover how PAAV-Gitombo prepares learners for future careers.
        </p>

        {/* TOP LEVEL NAVIGATION TABS */}
        <div style={{
          display: 'inline-flex',
          background: '#f1f5f9',
          borderRadius: '30px',
          padding: '4px',
          marginTop: '20px',
          gap: '4px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          {[
            { id: 'pathways', label: '1. Senior School Pathways (KSSEA)', icon: 'fa-solid fa-graduation-cap' },
            { id: 'grades', label: '2. Grade-by-Grade Curriculum', icon: 'fa-solid fa-layer-group' },
            { id: 'career', label: '3. Career Discovery Tool', icon: 'fa-solid fa-compass' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: activeTab === tab.id ? 'var(--primary-red)' : 'transparent',
                color: activeTab === tab.id ? '#ffffff' : '#475569',
                border: 0,
                padding: '8px 18px',
                borderRadius: '24px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}
            >
              <i className={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: SENIOR SCHOOL PATHWAYS */}
      {activeTab === 'pathways' && (
        <div>
          {/* PATHWAY SELECTOR BUTTONS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px', marginBottom: '25px' }}>
            {Object.keys(pathways).map(key => {
              const p = pathways[key];
              const isSelected = selectedPathway === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedPathway(key)}
                  style={{
                    background: isSelected ? '#ffffff' : '#f8fafc',
                    border: isSelected ? `2px solid ${p.color}` : '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '18px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 4px 14px rgba(0,0,0,0.08)' : 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <i className={p.icon} style={{ fontSize: '20px', color: p.color }} />
                    <span style={{ fontSize: '11px', background: `${p.color}15`, color: p.color, padding: '2px 8px', borderRadius: '10px', fontWeight: 800 }}>
                      {p.badge}
                    </span>
                  </div>
                  <strong style={{ display: 'block', fontSize: '14.5px', color: '#1e293b' }}>{p.name.split('(')[0]}</strong>
                  <small style={{ color: '#64748b', fontSize: '12px' }}>{p.name.includes('(') ? `(${p.name.split('(')[1]}` : ''}</small>
                </button>
              );
            })}
          </div>

          {/* ACTIVE PATHWAY DETAILS PANEL */}
          {pathways[selectedPathway] && (
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderLeft: `6px solid ${pathways[selectedPathway].color}`,
              borderRadius: '10px',
              padding: '28px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', marginBottom: '16px' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '20px', color: '#0f172a' }}>{pathways[selectedPathway].name}</h4>
                  <p style={{ margin: '6px 0 0', fontSize: '14.5px', color: '#475569', lineHeight: 1.6 }}>
                    {pathways[selectedPathway].description}
                  </p>
                </div>
                <Link href="/donate" className="btn-primary" style={{ padding: '8px 18px', fontSize: '12.5px' }}>
                  <i className="fa-solid fa-hand-holding-heart" style={{ marginRight: '6px' }} /> Support Senior School Fund
                </Link>
              </div>

              {/* TRACKS */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', margin: '20px 0' }}>
                {pathways[selectedPathway].tracks.map((t, idx) => (
                  <div key={idx} style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <strong style={{ display: 'block', fontSize: '14px', color: pathways[selectedPathway].color, marginBottom: '4px' }}>
                      {t.title}
                    </strong>
                    <div style={{ fontSize: '12.5px', color: '#334155' }}>
                      Core Subjects: <strong>{t.subjects}</strong>
                    </div>
                  </div>
                ))}
              </div>

              {/* CAREERS & PAAV EQUIPPED FACILITIES */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                <div>
                  <small style={{ fontWeight: 800, color: '#64748b', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}>
                    Target Career Pathways
                  </small>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                    {pathways[selectedPathway].careers.map((c, i) => (
                      <span key={i} style={{ background: '#e2e8f0', color: '#1e293b', fontSize: '11.5px', padding: '3px 9px', borderRadius: '4px', fontWeight: 600 }}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <small style={{ fontWeight: 800, color: '#64748b', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}>
                    PAAV-Gitombo Campus Facilities
                  </small>
                  <ul style={{ margin: '6px 0 0', paddingLeft: '16px', fontSize: '12.5px', color: '#334155', lineHeight: 1.6 }}>
                    {pathways[selectedPathway].paavFacilities.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GRADE BY GRADE CURRICULUM */}
      {activeTab === 'grades' && (
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {[
              { id: 'ecde', label: 'Early Years (Playgroup – PP2)' },
              { id: 'primary', label: 'Primary (Grades 1 – 6)' },
              { id: 'junior', label: 'Junior School (Grades 7 – 9)' },
              { id: 'senior', label: 'Senior School (Grades 10 – 12)' }
            ].map(g => (
              <button
                key={g.id}
                onClick={() => setSelectedGrade(g.id)}
                style={{
                  background: selectedGrade === g.id ? 'var(--primary-red)' : '#f1f5f9',
                  color: selectedGrade === g.id ? '#ffffff' : '#334155',
                  border: 0,
                  padding: '10px 18px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {g.label}
              </button>
            ))}
          </div>

          {gradesData[selectedGrade] && (
            <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                <h4 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>{gradesData[selectedGrade].level}</h4>
                <span style={{ fontSize: '12px', background: '#dbeafe', color: '#1e40af', padding: '3px 10px', borderRadius: '12px', fontWeight: 700 }}>
                  {gradesData[selectedGrade].ages}
                </span>
              </div>

              <div style={{ background: '#ffffff', padding: '12px 16px', borderRadius: '6px', marginBottom: '16px', border: '1px solid #e2e8f0', fontSize: '13.5px', color: '#334155' }}>
                <strong>Assessment Mode:</strong> {gradesData[selectedGrade].assessment}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <strong style={{ fontSize: '13px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Core Learning Areas &amp; Competencies:
                </strong>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', marginTop: '8px' }}>
                  {gradesData[selectedGrade].coreAreas.map((area, i) => (
                    <div key={i} style={{ background: '#ffffff', padding: '8px 12px', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '12.5px', color: '#1e293b' }}>
                      <i className="fa-solid fa-check" style={{ color: 'var(--primary-red)', marginRight: '6px' }} />
                      {area}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: 'rgba(137,0,7,0.04)', padding: '12px 16px', borderRadius: '6px', borderLeft: '4px solid var(--primary-red)', fontSize: '13px', color: '#334155' }}>
                <strong>PAAV-Gitombo Distinction:</strong> {gradesData[selectedGrade].highlights}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CAREER DISCOVERY TOOL */}
      {activeTab === 'career' && (
        <div>
          <p style={{ fontSize: '14.5px', color: '#475569', marginBottom: '16px' }}>
            Select a career ambition below to see how our CBC curriculum and extracurricular clubs build the foundation for success:
          </p>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {careersList.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedCareer(c.id)}
                style={{
                  background: selectedCareer === c.id ? 'var(--gold-accent)' : '#f1f5f9',
                  color: selectedCareer === c.id ? '#181C22' : '#334155',
                  border: 0,
                  padding: '9px 16px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {c.title}
              </button>
            ))}
          </div>

          {(() => {
            const match = careersList.find(c => c.id === selectedCareer) || careersList[0];
            return (
              <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #e2e8f0', borderTop: '4px solid var(--primary-red)' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#0f172a' }}>
                  Preparation for: {match.title}
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', margin: '14px 0' }}>
                  <div style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <small style={{ color: '#64748b', fontWeight: 800, textTransform: 'uppercase', fontSize: '11px' }}>Recommended KSSEA Pathway</small>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--primary-red)', marginTop: '4px' }}>
                      {match.pathway.toUpperCase()} PATHWAY
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <small style={{ color: '#64748b', fontWeight: 800, textTransform: 'uppercase', fontSize: '11px' }}>Key Subjects to Master</small>
                    <div style={{ fontSize: '13.5px', color: '#1e293b', marginTop: '4px', fontWeight: 600 }}>
                      {match.subjects.join(', ')}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <small style={{ color: '#64748b', fontWeight: 800, textTransform: 'uppercase', fontSize: '11px' }}>PAAV-Gitombo Practical Training</small>
                  <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
                    {match.paavPrep}
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
