'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

const MODULE_GROUPS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: 'fa-solid fa-gauge-high',
    desc: 'Quick summary, alerts & most-used editors',
    modules: [
      { id: 'site-content', label: 'Website Banner, Home & Donate', keywords: 'banner alert ticker home intro cta donate paybill mpesa equity tai footer campaign flyer target raised' },
      { id: 'editor', label: 'School Profile, Mission & Contacts', keywords: 'name motto slogan location phone email about mission vision values hours' }
    ]
  },
  {
    id: 'website',
    label: 'Home, Banner & Donate',
    icon: 'fa-solid fa-house-chimney',
    desc: 'Edit homepage text, top alert banner, hero slides & fundraising campaign',
    modules: [
      { id: 'site-content', label: 'Banner, Homepage Text, Donate & Footer', keywords: 'alert banner ticker home intro cta donate paybill campaign flyer target raised footer' },
      { id: 'hero', label: 'Homepage Hero Slides', keywords: 'hero banner slider carousel image headline subtitle' },
      { id: 'metrics', label: 'Distinction Numbers (At a Glance)', keywords: 'metrics stats population ratio years excellence numbers' },
      { id: 'editor', label: 'Institution Profile & Contacts', keywords: 'welcome about mission vision values phone email location maps hours' }
    ]
  },
  {
    id: 'schools',
    label: 'Schools, Fees & Exams',
    icon: 'fa-solid fa-graduation-cap',
    desc: 'Manage ECDE/Primary/Junior campuses, fees, exam results & quick links',
    modules: [
      { id: 'campuses', label: 'Campuses & Population', keywords: 'campuses schools ecde primary junior senior enroll learners ratios' },
      { id: 'editor', label: 'Edit Campus / Group Details', keywords: 'school cover photo profile welcome about mission vision' },
      { id: 'fees', label: 'School Fees & Payment Links', keywords: 'fees payment portal pdf drive structure tuition' },
      { id: 'exams', label: 'KPSEA & KJSEA Exam Results', keywords: 'exams results kpsea kjsea grades performance academic' },
      { id: 'quicklinks', label: 'Quick Links Menu', keywords: 'quick links shortcuts resources' }
    ]
  },
  {
    id: 'media',
    label: 'Pictorial & Videos',
    icon: 'fa-solid fa-photo-film',
    desc: 'Upload photos, moderate comments & manage school videos',
    modules: [
      { id: 'gallery', label: 'Pictorial Gallery & Comments', keywords: 'photos pictures pictorial gallery likes comments upload albums categories' },
      { id: 'videos', label: 'Campus Videos & YouTube', keywords: 'videos youtube mp4 founder story choir play' }
    ]
  },
  {
    id: 'stories',
    label: 'News, Events & Voices',
    icon: 'fa-solid fa-newspaper',
    desc: 'Publish news, school calendar events, leadership notes & testimonials',
    modules: [
      { id: 'news', label: 'News & Announcements', keywords: 'news blog articles stories announcements publish' },
      { id: 'events', label: 'School Calendar & Events', keywords: 'events calendar term dates open day' },
      { id: 'leadership', label: 'Leadership & Founder Messages', keywords: 'leadership director founder headteacher principal message' },
      { id: 'parent-reviews', label: 'Parent Reviews Queue', keywords: 'parent reviews testimonials approve pending' },
      { id: 'learner-voices', label: 'Student Voices', keywords: 'student voices learner quotes' },
      { id: 'alumni', label: 'Alumni Impact Stories', keywords: 'alumni graduates high school scholarship' }
    ]
  },
  {
    id: 'inbox',
    label: 'Inbox, Tours & Careers',
    icon: 'fa-solid fa-inbox',
    desc: 'View visit bookings, parent enquiries, school webmail & job applications',
    modules: [
      { id: 'visits', label: 'Campus Visit Bookings', keywords: 'visits tours bookings calendar walk-in' },
      { id: 'enquiries', label: 'Admissions Enquiries', keywords: 'enquiries inquiries parent questions contact' },
      { id: 'webmail', label: 'Webmail Inbox (@paav-gitomboschool.co.ke)', keywords: 'webmail email inbox resend compose send' },
      { id: 'careers', label: 'Jobs & Career Applications', keywords: 'careers jobs vacancies hiring applicants cv' }
    ]
  },
  {
    id: 'settings',
    label: 'Admins, Security & Cloud',
    icon: 'fa-solid fa-sliders',
    desc: 'Manage admin accounts, password OTP, social media & SMS gateways',
    modules: [
      { id: 'admins', label: 'Staff & Admin Accounts', keywords: 'admins users accounts password permissions' },
      { id: 'security', label: 'OTP & Recovery Security', keywords: 'security otp password change recovery' },
      { id: 'integrations', label: 'Social Media, Outreach & Cloud', keywords: 'social facebook instagram youtube whatsapp twitter tiktok coloradogives turso resend' },
      { id: 'inbound', label: 'SMS Gateway & Inbound Logs', keywords: 'sms africas talking telecom inbound logs' }
    ]
  }
];

const MODULE_META = new Map();
for (const g of MODULE_GROUPS) {
  for (const m of g.modules) {
    if (!MODULE_META.has(m.id)) {
      MODULE_META.set(m.id, { ...m, groupId: g.id, groupLabel: g.label });
    }
  }
}

export default function AdminDashboardShell({
  stats = {},
  isScoped = false,
  children
}) {
  const containerRef = useRef(null);
  const [activeGroup, setActiveGroup] = useState('overview');
  const [focusedModule, setFocusedModule] = useState('all'); // 'all' (group sections) or specific module id
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllMode, setShowAllMode] = useState(false);

  const visibleGroups = useMemo(() => {
    if (!isScoped) return MODULE_GROUPS;
    return MODULE_GROUPS.map(g => ({
      ...g,
      modules: g.modules.filter(m => !['site-content', 'campuses', 'admins', 'metrics'].includes(m.id))
    })).filter(g => g.modules.length > 0);
  }, [isScoped]);

  const jumpToModule = (moduleId) => {
    if (!moduleId) return;
    const meta = MODULE_META.get(moduleId);
    setShowAllMode(false);
    setSearchQuery('');
    if (meta) {
      setActiveGroup(meta.groupId);
      setFocusedModule(moduleId);
    } else {
      setFocusedModule(moduleId);
    }
    try {
      if (window.location.hash !== `#${moduleId}`) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${moduleId}`);
      }
      window.scrollTo({ top: Math.max(0, (containerRef.current?.offsetTop || 140) - 90), behavior: 'smooth' });
    } catch {}
  };

  useEffect(() => {
    const applyHashOrQuery = () => {
      try {
        const hash = String(window.location.hash || '').replace(/^#/, '').trim();
        const params = new URLSearchParams(window.location.search || '');
        if (hash && MODULE_META.has(hash)) {
          const meta = MODULE_META.get(hash);
          setActiveGroup(meta.groupId);
          setFocusedModule(hash);
          setShowAllMode(false);
          return;
        }
        if (params.get('edit')) {
          setActiveGroup('schools');
          setFocusedModule('editor');
          setShowAllMode(false);
        }
      } catch {}
    };

    applyHashOrQuery();
    window.addEventListener('hashchange', applyHashOrQuery);
    return () => window.removeEventListener('hashchange', applyHashOrQuery);
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matches = [];
    for (const [id, meta] of MODULE_META.entries()) {
      if (isScoped && ['site-content', 'campuses', 'admins', 'metrics'].includes(id)) continue;
      if (`${id} ${meta.label} ${meta.keywords} ${meta.groupLabel}`.toLowerCase().includes(q)) {
        matches.push(meta);
      }
    }
    return matches;
  }, [searchQuery, isScoped]);

  const visibleModuleIds = useMemo(() => {
    if (showAllMode) return null; // null = show every section
    if (searchMatches) {
      return new Set(searchMatches.map(m => m.id));
    }
    if (focusedModule && focusedModule !== 'all') {
      return new Set([focusedModule]);
    }
    const grp = visibleGroups.find(g => g.id === activeGroup) || visibleGroups[0];
    return new Set((grp?.modules || []).map(m => m.id));
  }, [showAllMode, searchMatches, focusedModule, visibleGroups, activeGroup]);

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    root.dataset.shellReady = '1';
    const sections = root.querySelectorAll('.admin-section-panel');
    sections.forEach(sec => {
      const id = sec.getAttribute('id') || '';
      const isVisible = !visibleModuleIds || visibleModuleIds.has(id);
      if (isVisible) {
        sec.setAttribute('data-visible', 'true');
      } else {
        sec.removeAttribute('data-visible');
      }
    });
  }, [visibleModuleIds, children]);

  // Intercept in-page anchor links inside the shell (e.g., <a href="#gallery">)
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const onClick = (e) => {
      const anchor = e.target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const targetId = String(anchor.getAttribute('href') || '').slice(1);
      if (targetId && MODULE_META.has(targetId)) {
        e.preventDefault();
        jumpToModule(targetId);
      }
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, []);

  const currentGroup = visibleGroups.find(g => g.id === activeGroup) || visibleGroups[0];

  return (
    <div ref={containerRef} className="admin-workspace-shell" data-shell-ready="0">
      {/* WORKSPACE CONTROL BAR: SEARCH + QUICK STATUS SUMMARY */}
      <div className="admin-workspace-topbar">
        <div className="admin-workspace-search-wrap">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value.trim()) setShowAllMode(false);
            }}
            placeholder="Find anything to edit (e.g. Donate, Paybill, Banner, Photos, Videos, Fees, Password)..."
            aria-label="Search Staff Portal modules"
          />
          {searchQuery && (
            <button
              type="button"
              className="admin-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </div>

        <div className="admin-workspace-view-toggles">
          <button
            type="button"
            className={`admin-view-pill ${showAllMode ? 'is-active' : ''}`}
            onClick={() => {
              setShowAllMode(prev => !prev);
              setSearchQuery('');
            }}
          >
            <i className={`fa-solid ${showAllMode ? 'fa-layer-group' : 'fa-list-check'}`} />
            {showAllMode ? 'Showing All Sections' : 'Show All Sections'}
          </button>
          <Link href="/pictorial" target="_blank" className="admin-view-pill">
            <i className="fa-solid fa-images" /> Pictorial Page
          </Link>
          <Link href="/donate" target="_blank" className="admin-view-pill">
            <i className="fa-solid fa-hand-holding-heart" /> Donate Page
          </Link>
        </div>
      </div>

      {/* CATEGORY TABS BAR */}
      <nav className="admin-category-tabs" aria-label="Admin Portal Sections">
        {visibleGroups.map(grp => {
          const isCurrent = !showAllMode && !searchMatches && activeGroup === grp.id;
          let badgeCount = 0;
          if (grp.id === 'stories') badgeCount = Number(stats.pendingReviews || 0);
          if (grp.id === 'inbox') badgeCount = Number(stats.pendingVisits || 0) + Number(stats.pendingEnquiries || 0);
          return (
            <button
              key={grp.id}
              type="button"
              onClick={() => {
                setShowAllMode(false);
                setSearchQuery('');
                setActiveGroup(grp.id);
                setFocusedModule('all');
              }}
              className={`admin-category-tab ${isCurrent ? 'is-active' : ''}`}
            >
              <i className={grp.icon} aria-hidden="true" />
              <span>{grp.label}</span>
              {badgeCount > 0 && (
                <span className="admin-tab-badge" title={`${badgeCount} items needing attention`}>
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* OVERVIEW DASHBOARD CARDS (Shown on Overview tab when not searching) */}
      {!showAllMode && !searchMatches && activeGroup === 'overview' && focusedModule === 'all' && (
        <div className="admin-overview-board">
          <div className="admin-overview-grid">
            <button type="button" className="admin-kpi-card" onClick={() => jumpToModule('site-content')}>
              <span className="admin-kpi-icon is-gold"><i className="fa-solid fa-pen-ruler" /></span>
              <div>
                <div className="admin-kpi-label">Website &amp; Donate Text</div>
                <div className="admin-kpi-value">Edit Live</div>
                <div className="admin-kpi-hint">Banner, Homepage, Paybills, Flyer, Footer</div>
              </div>
            </button>

            <button type="button" className="admin-kpi-card" onClick={() => jumpToModule('gallery')}>
              <span className="admin-kpi-icon is-crimson"><i className="fa-solid fa-camera-retro" /></span>
              <div>
                <div className="admin-kpi-label">Pictorial Gallery</div>
                <div className="admin-kpi-value">{stats.photosCount ?? 0} Photos</div>
                <div className="admin-kpi-hint">{stats.commentsCount ?? 0} visitor comments</div>
              </div>
            </button>

            <button type="button" className="admin-kpi-card" onClick={() => jumpToModule('news')}>
              <span className="admin-kpi-icon is-navy"><i className="fa-solid fa-newspaper" /></span>
              <div>
                <div className="admin-kpi-label">News &amp; Events</div>
                <div className="admin-kpi-value">{(stats.newsCount ?? 0) + (stats.eventsCount ?? 0)} Items</div>
                <div className="admin-kpi-hint">{stats.newsCount ?? 0} posts &bull; {stats.eventsCount ?? 0} events</div>
              </div>
            </button>

            <button type="button" className="admin-kpi-card" onClick={() => jumpToModule('visits')}>
              <span className="admin-kpi-icon is-emerald"><i className="fa-solid fa-calendar-check" /></span>
              <div>
                <div className="admin-kpi-label">Tours &amp; Enquiries</div>
                <div className="admin-kpi-value">{(stats.visitsCount ?? 0) + (stats.enquiriesCount ?? 0)} Requests</div>
                <div className="admin-kpi-hint">{stats.pendingReviews ? `${stats.pendingReviews} reviews pending approval` : 'All caught up'}</div>
              </div>
            </button>
          </div>

          <div className="admin-quick-shortcuts">
            <span className="admin-quick-shortcuts-title">Most Common Updates:</span>
            <button type="button" onClick={() => jumpToModule('site-content')}>Edit Banner &amp; Donate Numbers</button>
            <button type="button" onClick={() => jumpToModule('hero')}>Change Homepage Slides</button>
            <button type="button" onClick={() => jumpToModule('gallery')}>Upload / Delete Pictures</button>
            <button type="button" onClick={() => jumpToModule('news')}>Post School News</button>
            <button type="button" onClick={() => jumpToModule('fees')}>Update Fees Link</button>
            <button type="button" onClick={() => jumpToModule('videos')}>Manage Videos</button>
            <button type="button" onClick={() => jumpToModule('parent-reviews')}>Approve Parent Reviews</button>
            <button type="button" onClick={() => jumpToModule('security')}>Change Password</button>
          </div>
        </div>
      )}

      {/* SUB-MODULE FILTER STRIP (Within Active Category or Search Results) */}
      {!showAllMode && (
        <div className="admin-submodule-bar">
          {searchMatches ? (
            <>
              <div className="admin-submodule-caption">
                <strong>{searchMatches.length}</strong> module{searchMatches.length === 1 ? '' : 's'} matching &ldquo;{searchQuery}&rdquo;
              </div>
              <div className="admin-submodule-pills">
                {searchMatches.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    className={`admin-submodule-pill ${focusedModule === m.id ? 'is-active' : ''}`}
                    onClick={() => jumpToModule(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="admin-submodule-caption">
                <strong>{currentGroup?.label}:</strong> {currentGroup?.desc}
              </div>
              <div className="admin-submodule-pills">
                <button
                  type="button"
                  className={`admin-submodule-pill ${focusedModule === 'all' ? 'is-active' : ''}`}
                  onClick={() => setFocusedModule('all')}
                >
                  All in {currentGroup?.label}
                </button>
                {(currentGroup?.modules || []).map(m => (
                  <button
                    key={m.id}
                    type="button"
                    className={`admin-submodule-pill ${focusedModule === m.id ? 'is-active' : ''}`}
                    onClick={() => jumpToModule(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* EMPTY SEARCH STATE */}
      {searchMatches && searchMatches.length === 0 && (
        <div className="admin-empty-search">
          <i className="fa-solid fa-folder-open" />
          <p>No portal section matched &ldquo;{searchQuery}&rdquo;. Try searching for &ldquo;donate&rdquo;, &ldquo;photo&rdquo;, &ldquo;news&rdquo;, &ldquo;fees&rdquo;, or click Show All Sections.</p>
          <button type="button" className="button button-primary" onClick={() => setSearchQuery('')}>
            Reset Search
          </button>
        </div>
      )}

      {/* SECTIONS CONTENT STAGE */}
      <div className="admin-sections-stage">
        {children}
      </div>
    </div>
  );
}
