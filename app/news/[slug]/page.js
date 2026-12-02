import { notFound } from 'next/navigation';
import Link from 'next/link';
import Page from '@/components/Page';
import PhotoEngagementBar from '@/components/PhotoEngagementBar';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const [p] = await q('SELECT title FROM posts WHERE slug=?', [(await params).slug]);
  return { title: p ? p.title : 'Campus News Article' };
}

export default async function Post({ params }) {
  const [p] = await q('SELECT * FROM posts WHERE slug=?', [(await params).slug]);
  if (!p) notFound();

  return (
    <Page title={p.title} subtitle={p.category || 'CAMPUS NEWS'} image={p.image || '/images/campus/our-school-1.png'}>
      <div style={{ maxWidth: '850px', margin: '0 auto' }}>
        {p.image && (
          <div style={{ marginBottom: '22px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #dde2ec', background: '#ffffff' }}>
            <img src={p.image} alt={p.title} style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', display: 'block' }} />
            <PhotoEngagementBar
              photoKey={`news:${p.slug || p.id}`}
              image={p.image}
              title={p.title}
              caption={p.body ? p.body.slice(0, 220) : ''}
              category={p.category || 'Campus News'}
            />
          </div>
        )}
        <p style={{ fontSize: '14px', color: '#888', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fa-regular fa-calendar" /> Published: {p.created ? p.created.slice(0, 10) : '2026-11-01'}
        </p>
        <div style={{ fontSize: '18px', lineHeight: 1.8, color: '#333' }}>
          {p.body.split(/\n+/).map((t, i) => (
            <p key={i} style={{ marginBottom: '20px' }}>{t}</p>
          ))}
        </div>
        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #e0e0e0' }}>
          <Link href="/news" className="button button-tertiary">
            &larr; Back to All News
          </Link>
        </div>
      </div>
    </Page>
  );
}
