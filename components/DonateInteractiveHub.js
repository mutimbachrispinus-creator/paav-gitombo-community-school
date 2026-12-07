'use client';

import { useState } from 'react';

export default function DonateInteractiveHub({
  partnerUrl,
  initialTarget = 15000000,
  initialRaised = 6850000,
  campaignFundTitle = 'PAAV Senior School Construction Fund',
  campaignGoalDesc = 'Goal: Construct 4 Senior Classrooms, Integrated Science Lab & STEM Workshop',
  taiPaybill = '644700',
  taiAccount = '005003818401',
  equityPaybill = '247247',
  equityAccount = '0721674622'
}) {
  // Copy state
  const [copiedKey, setCopiedKey] = useState(null);
  const [showMpesaGuide, setShowMpesaGuide] = useState(false);

  // Calculator state
  const [scholarTier, setScholarTier] = useState('day'); // 'day', 'sponsorship', 'full'
  const [duration, setDuration] = useState('term'); // 'month', 'term', 'year'
  const [childCount, setChildCount] = useState(1);

  // Pledge modal state
  const [showPledgeModal, setShowPledgeModal] = useState(false);
  const [pledgeSubmitted, setPledgeSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pricing matrix in KES
  const rates = {
    day: { month: 4000, term: 12000, year: 36000 },
    sponsorship: { month: 11700, term: 35000, year: 105000 },
    full: { month: 15000, term: 45000, year: 135000 }
  };

  const currentAmountKES = rates[scholarTier][duration] * childCount;
  const currentAmountUSD = Math.round(currentAmountKES / 130);

  // Copy helper
  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const percentage = Math.min(100, Math.round((initialRaised / initialTarget) * 100));

  return (
    <div className="donate-interactive-hub" style={{ margin: '35px 0' }}>

      {/* 1. CAPITAL CAMPAIGN PROGRESS TRACKER */}
      <div style={{
        background: 'linear-gradient(155deg, #FFFDF7 0%, #FDF2D6 100%)',
        border: '1.5px solid rgba(217, 155, 38, 0.68)',
        borderTop: '4px solid var(--gold-accent)',
        borderRadius: '16px',
        padding: '30px',
        boxShadow: '0 14px 36px rgba(181, 118, 18, 0.14)',
        marginBottom: '40px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', marginBottom: '18px' }}>
          <div>
            <span style={{
              background: 'rgba(137,0,7,0.08)',
              color: 'var(--primary-red)',
              fontSize: '12px',
              fontWeight: 800,
              padding: '4px 12px',
              borderRadius: '20px',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Capital Campaign Progress
            </span>
            <h3 style={{ margin: '8px 0 4px', fontSize: '24px', color: 'var(--text-dark)' }}>
              {campaignFundTitle}
            </h3>
            <p style={{ margin: 0, fontSize: '14.5px', color: 'var(--text-muted)' }}>
              {campaignGoalDesc}
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--primary-red)', lineHeight: 1 }}>
              KES {initialRaised.toLocaleString()}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Target: KES {initialTarget.toLocaleString()} &bull; <strong>{percentage}% Funded</strong>
            </div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div style={{
          width: '100%',
          height: '18px',
          background: '#f1f5f9',
          borderRadius: '10px',
          overflow: 'hidden',
          position: 'relative',
          marginBottom: '25px',
          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            width: `${percentage}%`,
            height: '100%',
            background: 'linear-gradient(90deg, var(--primary-red) 0%, var(--gold-accent) 100%)',
            borderRadius: '10px',
            transition: 'width 1s ease-in-out'
          }} />
        </div>

        {/* 4 PHASES BREAKDOWN */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #10B981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '13px' }}>Phase 1: Site &amp; Ground</strong>
              <span style={{ fontSize: '10.5px', background: '#ECFDF5', color: '#065F46', fontWeight: 800, padding: '2px 6px', borderRadius: '10px' }}>✓ COMPLETE</span>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: 0, lineHeight: 1.5 }}>
              Land preparation, architectural permits &amp; foundation ground-breaking.
            </p>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', borderLeft: '4px solid var(--gold-accent)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '13px' }}>Phase 2: Walling &amp; Classrooms</strong>
              <span style={{ fontSize: '10.5px', background: '#FEF3C7', color: '#92400E', fontWeight: 800, padding: '2px 6px', borderRadius: '10px' }}>IN PROGRESS</span>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: 0, lineHeight: 1.5 }}>
              4 permanent classrooms for Grades 10–12 learners in Gitombo &apos;B&apos;.
            </p>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #94A3B8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '13px' }}>Phase 3: Roofing &amp; Windows</strong>
              <span style={{ fontSize: '10.5px', background: '#F1F5F9', color: '#64748B', fontWeight: 800, padding: '2px 6px', borderRadius: '10px' }}>UPCOMING</span>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: 0, lineHeight: 1.5 }}>
              Heavy gauge stone-coated roofing sheets, glass casements, and doors.
            </p>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #94A3B8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '13px' }}>Phase 4: Science &amp; STEM Lab</strong>
              <span style={{ fontSize: '10.5px', background: '#F1F5F9', color: '#64748B', fontWeight: 800, padding: '2px 6px', borderRadius: '10px' }}>UPCOMING</span>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: 0, lineHeight: 1.5 }}>
              Integrated science gas &amp; water benches, microscopes, and ICT workstations.
            </p>
          </div>
        </div>
      </div>

      {/* 2. ONE-CLICK COPYABLE GIVING TILES WITH VISUAL VERIFICATION */}
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '22px', color: 'var(--text-dark)' }}>
              Quick One-Click Payment Details
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'var(--text-muted)' }}>
              Tap any number below to copy instantly to your clipboard — no typing errors.
            </p>
          </div>

          <button
            onClick={() => setShowMpesaGuide(!showMpesaGuide)}
            className="button"
            style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              padding: '8px 16px',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--primary-red)',
              cursor: 'pointer',
              borderRadius: '6px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <i className={`fa-solid ${showMpesaGuide ? 'fa-chevron-up' : 'fa-mobile-screen-button'}`} />
            {showMpesaGuide ? 'Hide M-Pesa Step-by-Step Guide' : 'View M-Pesa Step-by-Step Guide'}
          </button>
        </div>

        {/* STEP-BY-STEP MPESA GUIDE ACCORDION */}
        {showMpesaGuide && (
          <div style={{
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '20px',
            animation: 'fadeIn 0.3s ease'
          }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#166534', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="fa-solid fa-circle-info" /> How to Pay via Safaricom M-Pesa:
            </h4>
            <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', color: '#14532D', lineHeight: 1.8 }}>
              <li>Open your <strong>M-PESA Menu</strong> (or <strong>M-PESA App</strong>).</li>
              <li>Select <strong>Lipa na M-PESA</strong> &rarr; Select <strong>Paybill</strong>.</li>
              <li>Enter Business No.: <strong>{taiPaybill}</strong> (Tai Sacco) &bull; <em>or</em> <strong>{equityPaybill}</strong> (Equity Bank).</li>
              <li>Enter Account No.: <strong>{taiAccount}</strong> (for Tai Sacco) &bull; <em>or</em> <strong>{equityAccount}</strong> (for Equity Bank).</li>
              <li>Enter the Amount you wish to donate.</li>
              <li>Enter your M-PESA PIN and press <strong>Send</strong>.</li>
              <li>You will receive an official Safaricom confirmation SMS acknowledging payment to <em>PAAV Gitombo Community School</em>.</li>
            </ol>
          </div>
        )}

        {/* QUICK COPY CARDS GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          
          {/* TAI SACCO CARD */}
          <div style={{
            background: 'linear-gradient(155deg, #FFFDF7 0%, #FDF2D6 100%)',
            border: '1.5px solid rgba(217, 155, 38, 0.68)',
            borderTop: '4px solid var(--gold-accent)',
            borderRadius: '14px',
            padding: '24px',
            position: 'relative',
            boxShadow: '0 10px 26px rgba(181, 118, 18, 0.12)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                <strong style={{ fontSize: '16px', color: 'var(--text-dark)' }}>Tai Sacco &bull; M-Pesa</strong>
              </div>
              <span style={{ fontSize: '11px', color: '#15803d', background: '#dcfce7', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                Instant Mobile Money
              </span>
            </div>

            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 14px', borderRadius: '6px' }}>
                <div>
                  <small style={{ color: '#64748b', display: 'block', fontSize: '11.5px' }}>Business No. (Paybill)</small>
                  <strong style={{ fontSize: '18px', color: 'var(--primary-red)', letterSpacing: '1px' }}>{taiPaybill}</strong>
                </div>
                <button
                  onClick={() => handleCopy(taiPaybill, 'tai_paybill')}
                  style={{
                    background: copiedKey === 'tai_paybill' ? '#16a34a' : '#ffffff',
                    color: copiedKey === 'tai_paybill' ? '#ffffff' : '#334155',
                    border: '1px solid #cbd5e1',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {copiedKey === 'tai_paybill' ? '✓ Copied!' : 'Copy Paybill'}
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 14px', borderRadius: '6px' }}>
                <div>
                  <small style={{ color: '#64748b', display: 'block', fontSize: '11.5px' }}>Account No.</small>
                  <strong style={{ fontSize: '16px', color: '#1e293b', letterSpacing: '0.5px' }}>{taiAccount}</strong>
                </div>
                <button
                  onClick={() => handleCopy(taiAccount, 'tai_account')}
                  style={{
                    background: copiedKey === 'tai_account' ? '#16a34a' : '#ffffff',
                    color: copiedKey === 'tai_account' ? '#ffffff' : '#334155',
                    border: '1px solid #cbd5e1',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {copiedKey === 'tai_account' ? '✓ Copied!' : 'Copy Account'}
                </button>
              </div>
            </div>
          </div>

          {/* EQUITY BANK CARD */}
          <div style={{
            background: 'linear-gradient(155deg, #FFFDF7 0%, #FDF2D6 100%)',
            border: '1.5px solid rgba(217, 155, 38, 0.68)',
            borderTop: '4px solid var(--gold-accent)',
            borderRadius: '14px',
            padding: '24px',
            position: 'relative',
            boxShadow: '0 10px 26px rgba(181, 118, 18, 0.12)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#dc2626', display: 'inline-block' }} />
                <strong style={{ fontSize: '16px', color: 'var(--text-dark)' }}>Equity Bank &bull; Paybill</strong>
              </div>
              <span style={{ fontSize: '11px', color: '#991b1b', background: '#fee2e2', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                Bank / Wire / Paybill
              </span>
            </div>

            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 14px', borderRadius: '6px' }}>
                <div>
                  <small style={{ color: '#64748b', display: 'block', fontSize: '11.5px' }}>Business No. (Paybill)</small>
                  <strong style={{ fontSize: '18px', color: 'var(--primary-red)', letterSpacing: '1px' }}>{equityPaybill}</strong>
                </div>
                <button
                  onClick={() => handleCopy(equityPaybill, 'equity_paybill')}
                  style={{
                    background: copiedKey === 'equity_paybill' ? '#16a34a' : '#ffffff',
                    color: copiedKey === 'equity_paybill' ? '#ffffff' : '#334155',
                    border: '1px solid #cbd5e1',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {copiedKey === 'equity_paybill' ? '✓ Copied!' : 'Copy Paybill'}
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 14px', borderRadius: '6px' }}>
                <div>
                  <small style={{ color: '#64748b', display: 'block', fontSize: '11.5px' }}>Account No.</small>
                  <strong style={{ fontSize: '16px', color: '#1e293b', letterSpacing: '0.5px' }}>{equityAccount}</strong>
                </div>
                <button
                  onClick={() => handleCopy(equityAccount, 'equity_account')}
                  style={{
                    background: copiedKey === 'equity_account' ? '#16a34a' : '#ffffff',
                    color: copiedKey === 'equity_account' ? '#ffffff' : '#334155',
                    border: '1px solid #cbd5e1',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {copiedKey === 'equity_account' ? '✓ Copied!' : 'Copy Account'}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. INTERACTIVE CHILD SPONSORSHIP CALCULATOR & IMPACT SIMULATOR */}
      <div style={{
        background: 'linear-gradient(135deg, #181C22 0%, #2B303A 100%)',
        color: '#ffffff',
        borderRadius: '12px',
        padding: '36px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
        marginBottom: '45px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '25px' }}>
          <div>
            <span style={{
              background: 'var(--gold-accent)',
              color: '#ffffff',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '11.5px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'inline-block',
              marginBottom: '10px'
            }}>
              Interactive Sponsorship Calculator
            </span>
            <h3 style={{ color: '#ffffff', margin: 0, fontSize: '26px' }}>
              Calculate Your Impact on a Child&apos;s Destiny
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14.5px', margin: '6px 0 0' }}>
              See exactly what your contribution provides for vulnerable learners in Gitombo.
            </p>
          </div>

          {/* CALCULATED TOTAL HERO DISPLAY */}
          <div style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '10px',
            padding: '16px 24px',
            textAlign: 'right'
          }}>
            <small style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', display: 'block' }}>
              Total Sponsorship Contribution
            </small>
            <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--gold-accent)', margin: '4px 0' }}>
              KES {currentAmountKES.toLocaleString()}
            </div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)' }}>
              &asymp; <strong>${currentAmountUSD} USD</strong> &bull; for {childCount} {childCount === 1 ? 'scholar' : 'scholars'}
            </div>
          </div>
        </div>

        {/* CONTROLS GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '25px' }}>
          
          {/* SCHOLAR LEVEL SELECTION */}
          <div>
            <label style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.9)', display: 'block', marginBottom: '8px' }}>
              1. Choose Scholar Program
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { id: 'day', label: 'Primary / Junior Day Scholar (Meals & Books)', sub: 'KES 12,000 / term' },
                { id: 'sponsorship', label: 'High School / College Sponsorship (100% Fees)', sub: 'KES 35,000 / term' },
                { id: 'full', label: 'Full Scholar + Senior School Building Share', sub: 'KES 45,000 / term' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScholarTier(opt.id)}
                  style={{
                    background: scholarTier === opt.id ? 'var(--primary-red)' : 'rgba(255,255,255,0.06)',
                    color: '#ffffff',
                    border: scholarTier === opt.id ? '2px solid var(--gold-accent)' : '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '6px',
                    padding: '10px 14px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{opt.label}</div>
                  <small style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11.5px' }}>{opt.sub}</small>
                </button>
              ))}
            </div>
          </div>

          {/* DURATION SELECTION */}
          <div>
            <label style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.9)', display: 'block', marginBottom: '8px' }}>
              2. Commitment Period
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { id: 'month', label: '1 Month' },
                { id: 'term', label: '1 Term (3 Mo)' },
                { id: 'year', label: 'Full Year' }
              ].map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDuration(d.id)}
                  style={{
                    background: duration === d.id ? 'var(--gold-accent)' : 'rgba(255,255,255,0.06)',
                    color: duration === d.id ? '#181C22' : '#ffffff',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '6px',
                    padding: '12px 8px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    textAlign: 'center'
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>

            {/* SCHOLAR COUNT SLIDER */}
            <div style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>
                  3. Number of Scholars
                </label>
                <strong style={{ color: 'var(--gold-accent)', fontSize: '15px' }}>
                  {childCount} {childCount === 1 ? 'Child' : 'Children'}
                </strong>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={childCount}
                onChange={e => setChildCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--gold-accent)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                <span>1 child</span>
                <span>5 children</span>
                <span>10 children</span>
              </div>
            </div>
          </div>

          {/* TANGIBLE IMPACT SUMMARY */}
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '18px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: 'var(--gold-accent)' }}>
              <i className="fa-solid fa-gift" style={{ marginRight: '6px' }} /> Tangible Scholar Impact:
            </h4>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.7 }}>
              <li><strong>{childCount * (duration === 'month' ? 45 : duration === 'term' ? 180 : 540)} hot nutritious meals</strong> prepared daily.</li>
              <li>Continuous access to <strong>CBC curriculum textbooks &amp; science apparatus</strong>.</li>
              {scholarTier !== 'day' && (
                <li>100% secondary or college sponsorship for a <strong>Gitombo graduate</strong>.</li>
              )}
              {scholarTier === 'full' && (
                <li>Complete school uniform tailored by <strong>grandmothers Rachel &amp; Miriam</strong>.</li>
              )}
              <li>Weekly discipleship in <strong>Youth With A Destiny (YWAD)</strong> and life skills mentoring.</li>
            </ul>

            <div style={{ marginTop: '18px' }}>
              <button
                type="button"
                onClick={() => setShowPledgeModal(true)}
                className="button button-gold"
                style={{ width: '100%', padding: '12px', fontSize: '14px', fontWeight: 800, textAlign: 'center', cursor: 'pointer' }}
              >
                <i className="fa-solid fa-heart" style={{ marginRight: '8px' }} /> Pledge This Sponsorship Now &rarr;
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* PLEDGE SPONSORSHIP MODAL */}
      {showPledgeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            maxWidth: '520px',
            width: '100%',
            padding: '30px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            position: 'relative'
          }}>
            <button
              onClick={() => { setShowPledgeModal(false); setPledgeSubmitted(false); }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: 0,
                fontSize: '20px',
                cursor: 'pointer',
                color: '#64748b'
              }}
            >
              &times;
            </button>

            {!pledgeSubmitted ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'rgba(137,0,7,0.1)',
                    color: 'var(--primary-red)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px'
                  }}>
                    <i className="fa-solid fa-hand-holding-heart" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--text-dark)' }}>Confirm Sponsorship Pledge</h3>
                    <small style={{ color: 'var(--text-muted)' }}>PAAV-Gitombo Scholar Benevolence Desk</small>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
                    <span>Pledged Package:</span>
                    <strong style={{ color: '#0f172a' }}>{childCount} &times; {scholarTier.toUpperCase()} ({duration})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: 'var(--primary-red)', fontWeight: 800, marginTop: '4px' }}>
                    <span>Amount:</span>
                    <span>KES {currentAmountKES.toLocaleString()} (~${currentAmountUSD} USD)</span>
                  </div>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setIsSubmitting(true);
                    const fd = new FormData(e.target);
                    fd.append('grade', `Sponsorship: ${childCount} Child (${scholarTier}/${duration}) - KES ${currentAmountKES}`);
                    try {
                      await fetch('/api/public/submit?action=enquire', {
                        method: 'POST',
                        body: fd
                      });
                      setPledgeSubmitted(true);
                    } catch {
                      setPledgeSubmitted(true);
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  style={{ display: 'grid', gap: '12px' }}
                >
                  <div>
                    <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>Your Full Name *</label>
                    <input name="name" required placeholder="e.g. Dr. Grace Ndung'u" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }} />
                  </div>

                  <div>
                    <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>Phone / WhatsApp Number *</label>
                    <input name="phone" required placeholder="+254 722 000 000" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }} />
                  </div>

                  <div>
                    <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>Email Address *</label>
                    <input name="email" type="email" required placeholder="grace@example.com" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }} />
                  </div>

                  <div>
                    <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>Optional Notes / Child Preference</label>
                    <textarea name="message" rows="2" placeholder="e.g. I would love to support an ECDE learner or Junior School girl..." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }} />
                  </div>

                  <input name="website" className="hp" tabIndex="-1" autoComplete="off" style={{ display: 'none' }} />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="button button-gold"
                    style={{ width: '100%', padding: '12px', fontSize: '15px', fontWeight: 800, cursor: 'pointer', marginTop: '6px' }}
                  >
                    {isSubmitting ? 'Recording Pledge...' : 'Submit Pledge to Admissions Secretariat →'}
                  </button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '15px 0' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: '#ECFDF5',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px',
                  margin: '0 auto 16px'
                }}>
                  <i className="fa-solid fa-check" />
                </div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '22px', color: 'var(--text-dark)' }}>Pledge Received With Gratitude!</h3>
                <p style={{ fontSize: '14.5px', color: '#64748b', lineHeight: 1.6, marginBottom: '20px' }}>
                  Thank you for standing with the children of Gitombo. Our secretariat will contact you with learner allocation details and official receipts.
                </p>
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '6px', marginBottom: '20px', fontSize: '13px', color: '#334155' }}>
                  To complete your payment now, send M-Pesa to Tai Sacco Paybill <strong>644700</strong>, Account <strong>005003818401</strong>.
                </div>
                <button
                  type="button"
                  onClick={() => { setShowPledgeModal(false); setPledgeSubmitted(false); }}
                  className="btn-primary"
                  style={{ padding: '10px 24px', cursor: 'pointer' }}
                >
                  Close Window
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
