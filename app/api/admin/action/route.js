import { NextResponse } from 'next/server';
import * as adminActions from '@/app/hidden-admin/actions';

export const dynamic = 'force-dynamic';

const ALLOWED_ACTIONS = new Set([
  'login',
  'quickAdminLogin',
  'verifyLoginOTP',
  'logout',
  'addSchool',
  'setSchoolAdmin',
  'setSchoolLocation',
  'setSchoolFeesLink',
  'saveSchool',
  'addVideo',
  'updateVideo',
  'delVideo',
  'addJob',
  'toggleJobStatus',
  'delJob',
  'updateApplicationStatus',
  'delApplication',
  'addVisitBooking',
  'updateVisitStatus',
  'delVisit',
  'addAdmissionsEnquiry',
  'updateEnquiryStatus',
  'delEnquiry',
  'addLeadershipMessage',
  'updateLeadershipMessage',
  'delLeadershipMessage',
  'addPost',
  'updatePost',
  'addHero',
  'updateHero',
  'addPhotos',
  'del',
  'testResend',
  'testAfricasTalking',
  'replySMS',
  'replyEmail',
  'addEmailAccount',
  'updateEmailAccount',
  'saveEmailAccountAutoReply',
  'delEmailAccount',
  'simulateInboundSMS',
  'simulateInboundEmail',
  'delInbound',
  'addQuickLink',
  'delQuickLink',
  'toggleQuickLink',
  'createAdminAccount',
  'deleteAdminAccount',
  'saveGlanceMetrics',
  'addSchoolLifePhoto',
  'updatePhoto',
  'delPhoto',
  'delPhotoComment',
  'updatePhotoCategory',
  'discardUnlinkedUpload',
  'saveAdminSmsSettings',
  'saveExamResult',
  'deleteExamResult',
  'addParentTestimonial',
  'approveTestimonial',
  'rejectTestimonial',
  'deleteTestimonial',
  'saveAlumniStory',
  'deleteAlumniStory',
  'saveLearnerTestimonial',
  'deleteLearnerTestimonial',
  'saveEvent',
  'deleteEvent',
  'toggleEvent',
  'sendWebmail',
  'saveAdminRecoveryProfile',
  'saveSocialMediaLinks',
  'saveSiteContent',
  'requestPasswordChangeOTP',
  'saveApiIntegrations',
  'verifyPasswordChangeOTP'
]);

export async function POST(req) {
  const { searchParams } = new URL(req.url);
  const contentType = String(req.headers.get('content-type') || '').toLowerCase();
  const acceptsJson = String(req.headers.get('accept') || '').toLowerCase().includes('application/json');

  let actionName = searchParams.get('action') || '';
  let fd = new FormData();

  try {
    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (body?.action) actionName = String(body.action);
      const fields = body?.fields || {};
      for (const [k, v] of Object.entries(fields)) {
        if (Array.isArray(v)) {
          for (const item of v) {
            if (item != null) fd.append(k, String(item));
          }
        } else if (v != null) {
          fd.append(k, String(v));
        }
      }
    } else {
      fd = await req.formData();
      if (!actionName) {
        actionName = String(fd.get('__action') || '');
      }
    }

    if (!actionName || !ALLOWED_ACTIONS.has(actionName) || typeof adminActions[actionName] !== 'function') {
      return NextResponse.json(
        { ok: false, error: `Unsupported portal action: ${actionName || 'missing'}` },
        { status: 400 }
      );
    }

    const result = await adminActions[actionName](fd);
    const payload = result && typeof result === 'object' ? result : { ok: true };

    if (!acceptsJson && !contentType.includes('application/json')) {
      const dest = new URL(payload.redirectTo || '/staff-portal', req.url);
      return NextResponse.redirect(dest, 303);
    }

    return NextResponse.json(payload, { status: payload.ok === false ? 400 : 200 });
  } catch (err) {
    console.error(`[Admin Action API Error: ${actionName}]:`, err);
    const status = err?.statusCode || 500;
    const rawMsg = String(err?.message || '').trim();
    const isServerFetchErr = /^(failed to fetch|fetch failed)$/i.test(rawMsg);
    const errorMsg = isServerFetchErr
      ? 'Database write could not reach Turso/LibSQL from the server. Check TURSO_URL, TURSO_TOKEN, and database status, then try again.'
      : (rawMsg || 'Portal operation could not be completed. Please try again.');
    return NextResponse.json(
      {
        ok: false,
        error: errorMsg
      },
      { status }
    );
  }
}
