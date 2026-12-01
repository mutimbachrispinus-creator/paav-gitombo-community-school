'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function QuickActionSpeedDial({
  whatsappUrl = 'https://wa.me/254758922915',
  pdfUrl = '/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf'
}) {
  const [open, setOpen] = useState(false);
  const [copiedMpesa, setCopiedMpesa] = useState(false);
  const pathname = usePathname() || '';

  // Hide inside staff/admin portals so editors remain unobstructed
  if (pathname.startsWith('/staff-portal') || pathname.startsWith('/hidden-admin') || pathname.startsWith('/admin')) {
    return null;
  }

  const copyPaybill = (e) => {
    e.preventDefault();
    navigator.clipboard?.writeText('644700');
    setCopiedMpesa(true);
    setTimeout(() => setCopiedMpesa(false), 2500);
  };

  return (
    <div className="paav-speed-dial" aria-label="PAAV Quick Actions">
      {open && (
        <div className="paav-speed-dial-menu" role="menu">
          <div className="paav-sd-header">
            <span>PAAV-GITOMBO QUICK HUB</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close quick hub"
              className="paav-sd-close"
            >
              &times;
            </button>
          </div>

          <Link href="/donate" className="paav-sd-item" onClick={() => setOpen(false)}>
            <span className="paav-sd-icon" style={{ background: '#890007', color: '#fff' }}>
              <i className="fa-solid fa-hand-holding-heart" />
            </span>
            <div>
              <strong>Donate &amp; Sponsor a Child</strong>
              <small>Senior School Campaign &amp; Giving</small>
            </div>
          </Link>

          <button type="button" onClick={copyPaybill} className="paav-sd-item paav-sd-btn">
            <span className="paav-sd-icon" style={{ background: '#16A34A', color: '#fff' }}>
              <i className="fa-solid fa-mobile-screen-button" />
            </span>
            <div>
              <strong>{copiedMpesa ? '✓ Copied Paybill 644700!' : 'Copy M-Pesa Paybill: 644700'}</strong>
              <small>Acc: 005003818401 (Tai Sacco)</small>
            </div>
          </button>

          <Link href="/facilities#virtual-campus-tour" className="paav-sd-item" onClick={() => setOpen(false)}>
            <span className="paav-sd-icon" style={{ background: '#F5941B', color: '#181C22' }}>
              <i className="fa-solid fa-compass" />
            </span>
            <div>
              <strong>Virtual Campus Explorer</strong>
              <small>Soma House, Labs &amp; 4K Farm</small>
            </div>
          </Link>

          <Link href="/admissions#visit" className="paav-sd-item" onClick={() => setOpen(false)}>
            <span className="paav-sd-icon" style={{ background: '#1E232A', color: '#fff' }}>
              <i className="fa-regular fa-calendar-check" />
            </span>
            <div>
              <strong>Book a Campus Visit</strong>
              <small>Visit Gitombo &apos;B&apos;, Kiambu County</small>
            </div>
          </Link>

          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="paav-sd-item"
            onClick={() => setOpen(false)}
          >
            <span className="paav-sd-icon" style={{ background: '#DC2626', color: '#fff' }}>
              <i className="fa-solid fa-file-pdf" />
            </span>
            <div>
              <strong>Read PAAV@10 Story (PDF)</strong>
              <small>24-Page Commemorative Report</small>
            </div>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="paav-sd-item"
            onClick={() => setOpen(false)}
          >
            <span className="paav-sd-icon" style={{ background: '#25D366', color: '#fff' }}>
              <i className="fa-brands fa-whatsapp" />
            </span>
            <div>
              <strong>Chat on WhatsApp</strong>
              <small>+254 758 922 915 (Instant Desk)</small>
            </div>
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`paav-speed-dial-trigger ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-label={open ? 'Close Quick Hub' : 'Open Quick Hub & M-Pesa Actions'}
        title="Quick Hub: Give, Visit Tour & PAAV@10 Report"
      >
        <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bolt'}`} />
        <span className="paav-sd-label">Quick Hub</span>
      </button>
    </div>
  );
}
