'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import PublicFormEnhancer from '@/components/PublicFormEnhancer';

export default function ParentReviewModalButton({
  buttonLabel = 'Share a Parent Review',
  className = 'button button-tertiary'
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        style={{ padding: '10px 20px', fontSize: '13px', borderRadius: '999px' }}
      >
        <i className="fa-regular fa-comment-dots" /> {buttonLabel}
      </button>

      {mounted && open && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit a Parent or Guardian Review"
          onClick={() => setOpen(false)}
          className="pictorial-lightbox-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              color: 'var(--text-dark)',
              width: 'min(640px, 94vw)',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '14px',
              borderTop: '5px solid var(--gold-accent)',
              padding: '28px',
              boxShadow: '0 24px 60px rgba(0,0,0,0.4)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--primary-red)' }}>
                  SHARE YOUR PERSPECTIVE
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: '22px', color: 'var(--heading-ink)' }}>
                  Parent &amp; Community Review
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close review modal"
                style={{
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  color: 'var(--heading-ink)'
                }}
              >
                <i className="fa-solid fa-xmark" /> Close
              </button>
            </div>

            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '18px', lineHeight: 1.6 }}>
              Share how PAAV-Gitombo&apos;s CBC teaching, daily meals, clubs, or Pillars Program has impacted your family. Approved testimonials are published on our community page.
            </p>

            <PublicFormEnhancer />
            <form
              action="/api/public/submit?action=submitParentReview"
              method="POST"
              data-public-action="submitParentReview"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}
            >
              <div className="form-group">
                <label>Parent / Guardian Full Name *</label>
                <input name="parent_name" placeholder="e.g. Mrs. Grace Wambui" required />
              </div>
              <div className="form-group">
                <label>Learner&apos;s Name (Optional)</label>
                <input name="learner_name" placeholder="e.g. Samuel Njuguna" />
              </div>
              <div className="form-group">
                <label>School Level &amp; Grade *</label>
                <input name="grade_or_division" placeholder="e.g. Grade 5 Primary or Grade 8 JSS" required />
              </div>
              <div className="form-group">
                <label>Rating *</label>
                <select name="rating" defaultValue="5">
                  <option value="5">★★★★★ (5 Stars - Exceptional)</option>
                  <option value="4">★★★★☆ (4 Stars - Highly Satisfied)</option>
                  <option value="3">★★★☆☆ (3 Stars - Good)</option>
                  <option value="2">★★☆☆☆ (2 Stars - Fair)</option>
                  <option value="1">★☆☆☆☆ (1 Star - Needs Improvement)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input name="phone" placeholder="+254 7..." />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input name="email" type="email" placeholder="parent@example.com" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Your Review / Message *</label>
                <textarea
                  name="comment"
                  rows={3}
                  placeholder="Share your reflection on classroom learning, daily nutrition, clubs, or mentorship..."
                  required
                />
              </div>
              <input name="website" className="hp" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} />
              <button
                type="submit"
                className="button button-gold"
                style={{ gridColumn: '1 / -1', padding: '12px 18px', fontSize: '14px', borderRadius: '999px' }}
              >
                <i className="fa-solid fa-paper-plane" /> Submit Review for Publication
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
