import Link from 'next/link';
import BackButton from '@/components/BackButton';
import WebmailClient from '@/components/WebmailClient';
import AdminPasswordChange from '@/components/AdminPasswordChange';
import DeleteButton from '@/components/DeleteButton';
import AdminSyncNotice from '@/components/AdminSyncNotice';
import FormSubmitButton from '@/components/FormSubmitButton';
import MediaFileInput from '@/components/MediaFileInput';
import InlineActionButton from '@/components/InlineActionButton';
import SignOutButton from '@/components/SignOutButton';
import TelecomGatewayTester from '@/components/TelecomGatewayTester';
import AdminDashboardShell from '@/components/AdminDashboardShell';
import { getTelecomCredentials, getResendCredentials } from '@/lib/notify';
import {
  q,
  S,
  schools,
  getSchoolMapsUrl,
  getYearsOfExistence,
  getDatabaseStatus,
  CATS,
  PICTORIAL_CATEGORIES,
  PICTORIAL_CATEGORY_META,
  D,
  SF,
  getAdminPanelData,
  getGlanceMetrics,
  getAdmins,
  getPhotos,
  getAllExamResults,
  getAllParentTestimonials,
  getAllAlumniStories,
  getAllLearnerTestimonials,
  getAllEvents
} from '@/lib/db';
import { calculateInstitutionalPopulation } from '@/lib/population';

const LONG = ['welcome', 'about', 'mission', 'vision'];

const Del = ({ t, id }) => (
  <form action="/api/admin/action?action=del" method="POST" data-admin-action="del" style={{ display: 'inline', marginLeft: '6px' }}>
    <input type="hidden" name="t" value={t} />
    <input type="hidden" name="id" value={String(id)} />
    <DeleteButton
      confirmMessage="Are you sure you want to delete this record?"
      style={{
        background: '#d9534f',
        color: '#fff',
        border: 0,
        padding: '4px 10px',
        borderRadius: '3px',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: 600
      }}
    >
      Delete
    </DeleteButton>
  </form>
);

export { default as LoginForm } from '@/components/LoginForm';

export default async function Panel({ scope, edit }) {
  const years = getYearsOfExistence();
  const list = await schools();
  const popSummary = calculateInstitutionalPopulation(list);
  const me = list.find(s => s.id === scope);
  const es = scope ? me : list.find(s => s.slug === edit);

  const settings = await S();
  const keys = es ? SF : Object.keys(D);
  const vals = es || settings;
  const telecomCreds = await getTelecomCredentials();
  const resendCreds = await getResendCredentials();
  const dbStatus = getDatabaseStatus();

  const w = scope ? ' WHERE school_id=' + Number(scope) : '';

  const {
    hero,
    posts,
    photos,
    vis,
    enqs,
    inboundSms,
    inboundEmails,
    commLogs,
    emailAccountsList,
    vids,
    jobsList,
    appsList,
    leadMessages,
    quickLinksList,
    adminsList,
    glanceMetrics,
    schoolLifePhotos,
    examResultsList,
    parentTestimonialsList,
    alumniList,
    learnersList,
    eventsList,
    photoCommentsList = []
  } = await getAdminPanelData(scope);

  const Pick = () =>
    scope ? (
      <input type="hidden" name="school_id" value={scope} />
    ) : (
      <div className="form-group">
        <label>Select Target School</label>
        <select name="school_id">
          <option value="0">All Schools (Group Main)</option>
          {list.map(s => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.category || 'School'})
            </option>
          ))}
        </select>
      </div>
    );

  return (
    <main className="subpage-body" style={{ background: '#f4f6fa', minHeight: '100vh', paddingBottom: '60px' }}>
      <div className="wrapper">
        <div className="admin-panel-container">
          <AdminSyncNotice />
          <BackButton fallback="/" label="Back to Website" current="Staff & Admin Console" />
          {/* HEADER BAR */}
          <div className="admin-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
            <div>
              <div className="admin-badge"><i className="fa-solid fa-shield-halved" /> ACTIVE ADMIN SESSION</div>
              <h1 style={{ fontSize: '28px', color: 'var(--primary-navy)', margin: '4px 0 0' }}>
                {scope ? `${me?.name} Staff Portal` : 'Central Management Console: PAAV-GITOMBO COMMUNITY SCHOOL'}
              </h1>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#e6f4ea',
                color: '#137333',
                border: '1px solid #b7e1cd',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                marginTop: '6px'
              }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#137333', display: 'inline-block' }} />
                Instant Live Sync Active &bull; Published changes revalidate automatically across all devices
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <Link href="/" target="_blank" className="button button-gold" style={{ padding: '8px 16px', fontSize: '13px' }}>
                <i className="fa-solid fa-globe" /> View Live Website
              </Link>
              <SignOutButton label="Lock & Sign Out" style={{ padding: '8px 16px', fontSize: '13px' }} />
            </div>
          </div>

          {/* ORGANIZED STAFF PORTAL WORKSPACE */}
          <AdminDashboardShell
            isScoped={Boolean(scope)}
            stats={{
              photosCount: schoolLifePhotos.length,
              commentsCount: photoCommentsList.length,
              newsCount: posts.length,
              eventsCount: eventsList.length,
              visitsCount: vis.length,
              enquiriesCount: enqs.length,
              pendingReviews: parentTestimonialsList.filter(t => t.status === 'pending').length,
              pendingVisits: vis.filter(v => !v.status || v.status === 'pending').length,
              pendingEnquiries: enqs.filter(e => !e.status || e.status === 'pending').length
            }}
          >
            {/* 0. WEBSITE CONTENT, BANNER, HOMEPAGE TEXT & DONATE CAMPAIGN EDITOR */}
            {!scope && (
              <section id="site-content" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                      <i className="fa-solid fa-pen-ruler" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                      Website Banner, Homepage Copy &amp; Donate Campaign Editor
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '13.5px', margin: '4px 0 0' }}>
                      Update the top announcement bar, homepage story &amp; call-to-action, fundraising tracker, M-Pesa Paybills, fundraiser flyer, and footer text live across the whole website.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
                    <a href="#hero" className="button" style={{ background: '#f1f5f9', color: 'var(--primary-navy)', padding: '6px 12px', fontSize: '12px' }}>Hero Slides</a>
                    <a href="#editor" className="button" style={{ background: '#f1f5f9', color: 'var(--primary-navy)', padding: '6px 12px', fontSize: '12px' }}>School Contacts &amp; Mission</a>
                    <a href="#gallery" className="button" style={{ background: '#f1f5f9', color: 'var(--primary-navy)', padding: '6px 12px', fontSize: '12px' }}>Pictorial Photos</a>
                  </div>
                </div>

                <form action="/api/admin/action?action=saveSiteContent" method="POST" data-admin-action="saveSiteContent" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
                  {/* GROUP A: TOP HEADER ANNOUNCEMENT BANNER */}
                  <div style={{ gridColumn: '1 / -1', background: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: '4px solid var(--primary-red)', borderRadius: '6px', padding: '16px' }}>
                    <h3 style={{ margin: '0 0 12px', fontSize: '15px', color: 'var(--primary-navy)' }}>
                      <i className="fa-solid fa-bullhorn" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
                      Top Website Announcement Bar
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Badge Pill Text</label>
                        <input name="alert_pill" defaultValue={settings.alert_pill || 'CAMPAIGN UPDATE'} placeholder="CAMPAIGN UPDATE" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
                        <label>Announcement Banner Message</label>
                        <input
                          name="alert_text"
                          defaultValue={settings.alert_text || "Help us build Gitombo Village's first Senior School — 220+ learners thriving across ECD, Primary & Junior School."}
                          placeholder="Enter top website banner message..."
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Banner Button Label</label>
                        <input name="alert_cta_text" defaultValue={settings.alert_cta_text || 'Support Campaign'} placeholder="Support Campaign" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Banner Button Link</label>
                        <input name="alert_cta_link" defaultValue={settings.alert_cta_link || '/donate#senior-school'} placeholder="/donate#senior-school" />
                      </div>
                    </div>
                  </div>

                  {/* GROUP B: HOMEPAGE INTRO & FINAL CTA */}
                  <div style={{ gridColumn: '1 / -1', background: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: '4px solid var(--primary-navy)', borderRadius: '6px', padding: '16px' }}>
                    <h3 style={{ margin: '0 0 12px', fontSize: '15px', color: 'var(--primary-navy)' }}>
                      <i className="fa-solid fa-house-flag" style={{ color: 'var(--primary-navy)', marginRight: '8px' }} />
                      Homepage Editorial Intro, Closing Invitation &amp; Footer Summary
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Homepage Intro Eyebrow Badge</label>
                        <input name="home_intro_badge" defaultValue={settings.home_intro_badge || 'OUR SCHOOL • EST. 2014 IN GITOMBO VILLAGE'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Homepage Main Section Heading</label>
                        <input name="home_intro_heading" defaultValue={settings.home_intro_heading || 'Where Rural Barriers Yield to Christ-Centered Opportunity'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                        <label>Homepage Lead Quote / Highlight</label>
                        <textarea
                          name="home_intro_lead"
                          rows={2}
                          defaultValue={settings.home_intro_lead || '“What began as three children and one teacher inside a small iron-sheet classroom now anchors hope for over 220 learners and their entire community.”'}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                        <label>Homepage Story Paragraph</label>
                        <textarea
                          name="home_intro_body"
                          rows={3}
                          defaultValue={settings.home_intro_body || "Founded in 2014 in Gitombo 'B', Komothai, Kiambu County by Wanjiru Mukunga, PAAV-Gitombo removes financial barriers to education through daily nutritious meals, clean water, CBC textbooks, ICT literacy, spiritual mentorship, and 100% high school & college scholarships."}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Homepage Bottom CTA Eyebrow</label>
                        <input name="home_cta_eyebrow" defaultValue={settings.home_cta_eyebrow || 'ADOPT, EMPOWER & TRANSFORM'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Homepage Bottom CTA Heading</label>
                        <input name="home_cta_title" defaultValue={settings.home_cta_title || `Admissions Open for ${new Date().getFullYear()} – ${new Date().getFullYear() + 1}`} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                        <label>Homepage Bottom CTA Description</label>
                        <textarea
                          name="home_cta_desc"
                          rows={2}
                          defaultValue={settings.home_cta_desc || 'Experience a caring Christian community raising scholars, innovators, and godly leaders from Baby Class through Junior School.'}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                        <label>Footer Institutional Summary</label>
                        <textarea
                          name="footer_summary"
                          rows={2}
                          defaultValue={settings.footer_summary || "Registered Community Primary & Junior School located in Gitombo 'B', Komothai, Kiambu County (Kenya). Nurturing excellence from ECDE through Grade 9 with daily meals, ICT literacy, spiritual mentorship, and 100% high school scholarships."}
                        />
                      </div>
                    </div>
                  </div>

                  {/* GROUP C: SENIOR SCHOOL CAMPAIGN, M-PESA PAYBILLS & FLYER */}
                  <div style={{ gridColumn: '1 / -1', background: '#fffbeb', border: '1px solid #fde68a', borderLeft: '4px solid var(--gold-accent)', borderRadius: '6px', padding: '16px' }}>
                    <h3 style={{ margin: '0 0 12px', fontSize: '15px', color: 'var(--primary-navy)' }}>
                      <i className="fa-solid fa-hand-holding-heart" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
                      Donate Page, Senior School Campaign &amp; M-Pesa Paybill Details
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Campaign Title</label>
                        <input name="campaign_title" defaultValue={settings.campaign_title || "Help Build Gitombo Village's First Senior School"} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Target Goal (KES Numeric)</label>
                        <input name="campaign_target_kes" type="number" min="1" defaultValue={settings.campaign_target_kes || '15000000'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Amount Raised So Far (KES Numeric)</label>
                        <input name="campaign_raised_kes" type="number" min="0" defaultValue={settings.campaign_raised_kes || '6850000'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                        <label>Campaign Goal Description</label>
                        <textarea
                          name="campaign_goal_desc"
                          rows={2}
                          defaultValue={settings.campaign_goal_desc || 'Our pioneer Grade 9 graduates transition to Senior School soon. Partner with us to construct permanent science laboratories, classrooms, and computer labs.'}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Tai SACCO Paybill Number</label>
                        <input name="tai_paybill" defaultValue={settings.tai_paybill || '644700'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Tai SACCO Account Number</label>
                        <input name="tai_account" defaultValue={settings.tai_account || '005003818401'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Equity Bank Paybill Number</label>
                        <input name="equity_paybill" defaultValue={settings.equity_paybill || '247247'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Equity Bank Account Number</label>
                        <input name="equity_account" defaultValue={settings.equity_account || '0721674622'} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                        <label>International / ColoradoGives Donation Link</label>
                        <input name="donate_international_url" defaultValue={settings.donate_international_url || 'https://www.coloradogives.org/donate/Paav-gitombo'} />
                      </div>
                      <MediaFileInput
                        name="donate_flyer_image_file"
                        accept="image/*"
                        type="image"
                        maxSizeMB={50}
                        label="Upload New Donate Campaign Flyer Image"
                        helpText="Optional: upload a replacement fundraiser poster shown on the Donate page"
                      />
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Or Donate Flyer Image URL</label>
                        <input
                          key={settings.donate_flyer_image || 'default-flyer'}
                          name="donate_flyer_image"
                          defaultValue={settings.donate_flyer_image || '/images/campus/senior-fundraiser-flyer.jpg'}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '12px', alignItems: 'center' }}>
                    <FormSubmitButton
                      label="Save All Website Content & Sync Live"
                      pendingLabel="Saving & Syncing..."
                      successLabel="✓ Website Updated Live!"
                      variant="gold"
                    />
                  </div>
                </form>
              </section>
            )}

          {/* 1. CAMPUSES & CATEGORIES DATA (POPULATION, RATIOS, LEVELS, LOCATION, BRANCH ADMIN) */}
          {!scope && (
            <section id="campuses" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                    <i className="fa-solid fa-school" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                    Schools, Campuses &amp; Branches
                  </h2>
                  <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                    Configure campus names, categories, education levels, physical locations, and assigned branch administrators.
                  </p>
                </div>
              </div>

              {/* INSTITUTIONAL POPULATION SUMMARY & TALLY BANNER */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(139,30,45,0.06), rgba(30,35,42,0.04))',
                border: '1px solid rgba(139,30,45,0.2)',
                borderLeft: '5px solid var(--primary-red)',
                borderRadius: '8px',
                padding: '16px 20px',
                marginBottom: '20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    REGISTERED DAY SCHOOL ENROLMENT (3 CBC LEVELS)
                  </span>
                  <h4 style={{ margin: '3px 0 2px', fontSize: '17px', color: 'var(--primary-navy)' }}>
                    Total Enrolled: {popSummary.totalPopulation.toLocaleString()}+ Day Learners across ECD, Primary &amp; Junior School
                  </h4>
                  <small style={{ color: '#64748b', fontSize: '12.5px' }}>
                    {popSummary.formulaBySchools} &bull; Community Day School (Daily Nutritious Meals &amp; Textbooks Provided)
                  </small>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ background: '#ffffff', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e5b84b', fontSize: '12px', fontWeight: 700, color: 'var(--primary-red)' }}>
                    3 CBC Levels
                  </span>
                  <span style={{ background: '#ffffff', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e5b84b', fontSize: '12px', fontWeight: 700, color: 'var(--primary-navy)' }}>
                    {popSummary.totalDayScholars}+ Day Learners
                  </span>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>School / Level Name</th>
                      <th>Category</th>
                      <th>Grades / Stage</th>
                      <th>Location &amp; Map Pin</th>
                      <th>Level Coordinator</th>
                      <th>Day Learners</th>
                      <th>Attendance Mode</th>
                      <th>Total Enrolled</th>
                      <th>Ratio</th>
                      <th>Portal Access</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map(s => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.name}</strong>
                          <br />
                          <small style={{ color: '#888' }}>/s/{s.slug}</small>
                        </td>
                        <td>
                          <span style={{ background: 'var(--soft-bg)', color: s.color || '#8B1E2D', padding: '3px 8px', borderRadius: '3px', fontWeight: 700, fontSize: '12px' }}>
                            {s.category || 'SENIOR SCHOOL'}
                          </span>
                        </td>
                        <td>{s.level}</td>
                        <td style={{ minWidth: '250px' }}>
                          <form action="/api/admin/action?action=setSchoolLocation" method="POST" data-admin-action="setSchoolLocation" style={{ display: 'grid', gap: '5px' }}>
                            <input type="hidden" name="school_id" value={s.id} />
                            <input
                              name="location"
                              placeholder="Physical location / town"
                              defaultValue={s.location || "Gitombo 'B', Komothai, Kiambu County"}
                              required
                              style={{ padding: '5px 7px', fontSize: '12px', width: '100%' }}
                            />
                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                              <input
                                name="maps_url"
                                placeholder="Google Maps Pin URL (optional)"
                                defaultValue={s.maps_url || ''}
                                style={{ padding: '5px 7px', fontSize: '11.5px', flex: 1, minWidth: '130px' }}
                              />
                              <InlineActionButton
                                label="Set"
                                pendingLabel="Saving..."
                                successLabel="✓ Set!"
                                style={{ padding: '5px 9px', fontSize: '11px', background: '#8B1E2D', color: '#fff', border: 0, borderRadius: '3px', fontWeight: 700, whiteSpace: 'nowrap' }}
                              />
                              <a
                                href={getSchoolMapsUrl(s)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open school location in Google Maps"
                                style={{ fontSize: '11.5px', color: 'var(--medium-blue)', fontWeight: 700, whiteSpace: 'nowrap', textDecoration: 'none' }}
                              >
                                <i className="fa-solid fa-location-dot" /> Map
                              </a>
                            </div>
                          </form>
                        </td>
                        <td style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary-navy)' }}>{s.admin_name || s.admin_email || 'Assigned Head'}</td>
                        <td><span style={{ color: '#0369a1', fontWeight: 600 }}>{s.day_scholars || '—'}</span></td>
                        <td><span style={{ color: '#b91c1c', fontWeight: 600 }}>{s.boarders || 'Day Only'}</span></td>
                        <td><strong style={{ color: 'var(--primary-navy)' }}>{s.learners || '280 Students'}</strong></td>
                        <td>{s.ratio || '1:20'}</td>
                        <td>
                          <form action="/api/admin/action?action=setSchoolAdmin" method="POST" data-admin-action="setSchoolAdmin" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <input type="hidden" name="school_id" value={s.id} />
                            <input
                              name="admin_email"
                              placeholder="Admin email"
                              defaultValue={s.admin_email}
                              style={{ padding: '5px', fontSize: '12px', width: '130px' }}
                            />
                            <input
                              name="password"
                              type="password"
                              placeholder="New password"
                              style={{ padding: '5px', fontSize: '12px', width: '90px' }}
                            />
                            <InlineActionButton
                              label="Save"
                              pendingLabel="Saving..."
                              successLabel="✓ Saved!"
                              style={{ padding: '5px 8px', fontSize: '11px', background: '#05286B', color: '#fff', border: 0, borderRadius: '3px' }}
                            />
                          </form>
                        </td>
                        <td>
                          <Link href={`?edit=${s.slug}#editor`} style={{ color: 'var(--medium-blue)', fontWeight: 700, marginRight: '10px' }}>
                            Edit
                          </Link>
                          <Del t="schools" id={s.id} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ADD NEW SCHOOL */}
              <div style={{ marginTop: '25px', background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
                <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Add New School / Branch</h4>
                <form action="/api/admin/action?action=addSchool" method="POST" data-admin-action="addSchool" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                  <div className="form-group">
                    <label>School Name *</label>
                    <input name="name" placeholder="e.g. PAAV-Gitombo Senior School & Sponsorship" required />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <input name="category" placeholder="e.g. SENIOR SCHOOL, JSS, PRIMARY, EARLY LEARNING" defaultValue="SENIOR SCHOOL" required />
                  </div>
                  <div className="form-group">
                    <label>Level / Grades *</label>
                    <input name="level" placeholder="e.g. Grades 7 – 9 (Junior School)" defaultValue="Grades 7 – 9" required />
                  </div>
                  <div className="form-group">
                    <label>Operating Admin Username / Email</label>
                    <input name="admin_email" placeholder="e.g. senior@paav-gitomboschool.co.ke" />
                    <small style={{ color: '#888', fontSize: '11px', display: 'block', marginTop: '2px' }}>
                      Auto-derived based on first name of school (e.g. senior@...) if left blank.
                    </small>
                  </div>
                  <div className="form-group">
                    <label>Operating Admin Initial Password *</label>
                    <input name="admin_password" type="password" placeholder="Set temporary operating password" required />
                    <small style={{ color: '#888', fontSize: '11px', display: 'block', marginTop: '2px' }}>
                      Operating admin will be prompted to change upon first OTP login.
                    </small>
                  </div>
                  <div className="form-group">
                    <label>School Location / Physical Address *</label>
                    <input name="location" placeholder="e.g. Gitombo 'B', Komothai, Kiambu County" defaultValue="Gitombo 'B', Komothai, Kiambu County" required />
                    <small style={{ color: '#888', fontSize: '11px', display: 'block', marginTop: '2px' }}>
                      Town, road, subcounty, or landmark displayed on school cards and contact pages.
                    </small>
                  </div>
                  <div className="form-group">
                    <label>Google Maps Pin / Directions URL (Optional)</label>
                    <input name="maps_url" placeholder="https://maps.app.goo.gl/..." />
                    <small style={{ color: '#888', fontSize: '11px', display: 'block', marginTop: '2px' }}>
                      Paste a specific Google Maps link, or leave blank to auto-search the location above.
                    </small>
                  </div>
                  <div className="form-group">
                    <label>Assigned Branch Admin Name</label>
                    <input name="admin_name" placeholder="e.g. Mrs. Grace Njeri (Principal)" defaultValue="Branch Principal" />
                  </div>
                  <div className="form-group">
                    <label>Total Enrolled Learners</label>
                    <input name="learners" placeholder="e.g. 60 Students" defaultValue="60 Students" />
                  </div>
                  <div className="form-group">
                    <label>Attendance / Meals Support</label>
                    <input name="boarders" placeholder="e.g. Day School (Meals Provided)" defaultValue="Day School (Meals Provided)" />
                  </div>
                  <div className="form-group">
                    <label>Day Learners Count</label>
                    <input name="day_scholars" placeholder="e.g. 60 Day Learners" defaultValue="60 Day Learners" />
                  </div>
                  <div className="form-group">
                    <label>Teacher-Student Ratio</label>
                    <input name="ratio" placeholder="e.g. 1:20" defaultValue="1:20" />
                  </div>
                  <div className="form-group">
                    <label>School Color Theme</label>
                    <input name="color" type="color" defaultValue="#8B1E2D" style={{ height: '44px', width: '100%' }} />
                  </div>
                  <MediaFileInput
                    name="image"
                    accept="image/*"
                    type="image"
                    maxSizeMB={50}
                    label="School Cover Photo"
                    helpText="Supports JPG, PNG, WEBP with automatic cloud optimization"
                  />
                  <FormSubmitButton
                    label="+ Publish New School Branch"
                    pendingLabel="Publishing & Syncing..."
                    successLabel="✓ Branch Published & Synced Live!"
                    variant="secondary"
                    style={{ gridColumn: '1 / -1', marginTop: '5px' }}
                  />
                </form>
              </div>
            </section>
          )}

          {/* 1B. STAFF & ADMINISTRATOR ACCOUNTS (CREATE & MANAGE ADMINS) */}
          {!scope && (
            <section id="admins" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                    <i className="fa-solid fa-user-shield" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                    Staff &amp; Administrator Accounts
                  </h2>
                  <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                    Create and manage authorized administrators for specific school branches or central management.
                  </p>
                </div>
              </div>

              {/* LIST OF CURRENT ADMINS */}
              <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Administrator Name</th>
                      <th>Email Address</th>
                      <th>Role</th>
                      <th>Assigned Branch / Campus</th>
                      <th>Mobile Handset (SMS Alert)</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminsList.map(a => (
                      <tr key={a.id}>
                        <td>
                          <strong>{a.name}</strong>
                        </td>
                        <td>{a.email}</td>
                        <td>
                          <span style={{
                            background: a.role === 'Super Administrator' ? 'rgba(139,30,45,0.1)' : 'rgba(5,40,107,0.1)',
                            color: a.role === 'Super Administrator' ? '#8B1E2D' : 'var(--primary-navy)',
                            padding: '3px 8px',
                            borderRadius: '3px',
                            fontWeight: 700,
                            fontSize: '12px'
                          }}>
                            {a.role}
                          </span>
                        </td>
                        <td>{a.school_name || 'All Campuses'}</td>
                        <td>{a.phone || '+254 758 922 915'}</td>
                        <td>
                          <form action="/api/admin/action?action=deleteAdminAccount" method="POST" data-admin-action="deleteAdminAccount" style={{ display: 'inline' }}>
                            <input type="hidden" name="id" value={a.id} />
                            <DeleteButton
                              confirmMessage="Permanently remove this administrator account?"
                              style={{
                                background: '#d9534f',
                                color: '#fff',
                                border: 0,
                                padding: '4px 10px',
                                borderRadius: '3px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: 600
                              }}
                            >
                              Delete
                            </DeleteButton>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* CREATE ANOTHER ADMIN FORM */}
              <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
                <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Create Another Administrator</h4>
                <form action="/api/admin/action?action=createAdminAccount" method="POST" data-admin-action="createAdminAccount" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                  <div className="form-group">
                    <label>Administrator Full Name *</label>
                    <input name="name" placeholder="e.g. John Mwangi" required />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input name="email" type="email" placeholder="jmwangi@paav-gitomboschool.co.ke" required />
                  </div>
                  <div className="form-group">
                    <label>Password *</label>
                    <input name="password" type="password" placeholder="Create administrator password" required />
                  </div>
                  <div className="form-group">
                    <label>Administrator Role *</label>
                    <select name="role">
                      <option value="Branch Administrator">Branch Administrator (School Campus Head)</option>
                      <option value="Super Administrator">Super Administrator (Central Management)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Assigned School Branch *</label>
                    <select name="school_name">
                      <option value="All Campuses">All Campuses (Central Executive)</option>
                      {list.map(s => (
                        <option key={s.id} value={s.name}>
                          {s.name} ({s.category || 'School'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Mobile Handset Phone (For SMS Alerts)</label>
                    <input name="phone" placeholder="+254 722 000 000" defaultValue="+254 758 922 915" />
                  </div>
                  <FormSubmitButton
                    label="+ Register Administrator Account"
                    pendingLabel="Registering & Syncing..."
                    successLabel="✓ Administrator Registered & Synced Live!"
                    variant="gold"
                    style={{ gridColumn: '1 / -1', marginTop: '5px' }}
                  />
                </form>
              </div>
            </section>
          )}

          {/* 1B-2. PASSWORD CHANGE WITH AUTO-GENERATED OTP */}
          <section id="security" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <h2 style={{ fontSize: '22px', margin: '0 0 10px', color: 'var(--primary-navy)' }}>
              <i className="fa-solid fa-key" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
              Administrator Security &amp; Password Management (OTP Verified)
            </h2>
            <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
              Central administrators (username: <code>admin</code>) and created school operating administrators can update their login credentials. A 6-digit One-Time Password (OTP) is automatically generated and dispatched to the administrator&apos;s verified email address to confirm the update.
            </p>
            <AdminPasswordChange
              defaultEmail={vals.admin_recovery_email || vals.admin_email || 'admin@paav-gitomboschool.co.ke'}
              defaultPhone={vals.admin_recovery_phone || vals.admin_sms_phone || vals.phone || '+254 758 922 915'}
            />
          </section>

          {/* 1C-1. ACADEMIC EXAMINATION RESULTS (NATIONAL & IN-SCHOOL) */}
          <section id="exams" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-award" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
                  Academic Examination Results Manager (National &amp; In-School)
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Manage external national assessment statistics (KPSEA, KJSEA, and graduate progression) and internal school formative exam series displayed on /about#academics.
                </p>
              </div>
            </div>

            {/* LIST OF CURRENT EXAM RESULTS */}
            <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Exam / Assessment Name</th>
                    <th>School</th>
                    <th>Year</th>
                    <th>Mean Score / Band</th>
                    <th>Cohort</th>
                    <th>Highlights</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {examResultsList.map(e => (
                    <tr key={e.id}>
                      <td>
                        <span style={{
                          background: e.exam_category === 'national' ? 'rgba(139,30,45,0.1)' : 'rgba(5,40,107,0.1)',
                          color: e.exam_category === 'national' ? 'var(--primary-red)' : 'var(--primary-navy)',
                          padding: '3px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}>
                          {e.exam_category}
                        </span>
                      </td>
                      <td>
                        <strong>{e.exam_name}</strong>
                      </td>
                      <td>{e.school_name || 'All Campuses'}</td>
                      <td>{e.academic_year}</td>
                      <td><strong style={{ color: 'var(--primary-red)' }}>{e.mean_grade}</strong></td>
                      <td>{e.cohort_size || '—'}</td>
                      <td style={{ fontSize: '12px', maxWidth: '240px' }}>
                        <div>{e.performance_breakdown}</div>
                        {e.top_subjects && <small style={{ color: '#666' }}>Subjects: {e.top_subjects}</small>}
                      </td>
                      <td>
                        <span style={{ background: e.is_published ? '#d4edda' : '#fff3cd', color: e.is_published ? '#155724' : '#856404', padding: '2px 6px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}>
                          {e.is_published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <form action="/api/admin/action?action=deleteExamResult" method="POST" data-admin-action="deleteExamResult" style={{ display: 'inline' }}>
                          <input type="hidden" name="id" value={e.id} />
                          <DeleteButton
                            style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                            confirmMessage="Delete this exam result?"
                          >
                            Delete
                          </DeleteButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ADD / UPDATE EXAM RESULT FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Publish New Academic Assessment Result</h4>
              <form action="/api/admin/action?action=saveExamResult" method="POST" data-admin-action="saveExamResult" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Assessment Category *</label>
                  <select name="exam_category" required>
                    <option value="national">National External Exam (KPSEA / KJSEA / Sponsorship)</option>
                    <option value="internal">In-School Internal Exam (Continuous / Mocks / STEM)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Target School *</label>
                  <select name="school_name">
                    <option value="All Campuses">All Campuses (Group Aggregate)</option>
                    {list.map(s => (
                      <option key={s.id} value={s.name}>{s.name} ({s.category})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Examination / Assessment Title *</label>
                  <input name="exam_name" placeholder="e.g. KPSEA 2026 Assessment" required />
                </div>

                <div className="form-group">
                  <label>Academic Year *</label>
                  <input name="academic_year" defaultValue="2026" required />
                </div>

                <div className="form-group">
                  <label>Mean Score / Benchmark *</label>
                  <input name="mean_grade" placeholder="e.g. EE (Exceeding Expectations) or ME1" required />
                </div>

                <div className="form-group">
                  <label>Cohort Size</label>
                  <input name="cohort_size" placeholder="e.g. 115 Registered Candidates" />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Performance Breakdown / Transition Metrics</label>
                  <input name="performance_breakdown" placeholder="e.g. 78% Exceeding Expectations (EE), 22% Meeting Expectations (ME1). 100% Transition to JSS." />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Top Subject Distinctions</label>
                  <input name="top_subjects" placeholder="e.g. Mathematics (96%), Integrated Science (94%), Pre-Technical (93%)" />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Summary Notes / Honors Context</label>
                  <textarea name="summary_notes" rows="2" placeholder="e.g. Consistently placed in the top 10 benchmark primary institutions in Kiambu County." />
                </div>

                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0 }}>
                    <input type="checkbox" name="is_published" value="1" defaultChecked />
                    <strong>Publish immediately to public website (/about#academics)</strong>
                  </label>
                </div>

                <FormSubmitButton
                  label="Save & Sync Exam Result"
                  pendingLabel="Saving & Syncing Live..."
                  successLabel="✓ Exam Result Saved & Synced Live!"
                  icon="fa-solid fa-floppy-disk"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 1C-2. PARENT & GUARDIAN TESTIMONIALS (APPROVAL QUEUE) */}
          <section id="parent-reviews" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-comments" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Parent &amp; Guardian Testimonials &amp; Approval Queue
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Review comments submitted by parents and guardians. Only approved reviews appear on the public landing page.
                </p>
              </div>
              <div>
                {parentTestimonialsList.filter(t => t.status === 'pending').length > 0 ? (
                  <span style={{ background: '#fff3cd', color: '#856404', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 800 }}>
                    ⚠️ {parentTestimonialsList.filter(t => t.status === 'pending').length} Review(s) Awaiting Approval
                  </span>
                ) : (
                  <span style={{ background: '#d4edda', color: '#155724', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 800 }}>
                    ✓ All Reviews Moderated
                  </span>
                )}
              </div>
            </div>

            {/* REVIEWS TABLE */}
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Parent / Guardian</th>
                    <th>Learner &amp; Grade</th>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Contact</th>
                    <th>Submitted</th>
                    <th>Moderation Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {parentTestimonialsList.map(t => (
                    <tr key={t.id} style={{ background: t.status === 'pending' ? '#fffdf5' : 'inherit' }}>
                      <td>
                        <span style={{
                          background: t.status === 'approved' ? '#d4edda' : t.status === 'pending' ? '#fff3cd' : '#f8d7da',
                          color: t.status === 'approved' ? '#155724' : t.status === 'pending' ? '#856404' : '#721c24',
                          padding: '3px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}>
                          {t.status}
                        </span>
                      </td>
                      <td><strong>{t.parent_name}</strong><br /><small style={{ color: '#888' }}>{t.relationship || 'Parent'}</small></td>
                      <td>
                        <strong>{t.grade_or_division}</strong>
                        {t.learner_name && <div style={{ fontSize: '12px', color: '#666' }}>Pupil: {t.learner_name}</div>}
                      </td>
                      <td>
                        <span style={{ color: 'var(--gold-accent)', fontSize: '14px' }}>
                          {'★'.repeat(t.rating || 5)}
                        </span>
                      </td>
                      <td style={{ fontSize: '13.5px', maxWidth: '320px', lineHeight: 1.5 }}>
                        &ldquo;{t.comment}&rdquo;
                      </td>
                      <td style={{ fontSize: '12px' }}>
                        {t.phone && <div>{t.phone}</div>}
                        {t.email && <small style={{ color: '#777' }}>{t.email}</small>}
                      </td>
                      <td style={{ fontSize: '12px', color: '#777' }}>{t.created_at ? t.created_at.slice(0, 10) : 'Recent'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {t.status !== 'approved' && (
                            <form action="/api/admin/action?action=approveTestimonial" method="POST" data-admin-action="approveTestimonial" style={{ display: 'inline' }}>
                              <input type="hidden" name="id" value={t.id} />
                              <InlineActionButton
                                label="✓ Approve"
                                pendingLabel="Approving..."
                                successLabel="✓ Approved!"
                                style={{ background: '#28a745', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '3px', fontSize: '12px', cursor: 'pointer', fontWeight: 700 }}
                              />
                            </form>
                          )}
                          {t.status !== 'rejected' && (
                            <form action="/api/admin/action?action=rejectTestimonial" method="POST" data-admin-action="rejectTestimonial" style={{ display: 'inline' }}>
                              <input type="hidden" name="id" value={t.id} />
                              <InlineActionButton
                                label="Reject"
                                pendingLabel="Rejecting..."
                                successLabel="✓ Rejected"
                                style={{ background: '#495057', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '3px', fontSize: '12px', cursor: 'pointer' }}
                              />
                            </form>
                          )}
                          <form action="/api/admin/action?action=deleteTestimonial" method="POST" data-admin-action="deleteTestimonial" style={{ display: 'inline' }}>
                            <input type="hidden" name="id" value={t.id} />
                            <DeleteButton
                              style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '3px', fontSize: '12px', cursor: 'pointer' }}
                              confirmMessage="Permanently delete this review?"
                            >
                              Delete
                            </DeleteButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ADD PARENT TESTIMONIAL FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px', marginTop: '20px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Publish Parent / Guardian Testimonial Directly</h4>
              <form action="/api/admin/action?action=addParentTestimonial" method="POST" data-admin-action="addParentTestimonial" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Parent / Guardian Name *</label>
                  <input name="parent_name" placeholder="e.g. Eng. David Mwangi" required />
                </div>
                <div className="form-group">
                  <label>Learner Name</label>
                  <input name="learner_name" placeholder="e.g. Grace Mwangi" />
                </div>
                <div className="form-group">
                  <label>Grade / School *</label>
                  <input name="grade_or_division" placeholder="e.g. Grade 5 Primary / Grade 8 JSS" required />
                </div>
                <div className="form-group">
                  <label>Star Rating</label>
                  <select name="rating" defaultValue="5">
                    <option value="5">★★★★★ (5 Stars)</option>
                    <option value="4">★★★★☆ (4 Stars)</option>
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Parent Review / Comment *</label>
                  <textarea name="comment" rows={3} placeholder="Share the parent or guardian's testimonial..." required />
                </div>
                <FormSubmitButton
                  label="+ Publish Approved Parent Review"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Parent Review Published & Synced Live!"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 1C-3. EXISTING LEARNERS / STUDENT BODY VOICES & PHOTOS */}
          <section id="learner-voices" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-graduation-cap" style={{ color: 'var(--primary-navy)', marginRight: '8px' }} />
                  Existing Learners / School Student Body Voices
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Upload and update perspectives and comments from our enrolled scholars alongside their photos, classes, and future ambitions.
                </p>
              </div>
            </div>

            {/* CURRENT LEARNERS GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '25px' }}>
              {learnersList.map(l => (
                <div key={l.id} style={{ border: '1px solid #dde2ec', borderRadius: '8px', padding: '18px', background: 'var(--soft-bg)' }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', backgroundImage: `url('${l.photo_url || '/images/campus/founder-students.jpg'}')`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0, border: '2px solid var(--gold-accent)' }} />
                    <div>
                      <strong style={{ fontSize: '15px', color: 'var(--primary-navy)', display: 'block' }}>{l.name}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--primary-red)', fontWeight: 700 }}>{l.grade_or_class}</span>
                      <small style={{ display: 'block', color: '#777', fontSize: '11px' }}>{l.school_name}</small>
                    </div>
                  </div>
                  <p style={{ fontSize: '13.5px', color: '#444', fontStyle: 'italic', lineHeight: 1.5, margin: '0 0 10px' }}>
                    &ldquo;{l.comment}&rdquo;
                  </p>
                  {(l.favorite_subject || l.future_aspiration) && (
                    <div style={{ fontSize: '12px', color: '#666', paddingTop: '8px', borderTop: '1px dashed #ccc' }}>
                      {l.favorite_subject && <div><strong>Favorite Subject:</strong> {l.favorite_subject}</div>}
                      {l.future_aspiration && <div><strong>Ambition:</strong> {l.future_aspiration}</div>}
                    </div>
                  )}
                  <div style={{ marginTop: '12px', textAlign: 'right' }}>
                    <form action="/api/admin/action?action=deleteLearnerTestimonial" method="POST" data-admin-action="deleteLearnerTestimonial" style={{ display: 'inline' }}>
                      <input type="hidden" name="id" value={l.id} />
                      <DeleteButton
                        style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                        confirmMessage="Delete this learner comment?"
                      >
                        Delete
                      </DeleteButton>
                    </form>
                  </div>

                  <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '10px', paddingTop: '10px' }}>
                    <details>
                      <summary style={{
                        cursor: 'pointer',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: 'var(--primary-navy)',
                        background: '#f8fafc',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        border: '1px solid #cbd5e1',
                        listStyle: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}>
                        <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)' }} />
                        Replace Photo / Edit Scholar
                      </summary>
                      <form
                        action="/api/admin/action?action=saveLearnerTestimonial"
                        method="POST"
                        data-admin-action="saveLearnerTestimonial"
                        style={{
                          marginTop: '8px',
                          padding: '10px',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          display: 'grid',
                          gap: '8px'
                        }}
                      >
                        <input type="hidden" name="id" value={l.id} />
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Scholar Name *</label>
                          <input name="name" defaultValue={l.name} required style={{ fontSize: '11.5px', padding: '5px 7px' }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Grade / Class *</label>
                          <input name="grade_or_class" defaultValue={l.grade_or_class} required style={{ fontSize: '11.5px', padding: '5px 7px' }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>School Campus</label>
                          <select name="school_name" defaultValue={l.school_name || 'All Campuses'} style={{ fontSize: '11.5px', padding: '5px 7px' }}>
                            <option value="All Campuses">All Campuses</option>
                            {list.map(s => (
                              <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                        <MediaFileInput
                          name="image_file"
                          accept="image/*"
                          type="image"
                          maxSizeMB={50}
                          label="Upload Replacement Scholar Photo (Optional)"
                          helpText="Upload a new photo up to 50MB to replace current scholar image"
                        />
                        <div className="form-group">
                          <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Or Photo URL</label>
                          <input key={l.photo_url || 'empty'} name="image_url" defaultValue={l.photo_url || ''} style={{ fontSize: '11px', padding: '4px 6px' }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Perspective / Comment *</label>
                          <textarea name="comment" defaultValue={l.comment || ''} rows={3} required style={{ fontSize: '11.5px', padding: '5px 7px' }} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                          <div className="form-group">
                            <label style={{ fontSize: '10.5px' }}>Favorite Subject</label>
                            <input name="favorite_subject" defaultValue={l.favorite_subject || ''} style={{ fontSize: '11px', padding: '4px 6px' }} />
                          </div>
                          <div className="form-group">
                            <label style={{ fontSize: '10.5px' }}>Future Ambition</label>
                            <input name="future_aspiration" defaultValue={l.future_aspiration || ''} style={{ fontSize: '11px', padding: '4px 6px' }} />
                          </div>
                        </div>
                        <FormSubmitButton
                          label="✓ Save & Replace Scholar Photo"
                          pendingLabel="Replacing & Syncing..."
                          successLabel="✓ Scholar Photo Replaced Live!"
                          variant="gold"
                          style={{ width: '100%', fontSize: '11.5px', padding: '6px' }}
                        />
                      </form>
                    </details>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD LEARNER VOICE FORM */}
            <div style={{ background: '#ffffff', border: '1px solid #e1e7f0', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Add New Student Body Comment &amp; Photo</h4>
              <form action="/api/admin/action?action=saveLearnerTestimonial" method="POST" data-admin-action="saveLearnerTestimonial" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Learner Full Name *</label>
                  <input name="name" placeholder="e.g. Brenda Cherono" required />
                </div>
                <div className="form-group">
                  <label>Grade / Class *</label>
                  <input name="grade_or_class" placeholder="e.g. Grade 5 Primary or Grade 8 JSS" required />
                </div>
                <div className="form-group">
                  <label>School *</label>
                  <select name="school_name">
                    <option value="All Campuses">All Campuses</option>
                    {list.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <MediaFileInput
                  name="image_file"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  label="Upload Scholar Photo"
                  helpText="Supports JPG, PNG, WEBP, AVIF with instant cloud upload"
                />
                <div className="form-group">
                  <label>Or Image URL Path</label>
                  <input name="image_url" placeholder="/images/campus/founder-students.jpg" />
                </div>
                <div className="form-group">
                  <label>Favorite Subject / Interest</label>
                  <input name="favorite_subject" placeholder="e.g. Robotics, Physics, Mathematics" />
                </div>
                <div className="form-group">
                  <label>Future Career Aspiration</label>
                  <input name="future_aspiration" placeholder="e.g. Aeronautical Engineer" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Learner Comment / Perspective *</label>
                  <textarea name="comment" rows="3" placeholder="Share what the learner enjoys about studying, clubs, 4K agriculture, music, or ICT at PAAV-Gitombo..." required />
                </div>
                <FormSubmitButton
                  label="Publish Student Voice"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Student Voice Published & Synced Live!"
                  icon="fa-solid fa-plus"
                  variant="primary"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 1C-4. ALUMNI SUCCESS STORIES (PHOTOS & VIDEOS) */}
          <section id="alumni" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-trophy" style={{ color: 'var(--gold-dark)', marginRight: '8px' }} />
                  Alumni Success Stories &amp; Videos
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Highlight alumni who have graduated from PAAV-Gitombo, their university/career milestones, photos, and direct video testimonials.
                </p>
              </div>
            </div>

            {/* ALUMNI CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '25px' }}>
              {alumniList.map(a => (
                <div key={a.id} style={{ border: '1px solid #dde2ec', borderRadius: '8px', overflow: 'hidden', background: '#ffffff', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
                  <div style={{ height: '180px', backgroundImage: `url('${a.image_url || '/images/campus/founder-students.jpg'}')`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                    <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'var(--primary-red)', color: '#fff', padding: '3px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 800 }}>
                      {a.grad_year}
                    </span>
                    {a.video_url && (
                      <span style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(0,0,0,0.75)', color: 'var(--gold-accent)', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}>
                        <i className="fa-solid fa-video" /> Video Attached
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '18px' }}>
                    <h4 style={{ margin: '0 0 4px', fontSize: '17px', color: 'var(--primary-navy)' }}>{a.name}</h4>
                    <div style={{ fontSize: '13px', color: 'var(--primary-red)', fontWeight: 700, marginBottom: '6px' }}>{a.current_role}</div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>{a.university_or_company}</div>
                    {a.quote && (
                      <p style={{ fontSize: '13.5px', fontStyle: 'italic', color: '#333', lineHeight: 1.5, margin: '0 0 10px', background: 'var(--soft-bg)', padding: '10px', borderRadius: '4px' }}>
                        &ldquo;{a.quote}&rdquo;
                      </p>
                    )}
                    <p style={{ fontSize: '13px', color: '#555', lineHeight: 1.6, margin: 0 }}>
                      {a.story}
                    </p>
                    <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid #eee', textAlign: 'right' }}>
                      <form action="/api/admin/action?action=deleteAlumniStory" method="POST" data-admin-action="deleteAlumniStory" style={{ display: 'inline' }}>
                        <input type="hidden" name="id" value={a.id} />
                        <DeleteButton
                          style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '3px', fontSize: '12px', cursor: 'pointer' }}
                          confirmMessage="Delete this alumni story?"
                        >
                          Delete Story
                        </DeleteButton>
                      </form>
                    </div>

                    <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '10px', paddingTop: '10px' }}>
                      <details>
                        <summary style={{
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: 'var(--primary-navy)',
                          background: '#f8fafc',
                          padding: '5px 10px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          listStyle: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)' }} />
                          Replace Picture/Video &amp; Edit
                        </summary>
                        <form
                          action="/api/admin/action?action=saveAlumniStory"
                          method="POST"
                          data-admin-action="saveAlumniStory"
                          style={{
                            marginTop: '10px',
                            padding: '12px',
                            background: 'var(--soft-bg)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            display: 'grid',
                            gap: '9px'
                          }}
                        >
                          <input type="hidden" name="id" value={a.id} />
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Alumnus Full Name *</label>
                            <input name="name" defaultValue={a.name} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Graduation Class *</label>
                              <input name="grad_year" defaultValue={a.grad_year} required style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>School Attended</label>
                              <input name="campus_division" defaultValue={a.campus_division || 'PAAV-Gitombo Senior School & Sponsorship'} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Current Profession *</label>
                              <input name="current_role" defaultValue={a.current_role} required style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>University / Company</label>
                              <input name="university_or_company" defaultValue={a.university_or_company || ''} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                          </div>
                          <MediaFileInput
                            name="image_file"
                            accept="image/*"
                            type="image"
                            maxSizeMB={50}
                            label="Upload Replacement Photo (Optional)"
                            helpText="Upload a new portrait photo up to 50MB to replace current alumni picture"
                          />
                          <div className="form-group">
                            <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Or Photo URL</label>
                            <input key={a.image_url || 'empty'} name="image_url" defaultValue={a.image_url || ''} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                          </div>
                          <MediaFileInput
                            name="video_file"
                            accept="video/*,.mp4,.webm,.ogg,.mov,.m4v"
                            type="video"
                            maxSizeMB={100}
                            label="Upload Replacement Video (Optional, up to 100MB)"
                            helpText="Upload a new video testimonial file"
                          />
                          <div className="form-group">
                            <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Or Video URL / YouTube Link</label>
                            <input key={a.video_url || 'empty'} name="video_url" defaultValue={a.video_url || ''} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                          </div>
                          <div className="form-group">
                            <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Inspirational Quote</label>
                            <input name="quote" defaultValue={a.quote || ''} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                          </div>
                          <div className="form-group">
                            <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Full Story / Profile *</label>
                            <textarea name="story" defaultValue={a.story || ''} rows={3} required style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                          </div>
                          <FormSubmitButton
                            label="✓ Save & Replace Alumni Media"
                            pendingLabel="Replacing & Syncing..."
                            successLabel="✓ Alumni Media Replaced Live!"
                            variant="gold"
                            style={{ width: '100%', fontSize: '12px', padding: '7px' }}
                          />
                        </form>
                      </details>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD ALUMNI STORY FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Publish Alumni Success Story</h4>
              <form action="/api/admin/action?action=saveAlumniStory" method="POST" data-admin-action="saveAlumniStory" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Alumnus Full Name *</label>
                  <input name="name" placeholder="e.g. Dr. Kevin Njoroge" required />
                </div>
                <div className="form-group">
                  <label>Graduation Year / Class *</label>
                  <input name="grad_year" placeholder="e.g. Class of 2017" required />
                </div>
                <div className="form-group">
                  <label>School Attended</label>
                  <input name="campus_division" defaultValue="PAAV-Gitombo Senior School & Sponsorship" />
                </div>
                <div className="form-group">
                  <label>Current Profession / Title *</label>
                  <input name="current_role" placeholder="e.g. Medical Doctor / Software Engineer" required />
                </div>
                <div className="form-group">
                  <label>University / Company</label>
                  <input name="university_or_company" placeholder="e.g. University of Nairobi / Safaricom" />
                </div>
                <MediaFileInput
                  name="image_file"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  label="Upload Alumni Photo"
                  helpText="Supports JPG, PNG, WEBP, AVIF with instant cloud upload"
                />
                <MediaFileInput
                  name="video_file"
                  accept="video/*,.mp4,.webm,.ogg,.mov,.m4v"
                  type="video"
                  maxSizeMB={100}
                  label="Or Direct Alumni Video Upload (Up to 100MB)"
                  helpText="Supports MP4, WebM, MOV, OGG with chunked cloud upload & instant streaming"
                />
                <div className="form-group">
                  <label>Or Video / YouTube URL</label>
                  <input name="video_url" placeholder="https://www.youtube.com/watch?v=..." />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Impact Quote</label>
                  <input name="quote" placeholder="e.g. PAAV-Gitombo instilled the discipline that shaped my medical career." />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Full Alumni Career &amp; Campus Story *</label>
                  <textarea name="story" rows="3" placeholder="Describe their academic journey at PAAV-Gitombo, high school achievements, and subsequent professional impact..." required />
                </div>
                <FormSubmitButton
                  label="Publish Alumni Story"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Alumni Story Published & Synced Live!"
                  icon="fa-solid fa-plus"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 1C-5. CALENDAR EVENTS & ANNOUNCEMENTS SET BY ADMIN */}
          <section id="events" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-calendar-days" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
                  Calendar Events &amp; School Announcements ({eventsList.length})
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Schedule academic events, parent visiting Sundays (VISOs), sports galas, chapel services, and term breaks displayed on the homepage and term dates calendar.
                </p>
              </div>
            </div>

            {/* EVENTS TABLE */}
            <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Event Date</th>
                    <th>Time</th>
                    <th>Event Title</th>
                    <th>Category</th>
                    <th>School / Branch</th>
                    <th>Location</th>
                    <th>Visibility</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {eventsList.map(ev => (
                    <tr key={ev.id} style={{ opacity: ev.is_active ? 1 : 0.6 }}>
                      <td>
                        <strong style={{ color: 'var(--primary-red)' }}>{ev.event_date}</strong>
                      </td>
                      <td style={{ fontSize: '12.5px', color: '#555' }}>{ev.event_time || 'All Day'}</td>
                      <td>
                        <strong>{ev.title}</strong>
                        {ev.description && <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0' }}>{ev.description}</p>}
                      </td>
                      <td>
                        <span style={{ background: 'var(--soft-bg)', color: 'var(--primary-navy)', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}>
                          {ev.category}
                        </span>
                      </td>
                      <td style={{ fontSize: '12.5px' }}>{ev.school_name || 'All Campuses'}</td>
                      <td style={{ fontSize: '12px', color: '#666' }}>{ev.location}</td>
                      <td>
                        <form action="/api/admin/action?action=toggleEvent" method="POST" data-admin-action="toggleEvent" style={{ display: 'inline' }}>
                          <input type="hidden" name="id" value={ev.id} />
                          <input type="hidden" name="is_active" value={ev.is_active} />
                          <InlineActionButton
                            label={ev.is_active ? 'Active (Live)' : 'Hidden'}
                            pendingLabel="Updating..."
                            successLabel="✓ Updated!"
                            style={{
                              background: ev.is_active ? '#d4edda' : '#f8d7da',
                              color: ev.is_active ? '#155724' : '#721c24',
                              border: 0,
                              padding: '3px 8px',
                              borderRadius: '3px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          />
                        </form>
                      </td>
                      <td>
                        <form action="/api/admin/action?action=deleteEvent" method="POST" data-admin-action="deleteEvent" style={{ display: 'inline' }}>
                          <input type="hidden" name="id" value={ev.id} />
                          <DeleteButton
                            style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                            confirmMessage="Delete this calendar event?"
                          >
                            Delete
                          </DeleteButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ADD EVENT FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Publish New Calendar Event / Announcement</h4>
              <form action="/api/admin/action?action=saveEvent" method="POST" data-admin-action="saveEvent" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Event Date *</label>
                  <input name="event_date" type="date" required />
                </div>
                <div className="form-group">
                  <label>Event Time</label>
                  <input name="event_time" placeholder="e.g. 9:00 AM - 1:00 PM" defaultValue="9:00 AM - 1:00 PM" />
                </div>
                <div className="form-group">
                  <label>Event Category *</label>
                  <select name="category">
                    <option value="Academic">Academic &amp; Assessments</option>
                    <option value="Term Dates & VISO">Term Dates &amp; Visiting Sunday (VISO)</option>
                    <option value="STEM & Innovation">STEM &amp; Innovation</option>
                    <option value="Sports & Athletics">Sports &amp; Athletics</option>
                    <option value="Spiritual Life">Spiritual Life &amp; Chapel</option>
                    <option value="Parent Meeting">Parent &amp; Community Meeting</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Target School *</label>
                  <select name="school_name">
                    <option value="All Campuses">All Campuses (Entire School Group)</option>
                    {list.map(s => (
                      <option key={s.id} value={s.name}>{s.name} ({s.category})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Event Title / Announcement Headline *</label>
                  <input name="title" placeholder="e.g. Term 1 Inter-School Robotics & Science Exhibition" required />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Campus Venue / Location</label>
                  <input name="location" defaultValue="Gitombo 'B' Campus, Kiambu" placeholder="e.g. Main Science Complex or Sports Pavilion" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Event Description / Parent Notes</label>
                  <textarea name="description" rows="2" placeholder="Details regarding reporting hours, visitor guidelines, dress code, or exhibition schedule..." />
                </div>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0 }}>
                    <input type="checkbox" name="is_featured" value="1" defaultChecked />
                    <strong>Feature prominently on Homepage Calendar section</strong>
                  </label>
                  <input type="hidden" name="is_active" value="1" />
                </div>
                <FormSubmitButton
                  label="Publish Calendar Event"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Calendar Event Published & Synced Live!"
                  icon="fa-solid fa-calendar-plus"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 1C. EDITABLE "AT A GLANCE" DISTINCTION NUMBERS (HOMEPAGE METRICS) */}
          {!scope && (
            <section id="metrics" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                    <i className="fa-solid fa-chart-line" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                    Editable &ldquo;At a Glance&rdquo; Distinction Numbers (Homepage Metrics)
                  </h2>
                  <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                    Update the 6 key distinction cards displayed in the &ldquo;PAAV-Gitombo at a Glance&rdquo; section on the landing page.
                  </p>
                </div>
              </div>

              <form action="/api/admin/action?action=saveGlanceMetrics" method="POST" data-admin-action="saveGlanceMetrics">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                  {glanceMetrics.map((m, idx) => (
                    <div key={m.id || idx} style={{ background: 'var(--soft-bg)', padding: '18px', borderRadius: '6px', borderLeft: '4px solid var(--gold-accent)' }}>
                      <input type="hidden" name={`metric_${idx + 1}_id`} value={m.id || idx + 1} />
                      <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--gold-dark)', textTransform: 'uppercase', marginBottom: '8px' }}>
                        Metric Card #{idx + 1}
                      </div>
                      <div className="form-group" style={{ marginBottom: '10px' }}>
                        <label>Stat Value (e.g. {years}, 220+, EE &amp; ME1, 1:15)</label>
                        <input name={`metric_${idx + 1}_val`} defaultValue={m.stat_value} style={{ fontWeight: 800, fontSize: '16px' }} required />
                      </div>
                      <div className="form-group" style={{ marginBottom: '10px' }}>
                        <label>Stat Label (e.g. Years of Existence)</label>
                        <input name={`metric_${idx + 1}_label`} defaultValue={m.stat_label} required />
                      </div>
                      <div className="form-group">
                        <label>Subtext / Description</label>
                        <input name={`metric_${idx + 1}_desc`} defaultValue={m.stat_desc} required />
                      </div>
                    </div>
                  ))}
                </div>
                <FormSubmitButton
                  label="Save Distinction Metrics"
                  pendingLabel="Saving & Syncing Live..."
                  successLabel="✓ Distinction Metrics Saved & Synced Live!"
                  icon="fa-solid fa-floppy-disk"
                  variant="gold"
                  style={{ marginTop: '12px' }}
                />
              </form>
            </section>
          )}

          {/* 1D. SCHOOL PICTORIAL & PHOTO GALLERY MANAGER */}
          <section id="gallery" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ maxWidth: '780px' }}>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-images" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  School Pictorial &amp; Photo Gallery Manager ({schoolLifePhotos.length})
                </h2>
                <p style={{ color: '#666', fontSize: '13.5px', margin: '6px 0 0', lineHeight: 1.55 }}>
                  Photos uploaded here publish strictly to the <strong>School Pictorial</strong> under the exact category and campus you select (<em>Science &amp; Labs</em>, <em>Sports &amp; Athletics</em>, <em>Academics &amp; Classroom</em>, <em>Student Life &amp; Ministry</em>, <em>Clubs, Music &amp; Arts</em>, <em>Events &amp; Chapel</em>, <em>Campus &amp; Facilities</em>, or <em>Community &amp; Leadership</em>). Photos uploaded in Leadership, News, Hero Banners, Alumni, or Student Voices remain dedicated to their own sections.
                </p>
              </div>
              <Link
                href="/pictorial"
                target="_blank"
                className="button button-tertiary"
                style={{ padding: '7px 14px', fontSize: '12.5px', whiteSpace: 'nowrap' }}
              >
                <i className="fa-solid fa-arrow-up-right-from-square" style={{ marginRight: '6px' }} />
                Open Live Pictorial
              </Link>
            </div>

            {/* CATEGORY BREAKDOWN PILLS */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {PICTORIAL_CATEGORIES.map(cat => {
                const count = schoolLifePhotos.filter(p => p.category === cat).length;
                return (
                  <span
                    key={cat}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: count > 0 ? '#f1f5f9' : '#f8fafc',
                      color: count > 0 ? 'var(--primary-navy)' : '#94a3b8',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <i className={PICTORIAL_CATEGORY_META[cat]?.icon || 'fa-solid fa-tag'} style={{ color: 'var(--primary-red)' }} />
                    {cat}: <strong>{count}</strong>
                  </span>
                );
              })}
            </div>

            {/* CURRENT PHOTOS GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '18px', marginBottom: '30px' }}>
              {schoolLifePhotos.map(p => {
                const catMeta = PICTORIAL_CATEGORY_META[p.category];
                return (
                  <div key={p.id} style={{ border: '1px solid #e1e6ef', borderRadius: '8px', overflow: 'hidden', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: '165px', backgroundImage: `url('${p.image}')`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', backgroundColor: '#0f1d3a' }}>
                      <span style={{ position: 'absolute', top: '8px', left: '8px', background: catMeta?.badgeBg || 'rgba(5,40,107,0.88)', color: '#fff', padding: '3px 9px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 800 }}>
                        {p.category || 'Campus & Facilities'}
                      </span>
                      {p.source_section && p.source_section !== 'gallery' && (
                        <span style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(15,23,42,0.8)', color: '#e2e8f0', padding: '2px 7px', borderRadius: '3px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
                          from {p.source_section}
                        </span>
                      )}
                    </div>
                    <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                      <div>
                        <strong style={{ fontSize: '13.5px', display: 'block', color: 'var(--primary-navy)', marginBottom: '4px' }}>
                          {p.title || p.category}
                        </strong>
                        <p style={{ fontSize: '12px', color: '#666', margin: 0, lineHeight: 1.45 }}>
                          {p.caption || (p.school_name ? `Campus: ${p.school_name}` : 'Auto-synced pictorial photo')}
                        </p>
                      </div>

                      <div style={{ borderTop: '1px solid #eef2f7', paddingTop: '9px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <form
                            action="/api/admin/action?action=updatePhotoCategory"
                            method="POST"
                            data-admin-action="updatePhotoCategory"
                            style={{ display: 'flex', gap: '6px', alignItems: 'center', flex: 1, minWidth: '160px' }}
                          >
                            <input type="hidden" name="id" value={p.id} />
                            <select
                              key={p.category || 'default-cat'}
                              name="category"
                              defaultValue={PICTORIAL_CATEGORIES.includes(p.category) ? p.category : 'Campus & Facilities'}
                              aria-label="Photo category"
                              style={{ flex: 1, padding: '5px 7px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            >
                              {PICTORIAL_CATEGORIES.map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                            <InlineActionButton
                              label="Set"
                              pendingLabel="..."
                              successLabel="✓"
                              className="button button-primary"
                              style={{ padding: '5px 10px', fontSize: '11px' }}
                            />
                          </form>

                          <form action="/api/admin/action?action=delPhoto" method="POST" data-admin-action="delPhoto">
                            <input type="hidden" name="id" value={p.id} />
                            <DeleteButton
                              confirmMessage="Are you sure you want to remove this photo from the School Pictorial?"
                              style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                            >
                              Delete
                            </DeleteButton>
                          </form>
                        </div>

                        <details>
                          <summary style={{
                            cursor: 'pointer',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: 'var(--primary-navy)',
                            background: '#f8fafc',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            border: '1px solid #cbd5e1',
                            listStyle: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            width: '100%',
                            boxSizing: 'border-box'
                          }}>
                            <i className="fa-solid fa-camera-rotate" style={{ color: 'var(--gold-accent)' }} />
                            Replace Picture / Edit Photo Details
                          </summary>
                          <form
                            action="/api/admin/action?action=updatePhoto"
                            method="POST"
                            data-admin-action="updatePhoto"
                            style={{
                              marginTop: '8px',
                              padding: '10px',
                              background: 'var(--soft-bg)',
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              display: 'grid',
                              gap: '8px'
                            }}
                          >
                            <input type="hidden" name="id" value={p.id} />
                            <MediaFileInput
                              name="image_file"
                              accept="image/*"
                              type="image"
                              maxSizeMB={50}
                              sectionHint="gallery"
                              label="Upload Replacement Picture (Optional)"
                              helpText="Select a new image file to replace this photo across the pictorial"
                            />
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Or Image URL</label>
                              <input key={p.image || 'empty'} name="image_url" defaultValue={p.image} style={{ fontSize: '11px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Title</label>
                              <input name="title" defaultValue={p.title || ''} placeholder="Photo title" style={{ fontSize: '11px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Caption</label>
                              <input name="caption" defaultValue={p.caption || ''} placeholder="Photo caption" style={{ fontSize: '11px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px', fontWeight: 700 }}>Category</label>
                              <select
                                key={p.category || 'default-edit-cat'}
                                name="category"
                                defaultValue={PICTORIAL_CATEGORIES.includes(p.category) ? p.category : 'Campus & Facilities'}
                                style={{ fontSize: '11px', padding: '4px 6px' }}
                              >
                                {PICTORIAL_CATEGORIES.map(c => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </div>
                            {scope ? (
                              <input type="hidden" name="school_id" value={scope} />
                            ) : (
                              <div className="form-group">
                                <label style={{ fontSize: '10.5px' }}>School Branch</label>
                                <select name="school_id" defaultValue={p.school_id || 0} style={{ fontSize: '11px', padding: '4px 6px' }}>
                                  <option value="0">All Campuses</option>
                                  {list.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                            <FormSubmitButton
                              label="✓ Save & Replace Picture"
                              pendingLabel="Replacing & Syncing..."
                              successLabel="✓ Picture Replaced Live!"
                              variant="gold"
                              style={{ width: '100%', fontSize: '11.5px', padding: '6px' }}
                            />
                          </form>
                        </details>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ADD NEW PHOTO FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Upload / Add New Picture to School Pictorial</h4>
              <form action="/api/admin/action?action=addSchoolLifePhoto" method="POST" data-admin-action="addSchoolLifePhoto" data-reset-on-save="true" data-pictorial-section="gallery" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Pictorial Category *</label>
                  <select name="category" defaultValue="Campus & Facilities" required>
                    {PICTORIAL_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Photo Title (Optional)</label>
                  <input name="title" placeholder="e.g. Chemistry Lab Titration Practical (auto-filled if blank)" />
                </div>
                <div className="form-group">
                  <label>Caption / Short Description</label>
                  <input name="caption" placeholder="e.g. Scholars conducting physics and chemistry investigations" />
                </div>
                {scope ? (
                  <input type="hidden" name="school_id" value={scope} />
                ) : (
                  <div className="form-group">
                    <label>Target School Branch</label>
                    <select name="school_id">
                      <option value="0">All Campuses</option>
                      {list.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <MediaFileInput
                  name="image_file"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  sectionHint="gallery"
                  label="Upload Image File"
                  helpText="Supports JPG, PNG, WEBP, GIF, AVIF up to 50MB — saved strictly to your selected Pictorial category"
                />
                <div className="form-group">
                  <label>Or Paste Image URL</label>
                  <input name="image_url" placeholder="e.g. /images/campus/club-computer.png" />
                </div>
                <FormSubmitButton
                  label="+ Publish Picture to School Pictorial"
                  pendingLabel="Publishing & Categorizing..."
                  successLabel="✓ Picture Published to School Pictorial!"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '5px' }}
                />
              </form>
            </div>

            {/* PICTORIAL COMMUNITY COMMENTS MODERATION */}
            <div style={{ marginTop: '24px', background: '#f8fafc', border: '1px solid #dde2ec', borderRadius: '8px', padding: '18px' }}>
              <h4 style={{ margin: '0 0 10px', color: 'var(--primary-navy)' }}>
                <i className="fa-regular fa-comments" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
                Recent Pictorial Photo Comments ({photoCommentsList.length})
              </h4>
              {photoCommentsList.length === 0 ? (
                <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                  No visitor comments have been posted on pictorial photos yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {photoCommentsList.map(c => (
                    <div key={c.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--primary-navy)' }}>
                          {c.author_name} <span style={{ fontWeight: 600, color: '#64748b', fontSize: '11.5px' }}>({c.author_role || 'Visitor'})</span>
                          {c.photo_title && <span style={{ marginLeft: '8px', fontSize: '11.5px', color: 'var(--primary-red)' }}>on &ldquo;{c.photo_title}&rdquo;</span>}
                        </div>
                        <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>{c.comment}</p>
                      </div>
                      <form action="/api/admin/action?action=delPhotoComment" method="POST" data-admin-action="delPhotoComment">
                        <input type="hidden" name="id" value={c.id} />
                        <DeleteButton
                          confirmMessage="Remove this comment from the pictorial photo?"
                          style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '4px', fontSize: '11.5px', cursor: 'pointer' }}
                        >
                          Delete
                        </DeleteButton>
                      </form>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SCHOOL FEES LINK & STRUCTURE MANAGEMENT */}
          <section id="fees" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-file-invoice-dollar" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  School Fees Link &amp; Structure Management
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Manage the official school fees link or PDF schedule. Parents can view or download this directly from the admissions page, headers, and school profiles.
                </p>
              </div>
            </div>

            {/* QUICK OVERVIEW TABLE */}
            <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                <thead>
                  <tr style={{ background: 'var(--soft-bg)', textAlign: 'left', borderBottom: '2px solid #dde2ec' }}>
                    <th style={{ padding: '10px 12px' }}>Institution / Campus</th>
                    <th style={{ padding: '10px 12px' }}>Current Fees Link / Document</th>
                    <th style={{ padding: '10px 12px' }}>Status</th>
                    <th style={{ padding: '10px 12px' }}>Preview</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--primary-navy)' }}>
                      🏛️ Institution-Wide Default (All Schools)
                    </td>
                    <td style={{ padding: '10px 12px', wordBreak: 'break-all' }}>
                      <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>
                        {settings.fees_url || '/contact#fees'}
                      </code>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ background: '#ecfdf5', color: '#065f46', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 700 }}>
                        Active Default
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <a
                        href={settings.fees_url || '/contact#fees'}
                        target={settings.fees_url?.startsWith('http') ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        style={{ color: 'var(--medium-blue)', fontWeight: 700, textDecoration: 'none' }}
                      >
                        Open &rarr;
                      </a>
                    </td>
                  </tr>
                  {list.map(s => {
                    const activeFeeUrl = s.fees_url || settings.fees_url || '/contact#fees';
                    const hasCustom = !!s.fees_url;
                    return (
                      <tr key={s.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>
                          {s.name} <small style={{ color: '#666' }}>({s.category || 'School'})</small>
                        </td>
                        <td style={{ padding: '10px 12px', wordBreak: 'break-all' }}>
                          <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>
                            {activeFeeUrl}
                          </code>
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          {hasCustom ? (
                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 700 }}>
                              Custom Link
                            </span>
                          ) : (
                            <span style={{ background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>
                              Inherits Group Default
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <a
                            href={activeFeeUrl}
                            target={activeFeeUrl.startsWith('http') ? '_blank' : undefined}
                            rel="noopener noreferrer"
                            style={{ color: 'var(--medium-blue)', fontWeight: 700, textDecoration: 'none' }}
                          >
                            Open &rarr;
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* FORM TO ADD OR UPDATE FEES LINK */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '16px', margin: '0 0 12px 0', color: 'var(--primary-navy)' }}>
                <i className="fa-solid fa-pen-clip" style={{ marginRight: '6px', color: 'var(--gold-accent)' }} />
                Add / Update School Fees Link
              </h3>
              <form action="/api/admin/action?action=setSchoolFeesLink" method="POST" data-admin-action="setSchoolFeesLink" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label>Apply Fees Link To:</label>
                  <select name="school_id" defaultValue={scope || (es ? es.id : 0)} style={{ padding: '10px', fontSize: '14px', width: '100%', borderRadius: '4px', border: '1px solid #ccc', fontWeight: 600 }}>
                    <option value="0">Institution-Wide (All PAAV-Gitombo Community School)</option>
                    {list.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category || 'School'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>School Fees Link / URL</label>
                  <input
                    key={es ? (es.fees_url || 'empty-fees') : (settings.fees_url || 'default-fees')}
                    name="fees_url"
                    defaultValue={es ? (es.fees_url || '') : (settings.fees_url || '/contact#fees')}
                    placeholder="https://... (e.g. PDF link, Google Drive, payment portal, or /contact#fees)"
                    style={{ padding: '10px', fontSize: '14px', width: '100%' }}
                  />
                  <small style={{ color: '#666', marginTop: '4px', display: 'block', fontSize: '11.5px' }}>
                    Paste a link to your PDF fee schedule, Google Drive document, or payment page.
                  </small>
                </div>

                <MediaFileInput
                  name="fees_file"
                  accept="application/pdf,image/*"
                  type="pdf"
                  maxSizeMB={50}
                  label="Or Upload Fee Schedule PDF Document"
                  helpText="Upload an official fee schedule file up to 50MB (auto-syncs the link)"
                />

                <FormSubmitButton
                  label="Save &amp; Publish School Fees Link Live"
                  pendingLabel="Saving School Fees Link..."
                  successLabel="✓ School Fees Link Saved Live!"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '5px' }}
                />
              </form>
            </div>
          </section>

          {/* 2. EDIT DETAILS (GROUP OR SPECIFIC SCHOOL) */}
          <section id="editor" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  {es ? `Editing Campus: ${es.name}` : 'School Profile, Contacts, Emails & Mission'}
                </h2>
                <p style={{ color: '#64748b', fontSize: '13.5px', margin: '4px 0 0' }}>
                  {es
                    ? `Update ${es.name} (${es.category || 'School'}) contact details, enrolment stats, cover photo, and page copy.`
                    : 'Organized by category for quick updates across headers, footers, the Contact page, and About pages.'}
                </p>
              </div>
              {!scope && es && (
                <Link href="?#editor" className="admin-view-pill">
                  &larr; Back to Main School Profile
                </Link>
              )}
            </div>

            {(() => {
              const FIELD_META = {
                name: { label: 'Official Name', placeholder: 'PAAV-GITOMBO COMMUNITY SCHOOL' },
                category: { label: 'School Category Badge', placeholder: 'e.g. ECDE LEVEL, PRIMARY SCHOOL LEVEL' },
                tagline: { label: 'Short Tagline', placeholder: 'Brief one-line description' },
                level: { label: 'Grades / Age Stage', placeholder: 'e.g. Grades 1 – 6' },
                color: { label: 'Theme Accent Color', type: 'color' },
                motto: { label: 'School Motto', placeholder: 'More Than Academics' },
                slogan: { label: 'Institutional Slogan', placeholder: 'Adopt, Empower, and Transform' },
                founded: { label: 'Founding & Heritage Note', placeholder: '2014 (12 Years of Impact)' },
                phone: { label: 'Primary Phone / Hotline', placeholder: '+254 758 922 915' },
                admin_sms_phone: { label: 'Admin SMS Alert Number(s)', placeholder: '+254 758 922 915', help: 'Separate multiple numbers with commas' },
                email: { label: 'Primary Official Email', placeholder: 'info@paav-gitomboschool.co.ke' },
                careers_email: { label: 'Careers / Recruitment Email', placeholder: 'info@paav-gitomboschool.co.ke' },
                location: { label: 'Physical Campus Address', placeholder: "Gitombo 'B', Komothai, Kiambu County, Kenya" },
                hours: { label: 'Office Hours', placeholder: 'Mon – Fri: 8:00 AM – 6:00 PM' },
                maps_url: { label: 'Google Maps Directions URL', placeholder: 'https://maps.app.goo.gl/...' },
                maps_embed_url: { label: 'Google Maps Embed Iframe URL', placeholder: 'https://maps.google.com/maps?...' },
                admin_name: { label: 'Assigned Level Coordinator / Head', placeholder: 'e.g. Primary School Headteacher' },
                learners: { label: 'Total Enrolled Learners', placeholder: 'e.g. 220+' },
                day_scholars: { label: 'Day Learners Count', placeholder: 'e.g. 120 Day Learners' },
                boarders: { label: 'Attendance & Meals Support Note', placeholder: 'Day School (Meals & Textbooks Provided)' },
                teachers: { label: 'Teachers & Staff Summary', placeholder: '20+ Dedicated Educators & Staff' },
                ratio: { label: 'Teacher-to-Learner Ratio', placeholder: '1:15' },
                kpsea_perf: { label: 'Grade 6 KPSEA Highlight', placeholder: 'Grade 6 KPSEA Competency Mastery' },
                kjsea_perf: { label: 'Grade 9 KJSEA Highlight', placeholder: 'Grade 9 KJSEA Pathway Placement' },
                fees_url: { label: 'School Fees / Donate Page Link', placeholder: '/donate or PDF URL' },
                welcome: { label: 'Welcome Statement', rows: 3 },
                about: { label: 'Full Institutional Story / About Copy', rows: 4 },
                mission: { label: 'Mission Statement', rows: 3 },
                vision: { label: 'Vision Statement', rows: 3 },
                values: { label: 'Core Christian Values', rows: 2 },
                whatsapp_phone: { label: 'WhatsApp Number (digits only)', placeholder: '254758922915' },
                whatsapp_url: { label: 'WhatsApp Direct Chat URL', placeholder: 'https://wa.me/254758922915?text=...' },
                partner_name: { label: 'Global Partner Name', placeholder: 'Hope Gitombo' },
                partner_url: { label: 'Global Partner Website URL', placeholder: 'https://www.hopegitombo.org/' },
                donate_international_url: { label: 'International US 501(c)(3) Donate URL', placeholder: 'https://www.coloradogives.org/donate/Paav-gitombo' },
                paav_10_pdf_url: { label: 'PAAV@10 Impact Report PDF Path', placeholder: '/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf' },
                social_facebook: { label: 'Facebook Page URL' },
                social_instagram: { label: 'Instagram Profile URL' },
                social_youtube: { label: 'YouTube Video / Channel URL' },
                social_twitter: { label: 'X (Twitter) URL' },
                social_linkedin: { label: 'LinkedIn URL' },
                social_tiktok: { label: 'TikTok URL' }
              };

              const groups = es
                ? [
                    {
                      title: '1. Branch Identity & Cover Photo',
                      icon: 'fa-solid fa-school',
                      accent: 'var(--primary-red)',
                      bg: '#f8fafc',
                      border: '#e2e8f0',
                      fields: ['name', 'category', 'tagline', 'level', 'color'],
                      includeMedia: true
                    },
                    {
                      title: '2. Contact Details, Location & Enrolment',
                      icon: 'fa-solid fa-location-dot',
                      accent: 'var(--primary-navy)',
                      bg: '#f8fafc',
                      border: '#e2e8f0',
                      fields: ['phone', 'email', 'location', 'maps_url', 'admin_name', 'learners', 'day_scholars', 'boarders', 'ratio', 'founded', 'fees_url']
                    },
                    {
                      title: '3. Campus Welcome, About, Mission & Vision',
                      icon: 'fa-solid fa-book-open',
                      accent: 'var(--gold-accent)',
                      bg: '#fffbeb',
                      border: '#fde68a',
                      fields: ['welcome', 'about', 'mission', 'vision']
                    }
                  ]
                : [
                    {
                      title: '1. School Identity & Heritage',
                      icon: 'fa-solid fa-landmark',
                      accent: 'var(--primary-red)',
                      bg: '#f8fafc',
                      border: '#e2e8f0',
                      fields: ['name', 'motto', 'slogan', 'founded']
                    },
                    {
                      title: '2. Official Contacts, Emails, Hours & Map',
                      icon: 'fa-solid fa-address-book',
                      accent: 'var(--primary-navy)',
                      bg: '#f8fafc',
                      border: '#e2e8f0',
                      fields: ['phone', 'admin_sms_phone', 'email', 'careers_email', 'location', 'hours', 'maps_url', 'maps_embed_url']
                    },
                    {
                      title: '3. Story, Mission, Vision & Values',
                      icon: 'fa-solid fa-scroll',
                      accent: 'var(--gold-accent)',
                      bg: '#fffbeb',
                      border: '#fde68a',
                      fields: ['welcome', 'about', 'mission', 'vision', 'values']
                    },
                    {
                      title: '4. Enrolment, Academic Highlights & Fees Link',
                      icon: 'fa-solid fa-user-graduate',
                      accent: '#15803d',
                      bg: '#f8fafc',
                      border: '#e2e8f0',
                      fields: ['learners', 'boarders', 'teachers', 'ratio', 'kpsea_perf', 'kjsea_perf', 'fees_url']
                    },
                    {
                      title: '5. WhatsApp, Global Partner & Social Media Links',
                      icon: 'fa-solid fa-share-nodes',
                      accent: '#0369a1',
                      bg: '#f8fafc',
                      border: '#e2e8f0',
                      fields: [
                        'whatsapp_phone', 'whatsapp_url', 'partner_name', 'partner_url',
                        'donate_international_url', 'paav_10_pdf_url',
                        'social_facebook', 'social_instagram', 'social_youtube',
                        'social_twitter', 'social_linkedin', 'social_tiktok'
                      ]
                    }
                  ];

              const assignedKeys = new Set(groups.flatMap(g => g.fields));
              const extraKeys = keys.filter(k => !assignedKeys.has(k));
              if (extraKeys.length > 0) {
                groups.push({
                  title: 'Additional Settings',
                  icon: 'fa-solid fa-sliders',
                  accent: 'var(--primary-navy)',
                  bg: '#f8fafc',
                  border: '#e2e8f0',
                  fields: extraKeys
                });
              }

              const renderField = (k) => {
                const meta = FIELD_META[k] || {};
                const label = meta.label || k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                const isLong = LONG.includes(k) || k === 'values' || Boolean(meta.rows);
                return (
                  <div key={k} className="form-group" style={{ marginBottom: 0, gridColumn: isLong ? '1 / -1' : 'auto' }}>
                    <label>{label}</label>
                    {meta.type === 'color' || k === 'color' ? (
                      <input name={k} type="color" defaultValue={vals[k] || '#8B1E2D'} style={{ height: '42px', width: '100%' }} />
                    ) : isLong ? (
                      <textarea name={k} defaultValue={vals[k]} rows={meta.rows || 4} />
                    ) : (
                      <input name={k} defaultValue={vals[k]} placeholder={meta.placeholder} />
                    )}
                    {meta.help && (
                      <small style={{ color: '#64748b', fontSize: '11.5px', display: 'block', marginTop: '4px' }}>
                        {meta.help}
                      </small>
                    )}
                  </div>
                );
              };

              return (
                <form action="/api/admin/action?action=saveSchool" method="POST" data-admin-action="saveSchool" key={es?.id || 0} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <input type="hidden" name="school_id" value={es ? es.id : 0} />

                  {groups.map(grp => (
                    <div
                      key={grp.title}
                      className="admin-entry-card"
                      style={{
                        background: grp.bg,
                        border: `1px solid ${grp.border}`,
                        borderLeft: `4px solid ${grp.accent}`,
                        borderRadius: '8px',
                        padding: '18px'
                      }}
                    >
                      <h3 style={{ margin: '0 0 14px', fontSize: '15.5px', color: 'var(--primary-navy)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className={grp.icon} style={{ color: grp.accent }} />
                        {grp.title}
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                        {grp.includeMedia && es && (
                          <>
                            <MediaFileInput
                              name="image_file"
                              accept="image/*"
                              type="image"
                              maxSizeMB={50}
                              label="Upload New School Cover Photo"
                              helpText="Upload a photo up to 50MB to update this school's cover image"
                            />
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label>Or School Cover Photo URL</label>
                              <input key={es.image || 'empty'} name="image_url" defaultValue={es.image || ''} placeholder="e.g. /images/campus/founder-students.jpg" />
                            </div>
                          </>
                        )}
                        {grp.fields.filter(k => keys.includes(k)).map(renderField)}
                      </div>
                    </div>
                  ))}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '6px' }}>
                    <FormSubmitButton
                      label={`Save Changes to ${es ? es.name : 'PAAV-GITOMBO COMMUNITY SCHOOL'}`}
                      pendingLabel="Saving & Syncing Live..."
                      successLabel={`✓ ${es ? es.name : 'School'} Details Saved & Synced Live!`}
                      variant="gold"
                    />
                  </div>
                </form>
              );
            })()}
          </section>

          {/* 3. LEADERSHIP & EXECUTIVE MESSAGES (DIRECTOR, HOI, COORDINATOR) */}
          <section id="leadership" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-microphone-lines" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Executive &amp; Leadership Messages ({leadMessages.length})
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Add personalized welcome speeches, inspirational quotes, and letters from the Director, HOI, Academic Coordinators, or Principals with photos.
                </p>
              </div>
            </div>

            {/* LIST OF CURRENT LEADERSHIP MESSAGES */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '25px' }}>
              {leadMessages.map(m => (
                <div key={m.id} style={{ border: '1px solid #dde2ec', borderRadius: '6px', padding: '18px', background: 'var(--soft-bg)', borderLeft: '4px solid var(--primary-navy)' }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <img
                      src={m.image || '/images/campus/page-header-students.png'}
                      alt={m.name}
                      style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-accent)' }}
                    />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', background: 'var(--primary-navy)', color: '#fff', padding: '2px 8px', borderRadius: '3px', fontWeight: 700 }}>
                        {m.role || 'Leader'}
                      </span>
                      <h4 style={{ margin: '6px 0 2px', fontSize: '16px' }}>{m.name}</h4>
                      <small style={{ color: '#666', display: 'block', marginBottom: '8px' }}>{m.title} &bull; {m.sname || 'All Schools'}</small>
                    </div>
                  </div>
                  {m.quote && (
                    <blockquote style={{ margin: '12px 0 8px', fontStyle: 'italic', fontSize: '13px', color: '#555', borderLeft: '2px solid var(--gold-accent)', paddingLeft: '8px' }}>
                      &ldquo;{m.quote}&rdquo;
                    </blockquote>
                  )}
                  <p style={{ fontSize: '12.5px', color: '#666', lineHeight: 1.5, margin: '8px 0' }}>
                    {m.message ? m.message.slice(0, 160) + '...' : ''}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <form action="/api/admin/action?action=delLeadershipMessage" method="POST" data-admin-action="delLeadershipMessage">
                      <input type="hidden" name="id" value={m.id} />
                      <DeleteButton
                        confirmMessage={`Are you sure you want to permanently delete the statement and profile for ${m.name} (${m.role})? This will immediately remove it from the live website.`}
                        style={{ background: '#d9534f', color: '#fff', border: 0, padding: '4px 10px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                      >
                        Remove Message
                      </DeleteButton>
                    </form>
                  </div>

                  <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '10px', paddingTop: '10px' }}>
                    <details>
                      <summary style={{
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: 'var(--primary-navy)',
                        background: '#f8fafc',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        border: '1px solid #cbd5e1',
                        listStyle: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)' }} />
                        Replace Leader Photo / Edit Message
                      </summary>
                      <form
                        action="/api/admin/action?action=updateLeadershipMessage"
                        method="POST"
                        data-admin-action="updateLeadershipMessage"
                        style={{
                          marginTop: '10px',
                          padding: '12px',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          display: 'grid',
                          gap: '9px'
                        }}
                      >
                        <input type="hidden" name="id" value={m.id} />
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Executive Role / Position *</label>
                          <select name="role" defaultValue={m.role || 'Director'} style={{ fontSize: '12px', padding: '5px 7px' }}>
                            <option value="Director">Director / Board of Directors</option>
                            <option value="Head of Institution (HOI)">Head of Institution (HOI)</option>
                            <option value="Campus Principal">Campus Principal / Headteacher</option>
                            <option value="Dean of Studies">Dean of Studies / Academic Registrar</option>
                            <option value="Sports Master">Sports Master / Athletics &amp; Games Director</option>
                            <option value="Coordinator">Academic Coordinator / CBE Lead</option>
                            <option value="Dean of Students">Dean of Students / Pastoral Care</option>
                            <option value="Head of Curriculum">Head of Curriculum &amp; Assessment</option>
                            <option value="Sponsorship & Pillars Lead">Sponsorship &amp; Pillars Community Lead</option>
                            <option value="Senior Teacher">Senior Teacher / Departmental Lead</option>
                            <option value="Chaplain">Chaplain / Spiritual Life</option>
                            <option value="Guidance &amp; Counseling">Guidance &amp; Counseling Coordinator</option>
                            <option value="Board of Management (BOM)">Board of Management (BOM)</option>
                            {m.role && ![
                              'Director', 'Head of Institution (HOI)', 'Campus Principal', 'Dean of Studies',
                              'Sports Master', 'Coordinator', 'Dean of Students', 'Head of Curriculum',
                              'Student Welfare', 'Sponsorship & Pillars Lead', 'Senior Teacher', 'Chaplain', 'Guidance & Counseling', 'Board of Management (BOM)'
                            ].includes(m.role) && (
                              <option value={m.role}>{m.role}</option>
                            )}
                            <option value="Custom">Other / Custom Position (Type Below)...</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Custom Position Title (Optional)</label>
                          <input
                            name="custom_role"
                            defaultValue={![
                              'Director', 'Head of Institution (HOI)', 'Campus Principal', 'Dean of Studies',
                              'Sports Master', 'Coordinator', 'Dean of Students', 'Head of Curriculum',
                              'Student Welfare', 'Sponsorship & Pillars Lead', 'Senior Teacher', 'Chaplain', 'Guidance & Counseling', 'Board of Management (BOM)'
                            ].includes(m.role) ? (m.role || '') : ''}
                            placeholder="e.g. Dean of Studies, Sports Master, Science Lead..."
                            style={{ fontSize: '12px', padding: '5px 7px' }}
                          />
                          <small style={{ color: '#64748b', fontSize: '10.5px' }}>
                            Leave blank to use selection above, or enter custom title.
                          </small>
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Leader Full Name *</label>
                          <input name="name" defaultValue={m.name} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Official Title *</label>
                          <input name="title" defaultValue={m.title} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Display Priority / Sort (1 = Top)</label>
                          <input
                            name="sort"
                            type="number"
                            defaultValue={m.sort ?? 0}
                            style={{ fontSize: '12px', padding: '5px 7px' }}
                          />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Key Inspirational Quote</label>
                          <input name="quote" defaultValue={m.quote || ''} style={{ fontSize: '12px', padding: '5px 7px' }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Full Message Body *</label>
                          <textarea name="message" defaultValue={m.message || ''} rows={4} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                        </div>
                        <MediaFileInput
                          name="image_file"
                          accept="image/*"
                          type="image"
                          maxSizeMB={50}
                          label="Upload Replacement Portrait Photo (Optional)"
                          helpText="Select a new portrait photo up to 50MB to replace current leader photo"
                        />
                        <div className="form-group">
                          <label style={{ fontSize: '11px', fontWeight: 700 }}>Or Photo URL</label>
                          <input key={m.image || 'empty'} name="image_url" defaultValue={m.image || ''} style={{ fontSize: '12px', padding: '5px 7px' }} />
                        </div>
                        {scope ? (
                          <input type="hidden" name="school_id" value={scope} />
                        ) : (
                          <div className="form-group">
                            <label style={{ fontSize: '11px' }}>Campus Assignment</label>
                            <select name="school_id" defaultValue={m.school_id || 0} style={{ fontSize: '11.5px', padding: '4px 6px' }}>
                              <option value="0">All Campuses</option>
                              {list.map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        <FormSubmitButton
                          label="✓ Save & Replace Leader Photo"
                          pendingLabel="Replacing & Syncing..."
                          successLabel="✓ Leader Photo Replaced Live!"
                          variant="secondary"
                          style={{ width: '100%', fontSize: '12px', padding: '7px' }}
                        />
                      </form>
                    </details>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD LEADERSHIP MESSAGE FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Publish New Leadership Message</h4>
              <form action="/api/admin/action?action=addLeadershipMessage" method="POST" data-admin-action="addLeadershipMessage" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                <Pick />
                <div className="form-group">
                  <label>Executive Role / Position *</label>
                  <select name="role" defaultValue="Director" required>
                    <option value="Director">Director / Board of Directors</option>
                    <option value="Head of Institution (HOI)">Head of Institution (HOI)</option>
                    <option value="Campus Principal">Campus Principal / Headteacher</option>
                    <option value="Dean of Studies">Dean of Studies / Academic Registrar</option>
                    <option value="Sports Master">Sports Master / Athletics &amp; Games Director</option>
                    <option value="Coordinator">Academic Coordinator / CBE Lead</option>
                    <option value="Dean of Students">Dean of Students / Pastoral Care</option>
                    <option value="Head of Curriculum">Head of Curriculum &amp; Assessment</option>
                    <option value="Sponsorship & Pillars Lead">Sponsorship &amp; Pillars Community Lead</option>
                    <option value="Senior Teacher">Senior Teacher / Departmental Lead</option>
                    <option value="Chaplain">Chaplain / Spiritual Life</option>
                    <option value="Guidance &amp; Counseling">Guidance &amp; Counseling Coordinator</option>
                    <option value="Board of Management (BOM)">Board of Management (BOM)</option>
                    <option value="Custom">Other / Custom Position (Type Below)...</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Custom Position Title (Optional)</label>
                  <input name="custom_role" placeholder="e.g. Dean of Studies, Sports Master, Pre-Technical Lead..." />
                  <small style={{ color: '#64748b', fontSize: '11px' }}>
                    Leave blank to use dropdown, or type any unique position title.
                  </small>
                </div>
                <div className="form-group">
                  <label>Leader Full Name *</label>
                  <input name="name" placeholder="e.g. Mr. Peter N. Kamau / Coach D. O. Otieno" required />
                </div>
                <div className="form-group">
                  <label>Official Title *</label>
                  <input name="title" placeholder="e.g. Dean of Studies — Senior School / Director of Athletics" required />
                </div>
                <div className="form-group">
                  <label>Display Priority / Sort (1 = Top)</label>
                  <input name="sort" type="number" defaultValue="0" placeholder="1" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Key Inspirational Quote</label>
                  <input name="quote" placeholder="e.g. More than academics — transforming hearts, minds, bodies, and souls." />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Full Message Body *</label>
                  <textarea name="message" rows={4} placeholder="Write the leadership message, welcome statement, sports address, or academic guidance..." required />
                </div>
                <MediaFileInput
                  name="image_file"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  label="Leader Photo Upload"
                  helpText="Supports JPG, PNG, WEBP, AVIF up to 50MB with instant cloud upload"
                />
                <div className="form-group">
                  <label>Or Preset / Photo URL</label>
                  <input name="image_url" placeholder="/images/campus/page-header-students.png" defaultValue="/images/campus/page-header-students.png" />
                </div>
                <FormSubmitButton
                  label="+ Publish Leadership Message"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Leadership Message Published & Synced Live!"
                  variant="secondary"
                  style={{ gridColumn: '1 / -1', marginTop: '8px' }}
                />
              </form>
            </div>
          </section>

          {/* 4. QUICK LINKS MANAGER */}
          <section id="quicklinks" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-bolt" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Quick Links &amp; Portal Gateways ({quickLinksList.length})
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Manage fast gateway links (Term Dates, VISOs, Grounds, Policies, Sports, Tenders, Portals) displayed across the website and mobile drawer.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Destination URL</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quickLinksList.map(l => (
                    <tr key={l.id}>
                      <td><strong>{l.title}</strong></td>
                      <td><code>{l.url}</code></td>
                      <td>
                        <span style={{ background: 'var(--soft-bg)', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}>
                          {l.category || 'General'}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px', color: '#666' }}>{l.description}</td>
                      <td>
                        <span style={{
                          background: l.is_active ? '#d4edda' : '#f8d7da',
                          color: l.is_active ? '#155724' : '#721c24',
                          padding: '2px 6px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700
                        }}>
                          {l.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td>
                        <form action="/api/admin/action?action=delQuickLink" method="POST" data-admin-action="delQuickLink" style={{ display: 'inline' }}>
                          <input type="hidden" name="id" value={l.id} />
                          <DeleteButton
                            confirmMessage="Delete this quick link?"
                            style={{ background: '#d9534f', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                          >
                            Delete
                          </DeleteButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ADD QUICK LINK FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Add New Quick Link</h4>
              <form action="/api/admin/action?action=addQuickLink" method="POST" data-admin-action="addQuickLink" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                <div className="form-group">
                  <label>Link Title *</label>
                  <input name="title" placeholder="e.g. Term Dates & VISOs / Tenders and Bids" required />
                </div>
                <div className="form-group">
                  <label>Destination URL *</label>
                  <input name="url" placeholder="e.g. /quick-links/term-dates or /about#grounds" required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input name="category" placeholder="e.g. Calendar, Governance, Sports, Procurement" defaultValue="General" />
                </div>
                <div className="form-group">
                  <label>Short Description</label>
                  <input name="description" placeholder="Brief summary of what this link opens" />
                </div>
                <FormSubmitButton
                  label="+ Add Quick Link"
                  pendingLabel="Adding & Syncing Live..."
                  successLabel="✓ Quick Link Added & Synced Live!"
                  variant="secondary"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 5. VIDEOS & MEDIA SHOWCASE */}
          <section id="videos" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-video" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Videos Showcase &amp; YouTube Embeds ({vids.length})
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Add video links for campus tours, science exhibitions, sports galas, and choir performances. Displayed on the homepage video carousel.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '25px' }}>
              {vids.map(v => (
                <div key={v.id} style={{ border: '1px solid #dde2ec', borderRadius: '6px', overflow: 'hidden', background: '#fff' }}>
                  <div style={{ position: 'relative', height: '160px', background: '#000' }}>
                    {v.youtube_url && (v.youtube_url.startsWith('/img/') || /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(v.youtube_url)) ? (
                      <video
                        src={v.youtube_url}
                        poster={v.thumbnail || '/images/campus/club-computer.png'}
                        controls
                        playsInline
                        preload="metadata"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <img src={v.thumbnail || '/images/campus/club-computer.png'} alt={v.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
                    )}
                    <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'var(--gold-accent)', color: '#000', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 800, pointerEvents: 'none' }}>
                      {v.category || 'Video'}
                    </span>
                  </div>
                  <div style={{ padding: '15px' }}>
                    <h4 style={{ margin: '0 0 6px', fontSize: '15px' }}>{v.title}</h4>
                    <p style={{ fontSize: '12px', color: '#666', margin: '0 0 8px' }}><code>{v.youtube_url}</code></p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <small style={{ color: '#888' }}>{v.sname || 'All Campuses'}</small>
                      <form action="/api/admin/action?action=delVideo" method="POST" data-admin-action="delVideo">
                        <input type="hidden" name="id" value={v.id} />
                        <DeleteButton
                          confirmMessage="Delete this video?"
                          style={{ background: '#d9534f', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                        >
                          Delete
                        </DeleteButton>
                      </form>
                    </div>

                    <div style={{ borderTop: '1px solid #edf2f7', marginTop: '10px', paddingTop: '10px' }}>
                      <details>
                        <summary style={{
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: 'var(--primary-navy)',
                          background: '#f8fafc',
                          padding: '5px 10px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          listStyle: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)' }} />
                          Replace Video &amp; Thumbnail
                        </summary>
                        <form
                          action="/api/admin/action?action=updateVideo"
                          method="POST"
                          data-admin-action="updateVideo"
                          style={{
                            marginTop: '10px',
                            padding: '12px',
                            background: 'var(--soft-bg)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            display: 'grid',
                            gap: '9px'
                          }}
                        >
                          <input type="hidden" name="id" value={v.id} />
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Video Title</label>
                            <input name="title" defaultValue={v.title} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <MediaFileInput
                            name="video_file"
                            accept="video/*,.mp4,.webm,.ogg,.mov,.m4v"
                            type="video"
                            maxSizeMB={100}
                            label="Upload Replacement Video File (Optional, up to 100MB)"
                            helpText="Select a new video file to replace the current video clip"
                          />
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Or Video URL / YouTube Link</label>
                            <input key={v.youtube_url || 'empty'} name="youtube_url" defaultValue={v.youtube_url} style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <MediaFileInput
                            name="thumbnail_file"
                            accept="image/*"
                            type="image"
                            maxSizeMB={50}
                            label="Upload Replacement Thumbnail (Optional, up to 50MB)"
                            helpText="Upload a new cover image for this video"
                          />
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Or Thumbnail URL</label>
                            <input key={v.thumbnail || 'empty'} name="thumbnail_url" defaultValue={v.thumbnail} style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Category</label>
                            <select name="category" defaultValue={v.category || 'Campus Tour'} style={{ fontSize: '12px', padding: '5px 7px' }}>
                              <option value="Campus Tour">Campus Tour</option>
                              <option value="Academics">Academics &amp; STEM</option>
                              <option value="Sports">Sports &amp; Athletics</option>
                              <option value="Christian Ethos">Christian Ethos &amp; Mentorship</option>
                              <option value="Arts & Choir">Arts &amp; Choir</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Video Description</label>
                            <textarea name="description" defaultValue={v.description || ''} rows={2} style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          {scope ? (
                            <input type="hidden" name="school_id" value={scope} />
                          ) : (
                            <div className="form-group">
                              <label style={{ fontSize: '11px' }}>Campus Assignment</label>
                              <select name="school_id" defaultValue={v.school_id || 0} style={{ fontSize: '11.5px', padding: '4px 6px' }}>
                                <option value="0">All Campuses</option>
                                {list.map(s => (
                                  <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          <FormSubmitButton
                            label="✓ Save & Replace Video"
                            pendingLabel="Replacing & Syncing..."
                            successLabel="✓ Video Updated & Synced Live!"
                            variant="secondary"
                            style={{ width: '100%', fontSize: '12px', padding: '7px' }}
                          />
                        </form>
                      </details>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD VIDEO FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Add New Video Link or Upload</h4>
              <form action="/api/admin/action?action=addVideo" method="POST" data-admin-action="addVideo" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                <Pick />
                <div className="form-group">
                  <label>Video Title *</label>
                  <input name="title" placeholder="e.g. Science Fair & Robotics Innovations" required />
                </div>
                <div className="form-group">
                  <label>YouTube Link or URL</label>
                  <input name="youtube_url" placeholder="https://www.youtube.com/watch?v=... (or upload file below)" />
                </div>
                <MediaFileInput
                  name="video_file"
                  accept="video/*,.mp4,.webm,.ogg,.mov,.m4v"
                  type="video"
                  maxSizeMB={100}
                  label="Or Direct Video Upload (Up to 100MB)"
                  helpText="⚡ Supports MP4, WebM, MOV, OGG up to 100MB via chunked cloud upload & instant range streaming."
                />
                <div className="form-group">
                  <label>Category</label>
                  <select name="category">
                    <option value="Campus Tour">Campus Tour</option>
                    <option value="Academics">Academics &amp; STEM</option>
                    <option value="Sports">Sports &amp; Athletics</option>
                    <option value="Christian Ethos">Christian Ethos &amp; Mentorship</option>
                    <option value="Arts & Choir">Arts &amp; Choir</option>
                  </select>
                </div>
                <MediaFileInput
                  name="thumbnail_file"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  label="Video Thumbnail Upload"
                  helpText="Custom cover image up to 50MB for the video player"
                />
                <div className="form-group">
                  <label>Or Thumbnail URL</label>
                  <input name="thumbnail_url" placeholder="/images/campus/club-computer.png" defaultValue="/images/campus/club-computer.png" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Video Description</label>
                  <textarea name="description" rows={2} placeholder="Brief summary of what this video showcases..." />
                </div>
                <FormSubmitButton
                  label="+ Publish Video to Showcase"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Video Published & Synced Live!"
                  variant="secondary"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 6. CAREERS & JOB POSTINGS (APPLICATIONS REVIEW) */}
          <section id="careers" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-briefcase" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Careers &amp; Job Postings Hub ({jobsList.length} Vacancies &bull; {appsList.length} Applications)
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Post open educator and staff positions. Prospective applicants submit their CVs online at <code>/careers</code>.
                </p>
              </div>
            </div>

            {/* VACANCIES TABLE */}
            <h4 style={{ fontSize: '16px', color: 'var(--primary-navy)', marginBottom: '12px' }}>Active Vacancies</h4>
            <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Position Title</th>
                    <th>Department</th>
                    <th>Category</th>
                    <th>Contract</th>
                    <th>Campus</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsList.map(j => (
                    <tr key={j.id}>
                      <td><strong>{j.title}</strong></td>
                      <td>{j.department}</td>
                      <td>{j.category}</td>
                      <td>{j.contract_type}</td>
                      <td>{j.sname || 'All Campuses'}</td>
                      <td>{j.deadline}</td>
                      <td>
                        <span style={{
                          background: j.status === 'open' ? '#d4edda' : '#f8d7da',
                          color: j.status === 'open' ? '#155724' : '#721c24',
                          padding: '2px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700
                        }}>
                          {j.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <form action="/api/admin/action?action=delJob" method="POST" data-admin-action="delJob" style={{ display: 'inline' }}>
                          <input type="hidden" name="id" value={j.id} />
                          <DeleteButton
                            confirmMessage="Delete this job vacancy?"
                            style={{ background: '#d9534f', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                          >
                            Delete
                          </DeleteButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* POST NEW JOB VACANCY FORM */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px', marginBottom: '35px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Post New Career Opportunity</h4>
              <form action="/api/admin/action?action=addJob" method="POST" data-admin-action="addJob" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                <Pick />
                <div className="form-group">
                  <label>Job Title *</label>
                  <input name="title" placeholder="e.g. Senior School Chemistry & Biology Teacher" required />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input name="department" placeholder="e.g. Sciences / Languages / Humanities" defaultValue="Sciences" />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select name="category">
                    <option value="Teaching">Teaching &amp; Faculty</option>
                    <option value="Administration">Administration &amp; Support</option>
                    <option value="Ministries">Ministries &amp; Nutrition Care</option>
                    <option value="ICT">ICT &amp; Digital Learning</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Contract Type</label>
                  <select name="contract_type">
                    <option value="Full-Time">Full-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Part-Time">Part-Time</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Application Deadline</label>
                  <input name="deadline" placeholder="e.g. 15th December 2026" defaultValue="Open until filled" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Job Description</label>
                  <textarea name="description" rows={3} placeholder="Key duties, classroom responsibilities, mentorship..." />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Requirements &amp; Qualifications</label>
                  <textarea name="requirements" rows={3} placeholder="TSC Certificate, Bachelor of Education, 3+ years experience..." />
                </div>
                <FormSubmitButton
                  label="+ Publish Job Vacancy"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Job Vacancy Published & Synced Live!"
                  variant="secondary"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>

            {/* CANDIDATE APPLICATIONS RECEIVED */}
            <h4 style={{ fontSize: '16px', color: 'var(--primary-navy)', marginBottom: '12px' }}>
              Candidate Applications Received ({appsList.length})
            </h4>
            {!appsList.length ? (
              <p style={{ color: '#888', fontStyle: 'italic' }}>No candidate applications received yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Applicant Name</th>
                      <th>Applied Position</th>
                      <th>Contact Email &amp; Phone</th>
                      <th>Experience</th>
                      <th>Cover Letter Snippet</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appsList.map(a => (
                      <tr key={a.id}>
                        <td><strong>{a.applicant_name}</strong></td>
                        <td>{a.job_title || a.job_name || 'General Application'}</td>
                        <td>
                          <a href={`mailto:${a.email}`}>{a.email}</a><br />
                          <a href={`tel:${a.phone}`}>{a.phone}</a>
                        </td>
                        <td>{a.experience}</td>
                        <td style={{ maxWidth: '280px', fontSize: '12px', color: '#555' }}>
                          {a.cover_letter ? a.cover_letter.slice(0, 140) + '...' : '—'}
                        </td>
                        <td style={{ fontSize: '12px', color: '#666' }}>{a.created ? a.created.slice(0, 10) : '—'}</td>
                        <td>
                          <span style={{
                            background: a.status === 'reviewed' ? '#e2f0fb' : '#d4edda',
                            color: a.status === 'reviewed' ? '#004085' : '#155724',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            fontSize: '11px',
                            fontWeight: 700
                          }}>
                            {a.status ? a.status.toUpperCase() : 'NEW'}
                          </span>
                        </td>
                        <td>
                          <form action="/api/admin/action?action=delApplication" method="POST" data-admin-action="delApplication" style={{ display: 'inline' }}>
                            <input type="hidden" name="id" value={a.id} />
                            <DeleteButton
                              confirmMessage="Delete this job application?"
                              style={{ background: '#d9534f', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                            >
                              Del
                            </DeleteButton>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 7. HERO DYNAMIC PICTURES & SLIDERS */}
          <section id="hero" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-images" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Dynamic Hero Picture Banners ({hero.length})
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Manage the high-resolution rotating banner slides, headlines, and call-to-action buttons.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '25px' }}>
              {hero.map(h => (
                <div key={h.id} style={{ border: '1px solid #dde2ec', borderRadius: '6px', overflow: 'hidden', background: '#fff' }}>
                  <div style={{ height: '140px', position: 'relative' }}>
                    <img src={h.image} alt={h.headline} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '14px' }}>
                    <h4 style={{ margin: '0 0 6px', fontSize: '14px', color: 'var(--primary-navy)' }}>{h.headline}</h4>
                    <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px' }}>{h.sub}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <small style={{ color: '#888' }}>{h.sname || 'All Campuses'}</small>
                      <Del t="hero" id={h.id} />
                    </div>

                    <div style={{ borderTop: '1px solid #edf2f7', marginTop: '10px', paddingTop: '10px' }}>
                      <details>
                        <summary style={{
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: 'var(--primary-navy)',
                          background: '#f8fafc',
                          padding: '5px 10px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          listStyle: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)' }} />
                          Replace Picture / Edit Slide
                        </summary>
                        <form
                          action="/api/admin/action?action=updateHero"
                          method="POST"
                          data-admin-action="updateHero"
                          style={{
                            marginTop: '10px',
                            padding: '12px',
                            background: 'var(--soft-bg)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            display: 'grid',
                            gap: '9px'
                          }}
                        >
                          <input type="hidden" name="id" value={h.id} />
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Headline</label>
                            <input name="headline" defaultValue={h.headline} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Subtext</label>
                            <textarea name="sub" defaultValue={h.sub} rows={2} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <MediaFileInput
                            name="image_file"
                            accept="image/*"
                            type="image"
                            maxSizeMB={50}
                            label="Upload Replacement Photo (Optional)"
                            helpText="Upload a new high-res photo up to 50MB to replace current hero picture"
                          />
                          <div className="form-group">
                            <label style={{ fontSize: '11px', fontWeight: 700 }}>Or Preset / Custom URL</label>
                            <input key={h.image || 'empty'} name="image_url" defaultValue={h.image} style={{ fontSize: '12px', padding: '5px 7px' }} />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px' }}>Primary Button</label>
                              <input name="button_text" defaultValue={h.button_text || 'Explore Our Schools'} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px' }}>Primary Link</label>
                              <input name="button_link" defaultValue={h.button_link || '/#schools'} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px' }}>Secondary Button</label>
                              <input name="button_alt_text" defaultValue={h.button_alt_text || 'Book a Campus Tour'} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '10.5px' }}>Secondary Link</label>
                              <input name="button_alt_link" defaultValue={h.button_alt_link || '/contact#visit'} style={{ fontSize: '11.5px', padding: '4px 6px' }} />
                            </div>
                          </div>
                          {scope ? (
                            <input type="hidden" name="school_id" value={scope} />
                          ) : (
                            <div className="form-group">
                              <label style={{ fontSize: '11px' }}>Campus Assignment</label>
                              <select name="school_id" defaultValue={h.school_id || 0} style={{ fontSize: '11.5px', padding: '4px 6px' }}>
                                <option value="0">All Campuses</option>
                                {list.map(s => (
                                  <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          <FormSubmitButton
                            label="✓ Save & Replace Hero Picture"
                            pendingLabel="Replacing & Syncing..."
                            successLabel="✓ Hero Picture Replaced Live!"
                            variant="gold"
                            style={{ width: '100%', fontSize: '12px', padding: '7px' }}
                          />
                        </form>
                      </details>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD HERO SLIDE */}
            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Add New Hero Slide</h4>
              <form action="/api/admin/action?action=addHero" method="POST" data-admin-action="addHero" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                <Pick />
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Slide Headline *</label>
                  <input name="headline" placeholder={`e.g. ${years} YEARS OF ACADEMIC EXCELLENCE`} required />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Slide Subtext *</label>
                  <input name="sub" placeholder="e.g. Christ-centered CBC learning across ECD, Primary & Junior School" required />
                </div>
                <MediaFileInput
                  name="image"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  label="Slide Photo Upload"
                  helpText="High-resolution banner photo up to 50MB with instant cloud upload"
                />
                <div className="form-group">
                  <label>Or Pick Campus Preset Photo</label>
                  <select name="imageUrl" defaultValue="/images/campus/hero-prayer.jpg">
                    <option value="/images/campus/hero-prayer.jpg">Campus Prayer Assembly</option>
                    <option value="/images/campus/our-school-1.png">Main Campus Aerial View</option>
                    <option value="/images/campus/page-header-students.png">Learners in Assembly</option>
                    <option value="/images/campus/sports-exercise.jpg">Sports &amp; Athletics Grounds</option>
                    <option value="/images/campus/club-computer.png">Science &amp; Robotics Laboratory</option>
                    <option value="/images/campus/library-reading.jpg">Library &amp; Digital Study</option>
                    <option value="/images/campus/founder-students.jpg">Girls High School Campus Block</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Primary Button Text</label>
                  <input name="button_text" defaultValue="Explore Our Schools" />
                </div>
                <div className="form-group">
                  <label>Primary Button Link</label>
                  <input name="button_link" defaultValue="/#schools" />
                </div>
                <div className="form-group">
                  <label>Secondary Button Text</label>
                  <input name="button_alt_text" defaultValue="Book a Campus Tour" />
                </div>
                <div className="form-group">
                  <label>Secondary Button Link</label>
                  <input name="button_alt_link" defaultValue="/contact#visit" />
                </div>
                <FormSubmitButton
                  label="+ Publish Hero Banner"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ Hero Slide Published & Synced Live!"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 7B. NEWS & CAMPUS STORIES MANAGER */}
          <section id="news" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-newspaper" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  News &amp; Campus Stories ({posts.length})
                </h2>
                <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0' }}>
                  Publish official news updates, academic announcements, and campus stories displayed on the homepage and <code>/news</code>.
                </p>
              </div>
            </div>

            {posts.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                {posts.map(p => (
                  <div key={p.id} style={{ border: '1px solid #dde2ec', borderRadius: '6px', overflow: 'hidden', background: '#fff' }}>
                    {p.image && (
                      <div style={{ height: '140px', position: 'relative' }}>
                        <img src={p.image} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span style={{ position: 'absolute', top: '8px', left: '8px', background: 'rgba(139,30,45,0.9)', color: '#fff', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}>
                          {p.category || 'School News'}
                        </span>
                      </div>
                    )}
                    <div style={{ padding: '14px' }}>
                      <h4 style={{ margin: '0 0 6px', fontSize: '15px', color: 'var(--primary-navy)' }}>{p.title}</h4>
                      {p.body && <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px' }}>{p.body.slice(0, 120)}{p.body.length > 120 ? '...' : ''}</p>}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <small style={{ color: '#888' }}>{p.sname || 'All Campuses'}</small>
                        <Del t="posts" id={p.id} />
                      </div>

                      <div style={{ borderTop: '1px solid #edf2f7', marginTop: '10px', paddingTop: '10px' }}>
                        <details>
                          <summary style={{
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--primary-navy)',
                            background: '#f8fafc',
                            padding: '5px 10px',
                            borderRadius: '4px',
                            border: '1px solid #cbd5e1',
                            listStyle: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-accent)' }} />
                            Replace Picture / Edit Story
                          </summary>
                          <form
                            action="/api/admin/action?action=updatePost"
                            method="POST"
                            data-admin-action="updatePost"
                            style={{
                              marginTop: '10px',
                              padding: '12px',
                              background: 'var(--soft-bg)',
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              display: 'grid',
                              gap: '9px'
                            }}
                          >
                            <input type="hidden" name="id" value={p.id} />
                            <div className="form-group">
                              <label style={{ fontSize: '11px', fontWeight: 700 }}>Story Headline *</label>
                              <input name="title" defaultValue={p.title} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '11px', fontWeight: 700 }}>Category</label>
                              <select name="category" defaultValue={p.category || 'School News'} style={{ fontSize: '12px', padding: '5px 7px' }}>
                                <option value="Academic Distinction">Academic Distinction</option>
                                <option value="Admissions Notice">Admissions Notice</option>
                                <option value="Innovation & STEM">Innovation &amp; STEM</option>
                                <option value="Sports & Athletics">Sports &amp; Athletics</option>
                                <option value="School News">School News</option>
                              </select>
                            </div>
                            <MediaFileInput
                              name="image_file"
                              accept="image/*"
                              type="image"
                              maxSizeMB={50}
                              label="Upload Replacement Story Photo (Optional)"
                              helpText="Select a new cover picture up to 50MB to replace current story image"
                            />
                            <div className="form-group">
                              <label style={{ fontSize: '11px', fontWeight: 700 }}>Or Image URL</label>
                              <input key={p.image || 'empty'} name="image_url" defaultValue={p.image || ''} style={{ fontSize: '12px', padding: '5px 7px' }} />
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '11px', fontWeight: 700 }}>Article Content / Body *</label>
                              <textarea name="body" defaultValue={p.body || ''} rows={4} required style={{ fontSize: '12px', padding: '5px 7px' }} />
                            </div>
                            {scope ? (
                              <input type="hidden" name="school_id" value={scope} />
                            ) : (
                              <div className="form-group">
                                <label style={{ fontSize: '11px' }}>Campus Assignment</label>
                                <select name="school_id" defaultValue={p.school_id || 0} style={{ fontSize: '11.5px', padding: '4px 6px' }}>
                                  <option value="0">All Campuses</option>
                                  {list.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                            <FormSubmitButton
                              label="✓ Save & Replace Story Picture"
                              pendingLabel="Replacing & Syncing..."
                              successLabel="✓ Story Picture Replaced Live!"
                              variant="gold"
                              style={{ width: '100%', fontSize: '12px', padding: '7px' }}
                            />
                          </form>
                        </details>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--primary-navy)' }}>+ Publish New News Story / Announcement</h4>
              <form action="/api/admin/action?action=addPost" method="POST" data-admin-action="addPost" data-reset-on-save="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                <Pick />
                <div className="form-group">
                  <label>Story Headline *</label>
                  <input name="title" placeholder="e.g. 2026 Science & Robotics Distinction Awards" required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select name="category" defaultValue="Academic Distinction">
                    <option value="Academic Distinction">Academic Distinction</option>
                    <option value="Admissions Notice">Admissions Notice</option>
                    <option value="Innovation & STEM">Innovation &amp; STEM</option>
                    <option value="Sports & Athletics">Sports &amp; Athletics</option>
                    <option value="School News">School News</option>
                  </select>
                </div>
                <MediaFileInput
                  name="image_file"
                  accept="image/*"
                  type="image"
                  maxSizeMB={50}
                  label="Story Photo Upload"
                  helpText="Upload a cover image up to 50MB for this news story"
                />
                <div className="form-group">
                  <label>Or Preset / Photo URL</label>
                  <input name="image_url" placeholder="/images/campus/our-school-1.png" defaultValue="/images/campus/our-school-1.png" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Article Content / Story Body *</label>
                  <textarea name="body" rows={4} placeholder="Write the full news article or announcement..." required />
                </div>
                <FormSubmitButton
                  label="+ Publish News Story"
                  pendingLabel="Publishing & Syncing Live..."
                  successLabel="✓ News Story Published & Synced Live!"
                  variant="gold"
                  style={{ gridColumn: '1 / -1', marginTop: '6px' }}
                />
              </form>
            </div>
          </section>

          {/* 8. CAMPUS VISITS & PARENT ENQUIRIES */}
          <section id="visits" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '15px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-regular fa-calendar-check" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Campus Visit Bookings ({vis.length})
                </h2>
                <p style={{ color: '#666', fontSize: '13.5px', margin: '4px 0 0' }}>
                  Live campus tour &amp; interview requests submitted via the website, email, SMS, or admissions desk.
                </p>
              </div>
              <details style={{ position: 'relative' }}>
                <summary style={{
                  cursor: 'pointer',
                  background: 'var(--primary-navy)',
                  color: '#fff',
                  padding: '8px 14px',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  listStyle: 'none'
                }}>
                  <i className="fa-solid fa-plus" style={{ marginRight: '6px', color: 'var(--gold-accent)' }} />
                  Log Walk-In / Phone Visit
                </summary>
                <div style={{
                  marginTop: '10px',
                  padding: '18px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  minWidth: '300px'
                }}>
                  <form action="/api/admin/action?action=addVisitBooking" method="POST" data-admin-action="addVisitBooking" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                    <Pick />
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Parent / Visitor Name *</label>
                      <input name="name" placeholder="Full Name" required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Phone Number *</label>
                      <input name="phone" placeholder="+254 7..." required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Email (Optional)</label>
                      <input name="email" type="email" placeholder="parent@..." />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Visit Date *</label>
                      <input name="visit_date" type="date" required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Guests</label>
                      <input name="guests" type="number" min="1" max="20" defaultValue="2" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Grade Interested</label>
                      <input name="grade" placeholder="e.g. Playgroup, Grade 4, Grade 7 JSS" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                      <label>Notes (Optional)</label>
                      <input name="notes" placeholder="Any tour preferences or remarks..." />
                    </div>
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                      <label style={{ fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" name="notify_parent" value="1" /> Send confirmation SMS/email to parent
                      </label>
                      <FormSubmitButton
                        label="Save Visit Booking"
                        pendingLabel="Saving..."
                        successLabel="Booking Logged!"
                        className="button button-gold"
                        style={{ padding: '8px 18px', fontSize: '12.5px' }}
                      />
                    </div>
                  </form>
                </div>
              </details>
            </div>

            {!vis.length ? (
              <p style={{ color: '#888', fontStyle: 'italic', marginBottom: '30px' }}>No campus visit requests yet.</p>
            ) : (
              <div style={{ overflowX: 'auto', marginBottom: '38px' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Parent / Visitor</th>
                      <th>Contact</th>
                      <th>Campus &amp; Grade</th>
                      <th>Preferred Date</th>
                      <th>Guests</th>
                      <th>Channel</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vis.map(v => {
                      const cleanTel = String(v.phone || '').replace(/[^\d+]/g, '');
                      const waNum = cleanTel.replace(/^\+/, '').replace(/^0/, '254');
                      const isConfirmed = v.status === 'confirmed' || v.status === 'completed';
                      return (
                        <tr key={v.id}>
                          <td>
                            <strong>{v.name}</strong>
                            {v.created && (
                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                Logged: {String(v.created).slice(0, 16)}
                              </div>
                            )}
                          </td>
                          <td>
                            {v.phone ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <a href={`tel:${cleanTel}`} style={{ fontWeight: 600 }}>{v.phone}</a>
                                {waNum.length >= 11 && (
                                  <a
                                    href={`https://wa.me/${waNum}?text=${encodeURIComponent(`Hello ${v.name}, this is PAAV-Gitombo Community School Admissions confirming your campus tour request for ${v.visit_date}.`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Confirm via WhatsApp"
                                    style={{ color: '#16a34a', fontSize: '13px' }}
                                  >
                                    <i className="fa-brands fa-whatsapp" />
                                  </a>
                                )}
                              </div>
                            ) : '—'}
                            {v.email && (
                              <div style={{ fontSize: '12px', marginTop: '2px' }}>
                                <a href={`mailto:${v.email}`}>{v.email}</a>
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{v.sname || 'All Campuses'}</div>
                            {v.grade && (
                              <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '11px', background: '#eff6ff', color: '#1d4ed8', padding: '1px 6px', borderRadius: '3px', fontWeight: 700 }}>
                                {v.grade}
                              </span>
                            )}
                            {v.notes && (
                              <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '4px', maxWidth: '240px' }}>
                                {v.notes}
                              </div>
                            )}
                          </td>
                          <td><strong>{v.visit_date}</strong></td>
                          <td>{v.guests || 2}</td>
                          <td>
                            <span style={{
                              background: '#f1f5f9',
                              color: '#334155',
                              padding: '2px 7px',
                              borderRadius: '3px',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              textTransform: 'uppercase'
                            }}>
                              {v.source || 'website'}
                            </span>
                          </td>
                          <td>
                            <span style={{
                              background: isConfirmed ? '#d4edda' : '#fff3cd',
                              color: isConfirmed ? '#155724' : '#856404',
                              padding: '2px 7px',
                              borderRadius: '3px',
                              fontSize: '11px',
                              fontWeight: 700
                            }}>
                              {v.status ? v.status.toUpperCase() : 'PENDING'}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {!isConfirmed && (
                              <form action="/api/admin/action?action=updateVisitStatus" method="POST" data-admin-action="updateVisitStatus" style={{ display: 'inline', marginRight: '6px' }}>
                                <input type="hidden" name="id" value={v.id} />
                                <input type="hidden" name="status" value="confirmed" />
                                <InlineActionButton
                                  label="Confirm"
                                  pendingLabel="..."
                                  style={{ background: '#16a34a', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}
                                />
                              </form>
                            )}
                            <form action="/api/admin/action?action=delVisit" method="POST" data-admin-action="delVisit" style={{ display: 'inline' }}>
                              <input type="hidden" name="id" value={v.id} />
                              <DeleteButton
                                confirmMessage="Delete this campus visit booking?"
                                style={{ background: '#d9534f', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                              >
                                Del
                              </DeleteButton>
                            </form>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section id="enquiries" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '15px' }}>
              <div>
                <h2 style={{ fontSize: '22px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-regular fa-envelope" style={{ color: 'var(--gold-accent)', marginRight: '8px' }} />
                  Admissions Enquiries ({enqs.length})
                </h2>
                <p style={{ color: '#666', fontSize: '13.5px', margin: '4px 0 0' }}>
                  All parent admissions questions received via the website, email inbox, SMS gateway, or walk-in desk.
                </p>
              </div>
              <details style={{ position: 'relative' }}>
                <summary style={{
                  cursor: 'pointer',
                  background: 'var(--primary-navy)',
                  color: '#fff',
                  padding: '8px 14px',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  listStyle: 'none'
                }}>
                  <i className="fa-solid fa-plus" style={{ marginRight: '6px', color: 'var(--gold-accent)' }} />
                  Log Walk-In / Phone Enquiry
                </summary>
                <div style={{
                  marginTop: '10px',
                  padding: '18px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  minWidth: '300px'
                }}>
                  <form action="/api/admin/action?action=addAdmissionsEnquiry" method="POST" data-admin-action="addAdmissionsEnquiry" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                    <Pick />
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Parent / Enquirer Name *</label>
                      <input name="name" placeholder="Full Name" required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Phone Number *</label>
                      <input name="phone" placeholder="+254 7..." required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Email (Optional)</label>
                      <input name="email" type="email" placeholder="parent@..." />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Grade Interested</label>
                      <input name="grade" placeholder="e.g. PP2, Grade 4, Grade 7 JSS" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                      <label>Enquiry Details *</label>
                      <textarea name="message" rows="3" placeholder="Summary of parent's enquiry..." required />
                    </div>
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                      <label style={{ fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" name="notify_parent" value="1" /> Send acknowledgement SMS/email to parent
                      </label>
                      <FormSubmitButton
                        label="Save Enquiry"
                        pendingLabel="Saving..."
                        successLabel="Enquiry Logged!"
                        className="button button-primary"
                        style={{ padding: '8px 18px', fontSize: '12.5px' }}
                      />
                    </div>
                  </form>
                </div>
              </details>
            </div>

            {!enqs.length ? (
              <p style={{ color: '#888', fontStyle: 'italic' }}>No enquiries yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Parent Name</th>
                      <th>Contact</th>
                      <th>Campus &amp; Grade</th>
                      <th>Enquiry Message</th>
                      <th>Channel</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enqs.map(e => {
                      const cleanTel = String(e.phone || '').replace(/[^\d+]/g, '');
                      const waNum = cleanTel.replace(/^\+/, '').replace(/^0/, '254');
                      const isReplied = e.status === 'replied' || e.status === 'resolved';
                      return (
                        <tr key={e.id}>
                          <td><strong>{e.name}</strong></td>
                          <td>
                            {e.phone ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <a href={`tel:${cleanTel}`} style={{ fontWeight: 600 }}>{e.phone}</a>
                                {waNum.length >= 11 && (
                                  <a
                                    href={`https://wa.me/${waNum}?text=${encodeURIComponent(`Hello ${e.name}, thank you for contacting PAAV-Gitombo Community School Admissions regarding your inquiry.`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Reply via WhatsApp"
                                    style={{ color: '#16a34a', fontSize: '13px' }}
                                  >
                                    <i className="fa-brands fa-whatsapp" />
                                  </a>
                                )}
                              </div>
                            ) : '—'}
                            {e.email && (
                              <div style={{ fontSize: '12px', marginTop: '2px' }}>
                                <a href={`mailto:${e.email}?subject=${encodeURIComponent('Re: PAAV-Gitombo Community School Admissions Enquiry')}`}>{e.email}</a>
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{e.sname || 'All Campuses'}</div>
                            {e.grade && (
                              <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '11px', background: '#eff6ff', color: '#1d4ed8', padding: '1px 6px', borderRadius: '3px', fontWeight: 700 }}>
                                {e.grade}
                              </span>
                            )}
                          </td>
                          <td style={{ maxWidth: '340px', fontSize: '12.5px', lineHeight: 1.45 }}>{e.message}</td>
                          <td>
                            <span style={{
                              background: '#f1f5f9',
                              color: '#334155',
                              padding: '2px 7px',
                              borderRadius: '3px',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              textTransform: 'uppercase'
                            }}>
                              {e.source || 'website'}
                            </span>
                          </td>
                          <td>
                            <span style={{
                              background: isReplied ? '#d4edda' : '#fff3cd',
                              color: isReplied ? '#155724' : '#856404',
                              padding: '2px 7px',
                              borderRadius: '3px',
                              fontSize: '11px',
                              fontWeight: 700
                            }}>
                              {e.status ? e.status.toUpperCase() : 'PENDING'}
                            </span>
                          </td>
                          <td style={{ fontSize: '12px', color: '#666', whiteSpace: 'nowrap' }}>{e.created ? String(e.created).slice(0, 10) : '—'}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {!isReplied && (
                              <form action="/api/admin/action?action=updateEnquiryStatus" method="POST" data-admin-action="updateEnquiryStatus" style={{ display: 'inline', marginRight: '6px' }}>
                                <input type="hidden" name="id" value={e.id} />
                                <input type="hidden" name="status" value="replied" />
                                <InlineActionButton
                                  label="Mark Replied"
                                  pendingLabel="..."
                                  style={{ background: '#0284c7', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}
                                />
                              </form>
                            )}
                            <form action="/api/admin/action?action=delEnquiry" method="POST" data-admin-action="delEnquiry" style={{ display: 'inline' }}>
                              <input type="hidden" name="id" value={e.id} />
                              <DeleteButton
                                confirmMessage="Delete this parent enquiry?"
                                style={{ background: '#d9534f', color: '#fff', border: 0, padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                              >
                                Del
                              </DeleteButton>
                            </form>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 9. NOTIFICATION GATEWAYS & INBOUND COMMUNICATIONS HUB */}
          <section id="webmail" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <h2 style={{ fontSize: '22px', margin: '0 0 10px', color: 'var(--primary-navy)' }}>
              <i className="fa-solid fa-envelope-open-text" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
              PAAV-Gitombo Webmail Hub (Resend Inbound &amp; Outbound Console)
            </h2>
            <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
              Gmail-inspired webmail client for <code>@paav-gitomboschool.co.ke</code> accounts. Receive admissions inquiries, review parent messages, and compose outbound transactional correspondence.
            </p>

            {/* EMBEDDED GMAIL-STYLE WEBMAIL CLIENT */}
            <div style={{ marginBottom: '10px' }}>
              <WebmailClient
                inboundEmails={inboundEmails}
                commLogs={commLogs}
                emailAccounts={emailAccountsList}
                schools={list}
                currentAdminEmail="admin@paav-gitomboschool.co.ke"
              />
            </div>
          </section>

          {/* INTEGRATIONS & CLOUD PLATFORM STATUS (TURSO, RESEND, AFRICA'S TALKING) & SOCIAL MEDIA */}
          <section id="integrations" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ fontSize: '20px', margin: 0, color: 'var(--primary-navy)' }}>
                  <i className="fa-solid fa-cloud-arrow-up" style={{ color: 'var(--primary-red)', marginRight: '10px' }} />
                  Cloud Integrations: Turso, Resend &amp; Africa&apos;s Talking
                </h3>
                <span style={{ fontSize: '12px', background: 'rgba(137,0,7,0.08)', color: 'var(--primary-red)', padding: '4px 10px', borderRadius: '20px', fontWeight: 700 }}>
                  Live Gateway Telemetry
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '25px' }}>
                {/* 1. TURSO DATABASE */}
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: `4px solid ${dbStatus.isTurso ? '#10B981' : '#3B82F6'}`, borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="fa-solid fa-database" style={{ color: dbStatus.isTurso ? '#10B981' : '#3B82F6', fontSize: '18px' }} />
                      <strong style={{ fontSize: '15px' }}>Turso / LibSQL</strong>
                    </div>
                    <span style={{
                      background: dbStatus.isTurso ? '#ECFDF5' : '#EFF6FF',
                      color: dbStatus.isTurso ? '#065F46' : '#1E40AF',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      textTransform: 'uppercase'
                    }}>
                      {dbStatus.isTurso ? 'Turso Cloud' : 'LibSQL Local'}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 10px 0', lineHeight: 1.5 }}>
                    {dbStatus.isTurso
                      ? 'Connected to Turso distributed edge LibSQL database with automatic cloud replication.'
                      : 'Running on local LibSQL engine. To connect to Turso Cloud, set TURSO_URL and TURSO_TOKEN.'}
                  </p>
                  <div style={{ fontSize: '11.5px', color: '#475569', background: '#F8FAFC', padding: '8px', borderRadius: '4px', fontFamily: 'monospace' }}>
                    Endpoint: {dbStatus.urlMasked}
                  </div>
                </div>

                {/* 2. RESEND EMAIL */}
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: `4px solid ${resendCreds?.apiKey ? '#10B981' : '#F59E0B'}`, borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="fa-solid fa-envelope-circle-check" style={{ color: resendCreds?.apiKey ? '#10B981' : '#F59E0B', fontSize: '18px' }} />
                      <strong style={{ fontSize: '15px' }}>Resend Gateway</strong>
                    </div>
                    <span style={{
                      background: resendCreds?.apiKey ? '#ECFDF5' : '#FEF3C7',
                      color: resendCreds?.apiKey ? '#065F46' : '#92400E',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      textTransform: 'uppercase'
                    }}>
                      {resendCreds?.apiKey ? 'Ready' : 'Pending Key'}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 10px 0', lineHeight: 1.5 }}>
                    Transactional email delivery for visit bookings, admission inquiries, and guardian alerts.
                  </p>
                  <div style={{ fontSize: '11.5px', color: '#475569', background: '#F8FAFC', padding: '8px', borderRadius: '4px' }}>
                    Source: <strong>{resendCreds?.apiKeySource || 'Not Configured'}</strong> &bull; From: <code>{resendCreds?.customFromSetting || 'info@paav-gitomboschool.co.ke'}</code>
                  </div>
                </div>

                {/* 3. AFRICA'S TALKING */}
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderTop: `4px solid ${telecomCreds?.apiKey ? '#10B981' : '#F59E0B'}`, borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="fa-solid fa-sim-card" style={{ color: telecomCreds?.apiKey ? '#10B981' : '#F59E0B', fontSize: '18px' }} />
                      <strong style={{ fontSize: '15px' }}>Africa&apos;s Talking</strong>
                    </div>
                    <span style={{
                      background: telecomCreds?.apiKey ? '#ECFDF5' : '#FEF3C7',
                      color: telecomCreds?.apiKey ? '#065F46' : '#92400E',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      textTransform: 'uppercase'
                    }}>
                      {telecomCreds?.apiKey ? 'Active' : 'Pending Key'}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 10px 0', lineHeight: 1.5 }}>
                    High-throughput telecom SMS gateway for real-time mobile parent notifications across Kenya.
                  </p>
                  <div style={{ fontSize: '11.5px', color: '#475569', background: '#F8FAFC', padding: '8px', borderRadius: '4px' }}>
                    User: <strong>{telecomCreds?.username || 'sandbox'}</strong> &bull; Sender: <code>{telecomCreds?.senderId || 'PAAV'}</code>
                  </div>
                </div>
              </div>

              {/* SOCIAL MEDIA & OUTREACH LINKS EDITOR */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px', marginBottom: '25px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px', flexWrap: 'wrap', gap: '8px' }}>
                  <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--dark-grey)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-share-nodes" style={{ color: 'var(--primary-red)' }} />
                    Social Media &amp; Community Outreach Links
                  </h4>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>Displayed in header, mobile navigation, and website footer</span>
                </div>

                <form action="/api/admin/action?action=saveSocialMediaLinks" method="POST" data-admin-action="saveSocialMediaLinks" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label><i className="fa-brands fa-facebook" style={{ color: '#1877F2', marginRight: '6px' }} /> Facebook Page URL</label>
                    <input name="social_facebook" defaultValue={settings.social_facebook || ''} placeholder="https://www.facebook.com/PAAVGitombo" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-instagram" style={{ color: '#E4405F', marginRight: '6px' }} /> Instagram Profile URL</label>
                    <input name="social_instagram" defaultValue={settings.social_instagram || ''} placeholder="https://www.instagram.com/paavgitombo/" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-youtube" style={{ color: '#CD201F', marginRight: '6px' }} /> YouTube Channel / Video URL</label>
                    <input name="social_youtube" defaultValue={settings.social_youtube || ''} placeholder="https://www.youtube.com/watch?v=..." />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-whatsapp" style={{ color: '#25D366', marginRight: '6px' }} /> Official WhatsApp Phone</label>
                    <input name="whatsapp_phone" defaultValue={settings.whatsapp_phone || '254758922915'} placeholder="254758922915" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-whatsapp" style={{ color: '#25D366', marginRight: '6px' }} /> WhatsApp Chat Direct Link</label>
                    <input name="whatsapp_url" defaultValue={settings.whatsapp_url || ''} placeholder="https://wa.me/254758922915?text=..." />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-x-twitter" style={{ color: '#000000', marginRight: '6px' }} /> X (Twitter) Profile URL</label>
                    <input name="social_twitter" defaultValue={settings.social_twitter || ''} placeholder="https://twitter.com/paavgitombo" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-linkedin" style={{ color: '#0A66C2', marginRight: '6px' }} /> LinkedIn Page URL</label>
                    <input name="social_linkedin" defaultValue={settings.social_linkedin || ''} placeholder="https://linkedin.com/company/paav-gitombo" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-brands fa-tiktok" style={{ color: '#000000', marginRight: '6px' }} /> TikTok Profile URL</label>
                    <input name="social_tiktok" defaultValue={settings.social_tiktok || ''} placeholder="https://tiktok.com/@paavgitombo" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-solid fa-handshake" style={{ color: 'var(--primary-red)', marginRight: '6px' }} /> Hope Gitombo Partner Website</label>
                    <input name="partner_url" defaultValue={settings.partner_url || 'https://www.hopegitombo.org/'} placeholder="https://www.hopegitombo.org/" />
                  </div>

                  <div className="form-group">
                    <label><i className="fa-solid fa-hand-holding-dollar" style={{ color: 'var(--gold-accent)', marginRight: '6px' }} /> ColoradoGives US Donation URL</label>
                    <input name="donate_international_url" defaultValue={settings.donate_international_url || 'https://www.coloradogives.org/donate/Paav-gitombo'} placeholder="https://www.coloradogives.org/donate/Paav-gitombo" />
                  </div>

                  <div style={{ gridColumn: '1 / -1', marginTop: '6px' }}>
                    <FormSubmitButton
                      label="Save Social Media &amp; Outreach Links"
                      pendingLabel="Saving Links..."
                      successLabel="✓ Social Media Links Saved &amp; Updated Live!"
                      variant="gold"
                    />
                  </div>
                </form>
              </div>
            </div>
          </section>

          <section id="inbound" className="admin-section-panel" style={{ marginBottom: '45px', background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '6px' }}>
            <div>
              <h3 style={{ fontSize: '18px', margin: '0 0 10px', color: 'var(--primary-navy)' }}>
                <i className="fa-solid fa-headset" style={{ color: 'var(--primary-red)', marginRight: '8px' }} />
                Telecom SMS Gateways &amp; Real-Time Telemetry
              </h3>
            </div>

            {/* QUICK STATS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px', marginBottom: '25px' }}>
              <div style={{ background: 'var(--soft-bg)', padding: '16px', borderRadius: '6px', borderLeft: '4px solid #28a745' }}>
                <span style={{ fontSize: '12px', color: '#666', fontWeight: 700 }}>INBOUND SMS</span>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#28a745' }}>{inboundSms.length}</div>
              </div>
              <div style={{ background: 'var(--soft-bg)', padding: '16px', borderRadius: '6px', borderLeft: '4px solid var(--primary-navy)' }}>
                <span style={{ fontSize: '12px', color: '#666', fontWeight: 700 }}>INBOUND EMAILS</span>
                <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary-navy)' }}>{inboundEmails.length}</div>
              </div>
              <div style={{ background: 'var(--soft-bg)', padding: '16px', borderRadius: '6px', borderLeft: '4px solid var(--primary-red)' }}>
                <span style={{ fontSize: '12px', color: '#666', fontWeight: 700 }}>DEPT ACCOUNTS</span>
                <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary-red)' }}>{emailAccountsList.length}</div>
              </div>
              <div style={{ background: 'var(--soft-bg)', padding: '16px', borderRadius: '6px', borderLeft: '4px solid #17a2b8' }}>
                <span style={{ fontSize: '12px', color: '#666', fontWeight: 700 }}>COMM LOGS</span>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#17a2b8' }}>{commLogs.length}</div>
              </div>
            </div>

            {/* GATEWAY TESTING BUTTONS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '25px' }}>
              <div style={{ background: 'var(--soft-bg)', padding: '20px', borderRadius: '6px', borderLeft: '4px solid var(--primary-navy)' }}>
                <h4 style={{ marginBottom: '8px' }}>Resend Email Gateway</h4>
                <p style={{ fontSize: '13px', color: '#666', marginBottom: '10px' }}>Verify outbound transactional email delivery.</p>
                <form action="/api/admin/action?action=testResend" method="POST" data-admin-action="testResend" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input name="email" type="email" defaultValue="info@paav-gitomboschool.co.ke" style={{ padding: '8px', fontSize: '13px', flex: 1 }} required />
                  <InlineActionButton
                    label="Send Test"
                    pendingLabel="Sending..."
                    successLabel="✓ Test Sent!"
                    className="button button-primary"
                    style={{ padding: '8px 14px', fontSize: '12px' }}
                  />
                </form>
              </div>
            </div>

            {/* TELECOM GATEWAY SETTINGS & INTERACTIVE TESTER */}
            <TelecomGatewayTester
              initialSettings={{
                at_api_key: telecomCreds?.apiKey || settings.at_api_key || '',
                at_username: telecomCreds?.username || settings.at_username || '',
                at_sender_id: telecomCreds?.senderId || settings.at_sender_id || '',
                admin_sms_phone: settings.admin_sms_phone || D.admin_sms_phone || '+254 758 922 915'
              }}
              hasEnvAtKey={telecomCreds?.apiKeySource === 'environment'}
              hasEnvAtUser={telecomCreds?.usernameSource === 'environment'}
              dbHasAtKey={telecomCreds?.apiKeySource === 'database'}
              dbHasAtUser={telecomCreds?.usernameSource === 'database'}
            />

            {/* INBOUND SMS TABLE */}
            <h4 style={{ fontSize: '16px', marginBottom: '12px' }}>Recent Inbound SMS Messages</h4>
            {!inboundSms.length ? (
              <p style={{ color: '#888', fontStyle: 'italic', marginBottom: '25px' }}>No inbound SMS messages yet.</p>
            ) : (
              <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Receiver</th>
                      <th>Message</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inboundSms.map(m => (
                      <tr key={m.id}>
                        <td><strong>{m.sender}</strong></td>
                        <td><code>{m.receiver}</code></td>
                        <td>{m.text}</td>
                        <td style={{ fontSize: '12px', color: '#666' }}>{m.created ? m.created.slice(0, 16) : '—'}</td>
                        <td>
                          <span style={{
                            background: m.status === 'replied' ? '#e2f0fb' : '#d4edda',
                            color: m.status === 'replied' ? '#004085' : '#155724',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            fontSize: '11px',
                            fontWeight: 700
                          }}>
                            {m.status ? m.status.toUpperCase() : 'RECEIVED'}
                          </span>
                        </td>
                        <td>
                          <details style={{ display: 'inline-block' }}>
                            <summary style={{ cursor: 'pointer', color: 'var(--medium-blue)', fontWeight: 600, fontSize: '12px' }}>
                              Reply
                            </summary>
                            <form action="/api/admin/action?action=replySMS" method="POST" data-admin-action="replySMS" data-reset-on-save="true" style={{ marginTop: '6px', display: 'grid', gap: '6px', background: 'var(--soft-bg)', padding: '10px', borderRadius: '4px' }}>
                              <input type="hidden" name="to" value={m.sender} />
                              <input type="hidden" name="sms_id" value={m.id} />
                              <input name="message" placeholder="Type SMS reply..." required style={{ padding: '6px', fontSize: '12px' }} />
                              <InlineActionButton
                                label="Send SMS"
                                pendingLabel="Sending..."
                                successLabel="✓ SMS Sent!"
                                className="button button-gold"
                                style={{ padding: '5px 10px', fontSize: '11px', width: 'fit-content' }}
                              />
                            </form>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          </AdminDashboardShell>
        </div>
      </div>
    </main>
  );
}
