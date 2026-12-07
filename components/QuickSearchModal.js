'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const QUICK_CHIPS = [
  { label: 'Donate & Sponsor', query: 'donate' },
  { label: 'Campus Tour', query: 'tour' },
  { label: 'Daily Meals & Ministries', query: 'meals' },
  { label: 'ECD / Primary', query: 'primary' },
  { label: 'Junior School (JSS)', query: 'jss' },
  { label: 'Senior School Campaign', query: 'senior' },
  { label: 'Science & ICT Lab', query: 'labs' },
  { label: 'WhatsApp', query: 'whatsapp' }
];

const SEARCH_ITEMS = [
  // Academic Levels & Campaign
  {
    id: 'senior-school',
    title: 'Future Senior School Campaign & 100% Sponsorships',
    category: 'Capital Campaign',
    badge: 'Campaign',
    desc: 'Help build Gitombo Village’s first Senior School & sponsor 25+ secondary/college graduates.',
    url: '/donate#senior-school',
    icon: 'fa-solid fa-hand-holding-heart',
    tags: ['senior', 'high school', 'donate', 'sponsor', 'campaign', 'scholarship', 'college']
  },
  {
    id: 'jss',
    title: 'Junior School (Grades 7, 8 & 9)',
    category: '3 CBC Levels',
    badge: 'Junior School',
    desc: '9 mandatory CBC subjects, learner-centered projects, KJSEA & Senior pathway guidance.',
    url: '/s/paav-junior',
    icon: 'fa-solid fa-school',
    tags: ['junior', 'jss', 'grade 7', 'grade 8', 'grade 9', 'kjsea', 'cbe', 'cbc', 'day']
  },
  {
    id: 'primary-school',
    title: 'Primary School (Grades 1 – 6)',
    category: '3 CBC Levels',
    badge: 'Primary School',
    desc: 'Lower & Upper Primary CBC learning, KPSEA preparation, daily meals & 100% textbooks.',
    url: '/s/paav-primary',
    icon: 'fa-solid fa-book-open-reader',
    tags: ['primary', 'grade 1', 'grade 2', 'grade 3', 'grade 4', 'grade 5', 'grade 6', 'kpsea', 'day']
  },
  {
    id: 'early-learning',
    title: 'ECD Education (Playgroup, PP1 & PP2)',
    category: '3 CBC Levels',
    badge: 'ECD Level',
    desc: 'Play-based discovery, early literacy, numeracy, creative arts & joyful socialization.',
    url: '/s/paav-ecde',
    icon: 'fa-solid fa-shapes',
    tags: ['kindergarten', 'early learning', 'ecde', 'ecd', 'pp1', 'pp2', 'playgroup', 'day']
  },
  {
    id: 'academics-overview',
    title: 'CBC Curriculum & Career Navigator',
    category: 'Academics',
    badge: 'Curriculum',
    desc: 'Interactive CBC Grade-by-Grade Curriculum, KJSEA placement & Career Discovery tool.',
    url: '/academics',
    icon: 'fa-solid fa-award',
    tags: ['academics', 'curriculum', 'cbe', 'cbc', 'kpsea', 'kjsea', 'exams', 'results']
  },

  // Admissions & Support
  {
    id: 'book-tour',
    title: 'Visit Gitombo Campus & Book Tour',
    category: 'Admissions',
    badge: 'Campus Visit',
    desc: 'Schedule a walking tour of our classrooms, Science room, ICT lab, Library, Music room & 4K garden.',
    url: '/admissions#visit',
    icon: 'fa-regular fa-calendar-check',
    tags: ['visit', 'tour', 'book', 'campus visit', 'walk', 'appointment', 'view']
  },
  {
    id: 'admissions-apply',
    title: 'Admissions & Enrolment (Day School)',
    category: 'Admissions',
    badge: 'Enrolment',
    desc: 'Day-school admission guidelines across ECD Education, Primary School & Junior School.',
    url: '/admissions',
    icon: 'fa-solid fa-file-signature',
    tags: ['admission', 'apply', 'enrol', 'join', 'intake', 'requirements', 'forms', 'documents']
  },
  {
    id: 'school-fees',
    title: 'Donate, Sponsorship Calculator & Guidelines',
    category: 'Giving & Fees',
    badge: 'M-Pesa & Bank',
    desc: 'Tai Sacco Paybill 644700, Equity Paybill 247247, Hope Gitombo & Sponsorship Calculator.',
    url: '/donate',
    icon: 'fa-solid fa-receipt',
    tags: ['fees', 'donate', 'mpesa', 'paybill', 'sponsor', 'equity', 'tai sacco']
  },

  // Facilities & Campus Life
  {
    id: 'student-ministries',
    title: 'Sunday School, Pillars Ministry & Daily Meals',
    category: 'Campus Life',
    badge: 'Student Life',
    desc: '100+ weekly Sunday School learners, Pillars parent micro-loans, Wednesday Bible study & hot meals.',
    url: '/student-life',
    icon: 'fa-solid fa-bowl-food',
    tags: ['meals', 'food', 'sunday school', 'pillars', 'ministry', 'bible', 'day', 'lunch']
  },
  {
    id: 'clubs-extracurricular',
    title: '4K Agriculture, Debate, Music, Chess & ICT Clubs',
    category: 'Campus Life',
    badge: 'Clubs',
    desc: 'Thursday Debate Club, keyboard/recorder music lessons, 4K rabbit & cow farm, and Chess.',
    url: '/co-curricular',
    icon: 'fa-solid fa-music',
    tags: ['clubs', '4k', 'agriculture', 'debate', 'music', 'chess', 'sports', 'ict', 'computer']
  },
  {
    id: 'science-labs',
    title: 'Science Laboratories & STEM Hubs',
    category: 'Campus Life',
    badge: 'Facilities',
    desc: 'Pre-Technical workshops, Integrated Science labs, ICT suites, and digital coding stations.',
    url: '/facilities#laboratories',
    icon: 'fa-solid fa-flask-vial',
    tags: ['science', 'laboratory', 'labs', 'stem', 'robotics', 'computers', 'ict', 'coding']
  },
  {
    id: 'sports-co-curricular',
    title: 'Sports, Clubs & Co-Curricular Arts',
    category: 'Campus Life',
    badge: 'Co-Curricular',
    desc: 'Athletics, football, swimming, scouting, music, drama, debate, and Christian Union.',
    url: '/co-curricular',
    icon: 'fa-solid fa-futbol',
    tags: ['sports', 'clubs', 'football', 'soccer', 'swimming', 'music', 'drama', 'scouts', 'athletics']
  },
  {
    id: 'facilities-overview',
    title: 'Campus Grounds & Physical Facilities',
    category: 'Campus Life',
    badge: 'Facilities',
    desc: 'Serene highlands environment, dining halls, sports grounds, libraries, and clean sanitation.',
    url: '/facilities',
    icon: 'fa-solid fa-building-columns',
    tags: ['facilities', 'campus', 'grounds', 'library', 'dining', 'hall', 'sanitation']
  },
  {
    id: 'student-life',
    title: 'Student Life, Mentorship & Values',
    category: 'Campus Life',
    badge: 'Student Life',
    desc: 'Holistic character development, leadership opportunities, chapel devotions, and peer mentorship.',
    url: '/student-life',
    icon: 'fa-solid fa-users',
    tags: ['student life', 'mentorship', 'counseling', 'chapel', 'christian', 'prefects', 'values']
  },

  // Institutional Heritage & People
  {
    id: 'history-heritage',
    title: 'Our Faith Journey & Heritage (Est. 2014)',
    category: 'About Us',
    badge: 'Heritage',
    desc: 'Envisioned in 2003 and opened in 2014 in Gitombo, tracing our faith journey from 3 children in a mabati classroom to 230+ learners.',
    url: '/history',
    icon: 'fa-solid fa-clock-rotate-left',
    tags: ['history', 'heritage', 'founded', '2014', '2003', 'founder', 'years', 'origin', 'faith']
  },
  {
    id: 'leadership',
    title: 'Leadership & School Heads',
    category: 'About Us',
    badge: 'Governance',
    desc: 'Messages and guidance from Founder Wanjiru Mukunga, Headteacher Samuel Kivwalu, and team.',
    url: '/about/leadership',
    icon: 'fa-solid fa-user-tie',
    tags: ['leadership', 'director', 'principal', 'headteacher', 'founder', 'management', 'board', 'staff']
  },
  {
    id: 'campus-gallery',
    title: '22-Photo School Gallery & Pictorial',
    category: 'Campus Life',
    badge: 'Gallery',
    desc: 'Full school photo archive with likes, community comments, and campus moments.',
    url: '/gallery',
    icon: 'fa-solid fa-camera-retro',
    tags: ['gallery', 'pictorial', 'photos', 'pictures', 'albums']
  },
  {
    id: 'parent-testimonials',
    title: 'Parent & Alumni Testimonials',
    category: 'About Us',
    badge: 'Voices',
    desc: 'Reflections, endorsements, and firsthand experiences from parents and graduates.',
    url: '/#parent-reviews',
    icon: 'fa-solid fa-comments',
    tags: ['reviews', 'testimonials', 'parents', 'opinions', 'feedback', 'endorsements']
  },
  {
    id: 'alumni-network',
    title: 'Alumni Network & Career Achievements',
    category: 'About Us',
    badge: 'Alumni',
    desc: 'Inspiring stories of PAAV-Gitombo alumni excelling in universities and professional careers.',
    url: '/alumni',
    icon: 'fa-solid fa-user-graduate',
    tags: ['alumni', 'graduates', 'former students', 'success stories', 'careers']
  },
  {
    id: 'campus-pictorial',
    title: 'Photo Gallery & Pictorial Showcase',
    category: 'Media & Gallery',
    badge: 'Gallery',
    desc: 'High-definition photography across academic sessions, sports tournaments, and student life.',
    url: '/pictorial',
    icon: 'fa-solid fa-camera-retro',
    tags: ['photos', 'pictures', 'gallery', 'pictorial', 'images', 'events']
  },
  {
    id: 'news-bulletin',
    title: 'Latest School News & Term Bulletins',
    category: 'Media & Gallery',
    badge: 'Notices',
    desc: 'Important announcements, academic calendars, term dates, and event schedules.',
    url: '/news',
    icon: 'fa-solid fa-newspaper',
    tags: ['news', 'notices', 'bulletin', 'updates', 'announcements', 'calendar', 'term dates']
  },
  {
    id: 'careers-jobs',
    title: 'Careers & Staff Vacancies',
    category: 'About Us',
    badge: 'Careers',
    desc: 'Teaching and administrative job openings, CBE educator recruitment, and staff culture.',
    url: '/careers',
    icon: 'fa-solid fa-briefcase',
    tags: ['careers', 'jobs', 'vacancies', 'teaching', 'employment', 'work with us', 'recruitment']
  },

  // Contact & Quick Portals
  {
    id: 'contact-desk',
    title: 'Contact Admissions & Campus Enquiries',
    category: 'Contact & Portals',
    badge: 'Contact',
    desc: 'Phone lines, email directory, inquiry message form, and physical office hours.',
    url: '/contact',
    icon: 'fa-solid fa-envelope',
    tags: ['contact', 'phone', 'email', 'call', 'enquiry', 'address', 'office']
  },
  {
    id: 'whatsapp-chat',
    title: 'Chat with Admissions on WhatsApp',
    category: 'Contact & Portals',
    badge: 'WhatsApp',
    desc: 'Direct instant messaging with the PAAV-Gitombo Admissions Desk (+254 758 922 915).',
    url: 'https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire.',
    icon: 'fa-brands fa-whatsapp',
    tags: ['whatsapp', 'chat', 'direct message', 'text', 'instant reply']
  },
  {
    id: 'campus-directions',
    title: 'Google Maps Driving Directions',
    category: 'Contact & Portals',
    badge: 'Map',
    desc: 'GPS pin and driving directions to PAAV-Gitombo Community School campus in Gitombo, Kiambu.',
    url: 'https://www.google.com/maps/search/?api=1&query=PAAV-Gitombo+community+school,+XR69%2BP2H,+Gitombo,+Kiambu+County',
    icon: 'fa-solid fa-location-dot',
    tags: ['directions', 'map', 'google maps', 'location', 'where', 'how to get there', 'gps']
  },
  {
    id: 'staff-portal',
    title: 'Staff & Faculty Management Portal',
    category: 'Contact & Portals',
    badge: 'Portal',
    desc: 'Secure faculty sign-in, curriculum records, admissions queue, and student data.',
    url: '/staff-portal',
    icon: 'fa-solid fa-user-shield',
    tags: ['staff', 'portal', 'teachers', 'login', 'admin', 'faculty']
  }
];

export default function QuickSearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const router = useRouter();

  // Listen for open-quick-search custom event
  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
    };
    window.addEventListener('open-quick-search', handleOpen);
    return () => window.removeEventListener('open-quick-search', handleOpen);
  }, []);

  // Keyboard shortcut listener (Cmd+K / Ctrl+K and Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus input on open & lock scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 50);
    } else {
      document.body.style.overflow = '';
      setQuery('');
      setSelectedIndex(0);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Filter items based on query
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_ITEMS.slice(0, 8); // show popular 8 by default

    return SEARCH_ITEMS.filter(item => {
      if (item.title.toLowerCase().includes(q)) return true;
      if (item.desc.toLowerCase().includes(q)) return true;
      if (item.category.toLowerCase().includes(q)) return true;
      if (item.badge.toLowerCase().includes(q)) return true;
      if (item.tags.some(tag => tag.includes(q))) return true;
      return false;
    });
  }, [query]);

  // Reset selected index on filter change
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredItems]);

  const handleSelect = (item) => {
    setIsOpen(false);
    if (item.url.startsWith('http')) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } else {
      router.push(item.url);
    }
  };

  const handleKeyDownNav = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="quick-search-backdrop"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Search PAAV-Gitombo Community School"
    >
      <div
        className="quick-search-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP SEARCH BAR */}
        <div className="quick-search-input-wrap">
          <i className="fa-solid fa-magnifying-glass search-leading-icon" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDownNav}
            placeholder="Search programs, donate, M-Pesa, clubs, CBE levels..."
            className="quick-search-input"
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="search-clear-btn"
              aria-label="Clear query"
            >
              &times;
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="search-esc-badge"
            title="Press Esc to close"
          >
            ESC
          </button>
        </div>

        {/* QUICK SUGGESTION CHIPS */}
        <div className="quick-search-chips">
          <span className="chips-label">Popular:</span>
          {QUICK_CHIPS.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setQuery(chip.query)}
              className={`search-chip ${query === chip.query ? 'active' : ''}`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* RESULTS LIST */}
        <div className="quick-search-results" ref={resultsRef}>
          {filteredItems.length === 0 ? (
            <div className="search-empty-state">
              <i className="fa-solid fa-compass" style={{ fontSize: '32px', color: '#94a3b8', marginBottom: '12px', display: 'block' }} />
              <h4>No matching resources found for &ldquo;{query}&rdquo;</h4>
              <p>Try searching for <strong>donate</strong>, <strong>meals</strong>, <strong>clubs</strong>, <strong>admissions</strong>, or <strong>JSS</strong>.</p>
              <div style={{ marginTop: '16px' }}>
                <a
                  href="https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-gold"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px' }}
                >
                  <i className="fa-brands fa-whatsapp" /> Ask Admissions on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`search-result-item ${isSelected ? 'selected' : ''}`}
                >
                  <div className="result-icon-box">
                    <i className={item.icon} />
                  </div>
                  <div className="result-info">
                    <div className="result-top">
                      <strong className="result-title">{item.title}</strong>
                      <span className="result-badge">{item.badge}</span>
                    </div>
                    <p className="result-desc">{item.desc}</p>
                  </div>
                  <div className="result-arrow">
                    <i className="fa-solid fa-arrow-right" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER HELPER */}
        <div className="quick-search-footer">
          <div className="search-footer-hints">
            <span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> Navigate</span>
            <span><kbd>&crarr;</kbd> Select</span>
            <span><kbd>Esc</kbd> Close</span>
          </div>
          <div className="search-footer-brand">
            PAAV-Gitombo Community School &bull; More Than Academics
          </div>
        </div>
      </div>
    </div>
  );
}
