'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

const MODULE_GROUPS = [
  {
    id: 'overview',
    label: 'Dashboard Overview',
    icon: 'fa-solid fa-gauge-high',
    desc: 'Quick summary, pending alerts & one-click shortcuts to update any part of the site',
    modules: []
  },
  {
    id: 'website',
    label: 'Homepage, Banner & Donate',
    icon: 'fa-solid fa-house-chimney',
    desc: 'Edit top announcement bar, homepage story, hero slides, stats & Donate M-Pesa Paybills',
    modules: [
      { id: 'site-content', label: 'Banner, Home Copy & Donate', desc: 'Announcement bar, intro story, Paybills & flyer', keywords: 'banner alert ticker home intro cta donate paybill mpesa equity tai footer campaign flyer target raised' },
      { id: 'hero', label: 'Homepage Hero Slides', desc: 'Main carousel images, headlines & CTA buttons', keywords: 'hero banner slider carousel image headline subtitle' },
      { id: 'metrics', label: 'Distinction Numbers', desc: 'At-a-glance homepage statistics', keywords: 'metrics stats population ratio years excellence numbers' }
    ]
  },
  {
    id: 'profile',
    label: 'School Profile & Contacts',
    icon: 'fa-solid fa-address-card',
    desc: 'Update official emails, phone numbers, mission, vision, leadership & quick links',
    modules: [
      { id: 'editor', label: 'Contacts, Emails & Mission', desc: 'Phones, emails, address, mission, vision & links', keywords: 'name motto slogan location phone email contacts about mission vision values hours' },
      { id: 'leadership', label: 'Founder & Leadership', desc: 'Executive quotes, bios & portraits', keywords: 'leadership director founder headteacher principal message' },
      { id: 'quicklinks', label: 'Quick Links Menu', desc: 'Shortcut cards in navigation & footer', keywords: 'quick links shortcuts resources' }
    ]
  },
  {
    id: 'schools',
    label: 'Schools, Fees & Exams',
    icon: 'fa-solid fa-graduation-cap',
    desc: 'Manage ECD, Primary & Junior School levels, fees links & KPSEA/KJSEA results',
    modules: [
      { id: 'campuses', label: 'Campuses & Enrolment', desc: 'ECDE, Primary & Junior School details & ratios', keywords: 'campuses schools ecde primary junior senior enroll learners ratios' },
      { id: 'fees', label: 'School Fees & PDFs', desc: 'Fee structures, PDF uploads & payment URLs', keywords: 'fees payment portal pdf drive structure tuition' },
      { id: 'exams', label: 'KPSEA & KJSEA Results', desc: 'National & school assessment highlights', keywords: 'exams results kpsea kjsea grades performance academic' }
    ]
  },
  {
    id: 'media',
    label: 'Photos & Videos',
    icon: 'fa-solid fa-photo-film',
    desc: 'Upload campus photos, manage albums, moderate comments & embed YouTube/MP4 videos',
    modules: [
      { id: 'gallery', label: 'Pictorial Gallery & Comments', desc: 'Upload photos, organize albums & moderate comments', keywords: 'photos pictures pictorial gallery likes comments upload albums categories' },
      { id: 'videos', label: 'Campus Videos & YouTube', desc: 'Featured school videos & story reels', keywords: 'videos youtube mp4 founder story choir play' }
    ]
  },
  {
    id: 'stories',
    label: 'News, Events & Voices',
    icon: 'fa-solid fa-newspaper',
    desc: 'Publish school news, calendar events, parent reviews, student voices & alumni stories',
    modules: [
      { id: 'news', label: 'News & Announcements', desc: 'Publish articles & campus updates', keywords: 'news blog articles stories announcements publish' },
      { id: 'events', label: 'School Calendar & Events', desc: 'Term dates, open days & celebrations', keywords: 'events calendar term dates open day' },
      { id: 'parent-reviews', label: 'Parent Reviews Queue', desc: 'Approve or moderate parent testimonials', keywords: 'parent reviews testimonials approve pending' },
      { id: 'learner-voices', label: 'Student Voices', desc: 'Learner testimonials & aspirations', keywords: 'student voices learner quotes' },
      { id: 'alumni', label: 'Alumni Impact Stories', desc: 'Sponsored graduates & college journeys', keywords: 'alumni graduates high school scholarship' }
    ]
  },
  {
    id: 'inbox',
    label: 'Inbox, Webmail & Careers',
    icon: 'fa-solid fa-inbox',
    desc: 'Respond to campus tour bookings, admissions enquiries, webmail & job applications',
    modules: [
      { id: 'visits', label: 'Campus Tour Bookings', desc: 'Visitor schedule & SMS/email confirmations', keywords: 'visits tours bookings calendar walk-in' },
      { id: 'enquiries', label: 'Admissions Enquiries', desc: 'Parent questions & admissions desk inbox', keywords: 'enquiries inquiries parent questions contact' },
      { id: 'webmail', label: 'School Webmail', desc: 'Send & receive @paav-gitomboschool.co.ke emails', keywords: 'webmail email inbox resend compose send admissions info support finance' },
      { id: 'careers', label: 'Jobs & Applications', desc: 'Post staff openings & review applicants', keywords: 'careers jobs vacancies hiring applicants cv' }
    ]
  },
  {
    id: 'settings',
    label: 'Accounts, Security & Cloud',
    icon: 'fa-solid fa-sliders',
    desc: 'Manage admin accounts, password OTP recovery, social links & SMS/Email gateways',
    modules: [
      { id: 'admins', label: 'Staff & Admin Accounts', desc: 'Create & manage administrator logins', keywords: 'admins users accounts password permissions' },
      { id: 'security', label: 'Password & OTP Security', desc: 'Update password & recovery email/phone', keywords: 'security otp password change recovery' },
      { id: 'integrations', label: 'Social Links & Cloud Status', desc: 'Social URLs, Turso, Resend & Africa’s Talking', keywords: 'social facebook instagram youtube whatsapp twitter tiktok coloradogives turso resend' },
      { id: 'inbound', label: 'SMS Gateway & Logs', desc: 'Telecom credentials, test SMS & inbound log', keywords: 'sms africas talking telecom inbound logs' }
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
  const stageRef = useRef(null);
  const [activeGroup, setActiveGroup] = useState('overview');
  const [focusedModule, setFocusedModule] = useState('all'); // 'all' or specific module id
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllMode, setShowAllMode] = useState(false);

  const visibleGroups = useMemo(() => {
    if (!isScoped) return MODULE_GROUPS;
    return MODULE_GROUPS.map(g => ({
      ...g,
      modules: g.modules.filter(m => !['site-content', 'campuses', 'admins', 'metrics'].includes(m.id))
    })).filter(g => g.id === 'overview' || g.modules.length > 0);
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
      const targetTop = stageRef.current?.offsetTop ?? containerRef.current?.offsetTop ?? 140;
      window.scrollTo({ top: Math.max(0, targetTop - 96), behavior: 'smooth' });
    } catch {}
  };

  const selectCategory = (groupId) => {
    setShowAllMode(false);
    setSearchQuery('');
    setActiveGroup(groupId);
    const grp = visibleGroups.find(g => g.id === groupId);
    if (groupId === 'overview' || !grp?.modules?.length) {
      setFocusedModule('all');
    } else {
      setFocusedModule(grp.modules[0].id);
    }
    try {
      if (window.location.hash) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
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
          setActiveGroup('profile');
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
      if (`${id} ${meta.label} ${meta.desc || ''} ${meta.keywords} ${meta.groupLabel}`.toLowerCase().includes(q)) {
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
    if (activeGroup === 'overview' && focusedModule === 'all') {
      return new Set(); // Overview focuses cleanly on summary cards & shortcuts without dumping giant forms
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
  const currentModuleMeta = focusedModule !== 'all' ? MODULE_META.get(focusedModule) : null;

  const getGroupBadgeCount = (groupId) => {
    if (groupId === 'stories') return Number(stats.pendingReviews || 0);
    if (groupId === 'inbox') return Number(stats.pendingVisits || 0) + Number(stats.pendingEnquiries || 0);
    return 0;
  };

  return (
    <div ref={containerRef} className="admin-workspace-shell" data-shell-ready="0">
      {/* WORKSPACE TOPBAR: SEARCH + QUICK SITE LINKS */}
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
            placeholder="Search portal (e.g. Email, Donate, Paybill, Banner, Photos, Fees, Webmail, Password)..."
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
            {showAllMode ? 'Focused View' : 'Show All Panels'}
          </button>
          <Link href="/contact" target="_blank" className="admin-view-pill">
            <i className="fa-solid fa-envelope" /> Contact Page
          </Link>
          <Link href="/pictorial" target="_blank" className="admin-view-pill">
            <i className="fa-solid fa-images" /> Pictorial
          </Link>
          <Link href="/donate" target="_blank" className="admin-view-pill">
            <i className="fa-solid fa-hand-holding-heart" /> Donate Page
          </Link>
        </div>
      </div>

      {/* TWO-COLUMN WORKSPACE: CATEGORY RAIL + FOCUSED ENTRY PANEL */}
      <div className="admin-shell-layout">
        {/* LEFT CATEGORY SIDEBAR */}
        <aside className="admin-sidebar-rail" aria-label="Staff Portal Categories">
          <div className="admin-sidebar-heading">
            <i className="fa-solid fa-compass" /> Portal Categories
          </div>

          <div className="admin-sidebar-groups">
            {visibleGroups.map(grp => {
              const isCurrent = !showAllMode && !searchMatches && activeGroup === grp.id;
              const badgeCount = getGroupBadgeCount(grp.id);
              return (
                <div key={grp.id} className={`admin-sidebar-group ${isCurrent ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    onClick={() => selectCategory(grp.id)}
                    className={`admin-sidebar-group-btn ${isCurrent ? 'is-active' : ''}`}
                  >
                    <span className="admin-sidebar-group-left">
                      <i className={grp.icon} aria-hidden="true" />
                      <span>{grp.label}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span className="admin-tab-badge" title={`${badgeCount} items needing attention`}>
                        {badgeCount}
                      </span>
                    )}
                  </button>

                  {isCurrent && grp.modules.length > 0 && (
                    <div className="admin-sidebar-sublist">
                      {grp.modules.map(m => {
                        const isModActive = focusedModule === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => jumpToModule(m.id)}
                            className={`admin-sidebar-subbtn ${isModActive ? 'is-active' : ''}`}
                          >
                            <span>{m.label}</span>
                            {m.id === 'parent-reviews' && Number(stats.pendingReviews || 0) > 0 && (
                              <span className="admin-sub-count">{stats.pendingReviews}</span>
                            )}
                            {m.id === 'visits' && Number(stats.pendingVisits || 0) > 0 && (
                              <span className="admin-sub-count">{stats.pendingVisits}</span>
                            )}
                            {m.id === 'enquiries' && Number(stats.pendingEnquiries || 0) > 0 && (
                              <span className="admin-sub-count">{stats.pendingEnquiries}</span>
                            )}
                          </button>
                        );
                      })}
                      {grp.modules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setFocusedModule('all')}
                          className={`admin-sidebar-subbtn is-all ${focusedModule === 'all' ? 'is-active' : ''}`}
                        >
                          <span>View all in {grp.label}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT WORKSPACE */}
        <div ref={stageRef} className="admin-workspace-main">
          {/* OVERVIEW DASHBOARD (Clean KPI + Task Cards) */}
          {!showAllMode && !searchMatches && activeGroup === 'overview' && focusedModule === 'all' && (
            <div className="admin-overview-board">
              <div className="admin-overview-intro">
                <div>
                  <span className="admin-overview-eyebrow">STAFF PORTAL WORKSPACE</span>
                  <h2>What would you like to update on the website?</h2>
                  <p>Select a category on the left or choose one of the common tasks below to open a clean, focused editor.</p>
                </div>
              </div>

              <div className="admin-overview-grid">
                <button type="button" className="admin-kpi-card" onClick={() => jumpToModule('site-content')}>
                  <span className="admin-kpi-icon is-gold"><i className="fa-solid fa-pen-ruler" /></span>
                  <div>
                    <div className="admin-kpi-label">Banner, Home &amp; Donate</div>
                    <div className="admin-kpi-value">Edit Live</div>
                    <div className="admin-kpi-hint">Top alert bar, homepage story, Paybills &amp; flyer</div>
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

              <div className="admin-task-cards-grid">
                <button type="button" className="admin-task-card" onClick={() => jumpToModule('editor')}>
                  <i className="fa-solid fa-address-book" />
                  <div>
                    <strong>Contacts, Emails &amp; Mission</strong>
                    <span>Update phone numbers, school emails, address, mission &amp; social links</span>
                  </div>
                </button>
                <button type="button" className="admin-task-card" onClick={() => jumpToModule('webmail')}>
                  <i className="fa-solid fa-envelope-open-text" />
                  <div>
                    <strong>Open School Webmail</strong>
                    <span>Send &amp; reply as info@, admissions@, support@, admin@ or finance@</span>
                  </div>
                </button>
                <button type="button" className="admin-task-card" onClick={() => jumpToModule('hero')}>
                  <i className="fa-solid fa-images" />
                  <div>
                    <strong>Homepage Hero Slides</strong>
                    <span>Swap homepage slider photos, headlines and action buttons</span>
                  </div>
                </button>
                <button type="button" className="admin-task-card" onClick={() => jumpToModule('fees')}>
                  <i className="fa-solid fa-file-invoice-dollar" />
                  <div>
                    <strong>School Fees &amp; PDFs</strong>
                    <span>Upload fee schedule PDFs or update campus payment links</span>
                  </div>
                </button>
                <button type="button" className="admin-task-card" onClick={() => jumpToModule('campuses')}>
                  <i className="fa-solid fa-school" />
                  <div>
                    <strong>ECD, Primary &amp; Junior Levels</strong>
                    <span>Update enrolment counts, map pins and branch details</span>
                  </div>
                </button>
                <button type="button" className="admin-task-card" onClick={() => jumpToModule('security')}>
                  <i className="fa-solid fa-shield-halved" />
                  <div>
                    <strong>Security &amp; Password OTP</strong>
                    <span>Update recovery email/phone and reset administrator passwords</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* CONTEXT HEADER & SUB-MODULE PILLS (When inside a Category or Searching) */}
          {!showAllMode && (searchMatches || activeGroup !== 'overview' || focusedModule !== 'all') && (
            <div className="admin-submodule-bar">
              {searchMatches ? (
                <>
                  <div className="admin-submodule-caption">
                    <strong>{searchMatches.length}</strong> entry panel{searchMatches.length === 1 ? '' : 's'} matching &ldquo;{searchQuery}&rdquo;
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
                  <div className="admin-submodule-head">
                    <div className="admin-submodule-caption">
                      <span className="admin-breadcrumb">
                        <span>{currentGroup?.label}</span>
                        {currentModuleMeta && (
                          <>
                            <i className="fa-solid fa-chevron-right" />
                            <strong>{currentModuleMeta.label}</strong>
                          </>
                        )}
                      </span>
                      <div className="admin-submodule-subtext">
                        {currentModuleMeta?.desc || currentGroup?.desc}
                      </div>
                    </div>
                  </div>
                  {currentGroup?.modules?.length > 1 && (
                    <div className="admin-submodule-pills">
                      {currentGroup.modules.map(m => (
                        <button
                          key={m.id}
                          type="button"
                          className={`admin-submodule-pill ${focusedModule === m.id ? 'is-active' : ''}`}
                          onClick={() => jumpToModule(m.id)}
                        >
                          {m.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        className={`admin-submodule-pill ${focusedModule === 'all' ? 'is-active' : ''}`}
                        onClick={() => setFocusedModule('all')}
                      >
                        Show All in Category
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* EMPTY SEARCH STATE */}
          {searchMatches && searchMatches.length === 0 && (
            <div className="admin-empty-search">
              <i className="fa-solid fa-folder-open" />
              <p>No portal panel matched &ldquo;{searchQuery}&rdquo;. Try searching for &ldquo;email&rdquo;, &ldquo;donate&rdquo;, &ldquo;photo&rdquo;, &ldquo;news&rdquo;, &ldquo;fees&rdquo;, or click Show All Panels.</p>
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
      </div>
    </div>
  );
}
