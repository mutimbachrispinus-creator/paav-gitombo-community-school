import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { q, qWrite, init } from '@/lib/db';
import { extractClientIp, checkPublicRateLimit } from '@/lib/admissions';
import { nowSqlTimestamp } from '@/lib/admissionsParser';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache'
};

const ALLOWED_ROLES = new Set([
  'Parent / Guardian',
  'Alumni',
  'Student',
  'Staff / Teacher',
  'Partner / Donor',
  'Community Member',
  'Visitor'
]);

let engagementTablesReady = false;
async function ensureEngagementTables() {
  await init();
  if (engagementTablesReady) return;
  try {
    await qWrite('CREATE TABLE IF NOT EXISTS photo_likes(photo_key TEXT PRIMARY KEY, likes_count INTEGER DEFAULT 0, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)');
    await qWrite('CREATE TABLE IF NOT EXISTS photo_comments(id INTEGER PRIMARY KEY AUTOINCREMENT, photo_key TEXT NOT NULL, photo_title TEXT DEFAULT "", author_name TEXT NOT NULL, author_role TEXT DEFAULT "Visitor", comment TEXT NOT NULL, status TEXT DEFAULT "published", created_at TEXT DEFAULT CURRENT_TIMESTAMP)');
    engagementTablesReady = true;
  } catch (err) {
    console.warn('[ensureEngagementTables Notice]:', err?.message);
  }
}

function revalidateAllPicPages() {
  try {
    revalidatePath('/');
    revalidatePath('/pictorial');
    revalidatePath('/gallery');
    revalidatePath('/about');
    revalidatePath('/facilities');
    revalidatePath('/co-curricular');
    revalidatePath('/news');
    revalidatePath('/alumni');
    revalidatePath('/leadership');
    revalidatePath('/student-life');
    revalidatePath('/s/[school]', 'page');
    revalidatePath('/s/[school]/gallery', 'page');
    revalidatePath('/staff-portal', 'page');
  } catch {}
}

export async function GET(req) {
  try {
    await ensureEngagementTables();
    const { searchParams } = new URL(req.url);
    const getAll = searchParams.get('all') === '1';

    if (getAll) {
      const [likeRows, commentRows] = await Promise.all([
        q('SELECT photo_key, likes_count FROM photo_likes'),
        q("SELECT id, photo_key, author_name, author_role, comment, created_at FROM photo_comments WHERE status='published' ORDER BY id DESC LIMIT 1000")
      ]);
      const likes = {};
      for (const lr of (likeRows || [])) {
        const k = String(lr.photo_key || '').trim();
        if (k) likes[k] = Math.max(0, Number(lr.likes_count || 0));
      }
      const comments = {};
      for (const cr of (commentRows || [])) {
        const k = String(cr.photo_key || '').trim();
        if (!k) continue;
        if (!comments[k]) comments[k] = [];
        comments[k].push({
          id: Number(cr.id),
          author_name: String(cr.author_name || 'Community Friend'),
          author_role: String(cr.author_role || 'Visitor'),
          comment: String(cr.comment || ''),
          created_at: String(cr.created_at || '')
        });
      }
      return NextResponse.json({ ok: true, likes, comments }, { headers: NO_STORE_HEADERS });
    }

    const photoKey = String(searchParams.get('photoKey') || '').trim().slice(0, 220);
    if (!photoKey) {
      return NextResponse.json({ ok: false, error: 'Missing photoKey' }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const [likeRows, commentRows] = await Promise.all([
      q('SELECT likes_count FROM photo_likes WHERE photo_key=?', [photoKey]),
      q(
        "SELECT id, author_name, author_role, comment, created_at FROM photo_comments WHERE photo_key=? AND status='published' ORDER BY id DESC LIMIT 100",
        [photoKey]
      )
    ]);

    const comments = (commentRows || []).map(c => ({
      id: Number(c.id),
      author_name: String(c.author_name || 'Community Friend'),
      author_role: String(c.author_role || 'Visitor'),
      comment: String(c.comment || ''),
      created_at: String(c.created_at || '')
    }));

    return NextResponse.json(
      {
        ok: true,
        photoKey,
        likes_count: Math.max(0, Number(likeRows?.[0]?.likes_count || 0)),
        comments_count: comments.length,
        comments
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error('[Pictorial Engage GET Error]:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to load engagement data.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req) {
  try {
    await ensureEngagementTables();
    const body = await req.json().catch(() => ({}));
    if (body?.website) {
      return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
    }

    const action = String(body?.action || '').trim().toLowerCase();
    const photoKey = String(body?.photoKey || '').trim().slice(0, 220);
    const photoTitle = String(body?.photoTitle || '').trim().slice(0, 180);

    if (!photoKey) {
      return NextResponse.json({ ok: false, error: 'Missing photo identifier.' }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const clientIp = extractClientIp(req.headers);

    if (action === 'like') {
      if (checkPublicRateLimit(`pictorial_like:${clientIp}`, 240, 10 * 60 * 1000)) {
        return NextResponse.json(
          { ok: false, error: 'Too many requests. Please slow down slightly.' },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }

      const delta = Number(body?.delta) < 0 ? -1 : 1;
      const initialCount = delta > 0 ? 1 : 0;
      const now = nowSqlTimestamp();

      await qWrite(
        `INSERT INTO photo_likes(photo_key, likes_count, updated_at)
         VALUES(?, ?, ?)
         ON CONFLICT(photo_key) DO UPDATE SET
           likes_count = MAX(0, photo_likes.likes_count + ?),
           updated_at = excluded.updated_at`,
        [photoKey, initialCount, now, delta]
      );

      const rows = await q('SELECT likes_count FROM photo_likes WHERE photo_key=?', [photoKey]);
      const likesCount = Math.max(0, Number(rows?.[0]?.likes_count || 0));

      revalidateAllPicPages();

      return NextResponse.json(
        {
          ok: true,
          photoKey,
          likes_count: likesCount
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (action === 'comment') {
      if (checkPublicRateLimit(`pictorial_comment:${clientIp}`, 40, 10 * 60 * 1000)) {
        return NextResponse.json(
          { ok: false, error: 'Too many comments posted in a short time. Please wait a few minutes.' },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }

      const authorName = String(body?.authorName || '').trim().replace(/\s+/g, ' ').slice(0, 80);
      const rawRole = String(body?.authorRole || 'Visitor').trim();
      const authorRole = ALLOWED_ROLES.has(rawRole) ? rawRole : 'Visitor';
      const commentText = String(body?.comment || '').trim().slice(0, 600);

      if (authorName.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Please enter your name (at least 2 characters).' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      if (commentText.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Please write a comment before posting.' },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const createdAt = nowSqlTimestamp();
      const ins = await qWrite(
        'INSERT INTO photo_comments(photo_key, photo_title, author_name, author_role, comment, status, created_at) VALUES(?, ?, ?, ?, ?, ?, ?)',
        [photoKey, photoTitle, authorName, authorRole, commentText, 'published', createdAt]
      );

      const commentRows = await q(
        "SELECT id, author_name, author_role, comment, created_at FROM photo_comments WHERE photo_key=? AND status='published' ORDER BY id DESC LIMIT 100",
        [photoKey]
      );

      const comments = (commentRows || []).map(c => ({
        id: Number(c.id),
        author_name: String(c.author_name || 'Community Friend'),
        author_role: String(c.author_role || 'Visitor'),
        comment: String(c.comment || ''),
        created_at: String(c.created_at || '')
      }));

      revalidateAllPicPages();

      return NextResponse.json(
        {
          ok: true,
          photoKey,
          insertedId: ins?.lastInsertRowid ? Number(ins.lastInsertRowid) : null,
          comments_count: comments.length,
          comments
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ ok: false, error: 'Unsupported pictorial action.' }, { status: 400, headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error('[Pictorial Engage POST Error]:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to save your response right now.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
