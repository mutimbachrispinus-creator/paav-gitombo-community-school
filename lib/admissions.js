import { q, qWrite, S, getSchool, schools } from '@/lib/db';
import { notify, sendEmail, sendSMS } from '@/lib/notify';
import { triggerDepartmentalAutoReply } from '@/lib/autoReply';
import { normalizeOfficialEmail } from '@/lib/domain';
import {
  nowSqlTimestamp,
  extractGradeFromText,
  inferSchoolIdFromText,
  parseInboundEmailRecord,
  parseInboundSmsRecord
} from '@/lib/admissionsParser.js';

const ipBuckets = new Map();

export function checkPublicRateLimit(ipKey, maxPerWindow = 40, windowMs = 10 * 60 * 1000) {
  const key = String(ipKey || '').trim();
  if (!key || key === 'x' || key === 'unknown') return false;
  const now = Date.now();
  const hits = (ipBuckets.get(key) || []).filter(t => now - t < windowMs);
  hits.push(now);
  ipBuckets.set(key, hits);
  return hits.length > maxPerWindow;
}

export function extractClientIp(headersObj) {
  if (!headersObj || typeof headersObj.get !== 'function') return '';
  const cfIp = headersObj.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const xff = headersObj.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const realIp = headersObj.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '';
}

export async function recordCampusVisit(raw = {}, { skipNotifications = false, source = 'website' } = {}) {
  const schoolParam = String(raw.school ?? raw.school_id ?? '').trim();
  let targetSchool = schoolParam && schoolParam !== '0' && schoolParam !== 'all' && schoolParam !== 'All Campuses' && schoolParam !== 'All Levels'
    ? await getSchool(schoolParam)
    : null;

  const name = String(raw.name || '').trim();
  const phone = String(raw.phone || '').trim();
  const email = String(raw.email || '').trim();
  const visitDate = String(raw.visit_date || raw.date || raw.preferred_date || '').trim() || new Date().toISOString().slice(0, 10);
  const guests = Math.max(1, Math.min(50, parseInt(raw.guests, 10) || 2));
  const grade = String(raw.grade || '').trim() || extractGradeFromText(raw.notes || '');
  const notes = String(raw.notes || '').trim();
  const status = String(raw.status || 'pending').trim() || 'pending';
  const created = nowSqlTimestamp();

  if (!targetSchool && grade) {
    const allSchools = await schools();
    const inferredId = inferSchoolIdFromText(grade, '', allSchools);
    if (inferredId) {
      targetSchool = allSchools.find(s => Number(s.id) === Number(inferredId)) || null;
    }
  }

  const schoolId = Number(targetSchool?.id) || 0;
  const schoolName = targetSchool?.name || 'PAAV-Gitombo Community School (Gitombo Campus)';

  const routeEmails = [
    'info@paav-gitomboschool.co.ke',
    'admissions@paav-gitomboschool.co.ke'
  ];
  if (targetSchool?.email && !routeEmails.includes(targetSchool.email)) {
    routeEmails.push(targetSchool.email);
  }

  const redirectTo = raw.from_division || (schoolParam && targetSchool && !String(raw.return_to || '').startsWith('/contact'))
    ? `/s/${targetSchool.slug}/visit?ok=1`
    : '/admissions?booked=1#visit';

  if (!name || (!phone && !email)) {
    return {
      ok: false,
      error: 'Visitor full name and phone number (or email) are required.',
      redirectTo
    };
  }

  const recentDup = await q(
    'SELECT id FROM visits WHERE lower(name)=lower(?) AND phone=? AND visit_date=? ORDER BY id DESC LIMIT 1',
    [name, phone, visitDate]
  );
  let visitId = null;

  if (recentDup && recentDup.length > 0 && source === 'website') {
    visitId = Number(recentDup[0].id);
  } else {
    const ins = await qWrite(
      'INSERT INTO visits(school_id, name, phone, email, visit_date, guests, grade, notes, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
      [schoolId, name, phone, email, visitDate, guests, grade, notes, source, '', status, created]
    );
    visitId = ins?.lastInsertRowid ? Number(ins.lastInsertRowid) : null;
  }

  try {
    const tourBody = [
      'Campus Tour Booking Details:',
      '',
      `Visitor Name: ${name}`,
      `Phone: ${phone || 'Not specified'}`,
      `Email: ${email || 'Not specified'}`,
      `Preferred Date: ${visitDate}`,
      `Guests: ${guests}`,
      `School Level: ${schoolName}`,
      `Prospective Grade: ${grade || 'Not specified'}`,
      ...(notes ? [`Special Requests / Notes: ${notes}`] : [])
    ].join('\n');

    for (const recipientEmail of routeEmails) {
      const emIns = await qWrite(
        'INSERT INTO inbound_emails(sender_name, sender_email, recipient, subject, body, status, created) VALUES(?,?,?,?,?,?,?)',
        [
          name,
          email || phone || 'tour-visitor@paav-gitomboschool.co.ke',
          recipientEmail,
          `[Campus Tour Booking] ${name} (${visitDate})`,
          tourBody,
          'received',
          created
        ]
      );
      if (visitId && emIns?.lastInsertRowid) {
        await qWrite('UPDATE visits SET source_ref=? WHERE id=?', [`inbound_email:${Number(emIns.lastInsertRowid)}`, visitId]);
      }
    }

    if (email && email.includes('@')) {
      try {
        await triggerDepartmentalAutoReply({
          senderName: name,
          senderEmail: email,
          recipientEmail: 'admissions@paav-gitomboschool.co.ke',
          subject: `Campus Visit Booking — ${schoolName}`,
          body: `Campus visit booking for ${name} (${guests} guests) on ${visitDate}.`
        });
      } catch (arErr) {
        console.warn('[Visit AutoReply Notice]:', arErr?.message);
      }
    }
  } catch (mailLogErr) {
    console.warn('[Visit Webmail Mirror Notice]:', mailLogErr?.message);
  }

  if (!skipNotifications) {
    try {
      await sendEmail({
        to: routeEmails,
        subject: `[${schoolName}] Campus Visit Booking: ${name} (${visitDate})`,
        text: `Campus Visit Booking Details:\n\nVisitor Name: ${name}\nPhone: ${phone}\nEmail: ${email || 'N/A'}\nPreferred Date: ${visitDate}\nGuests: ${guests}\nSchool Level: ${schoolName}\nStudent Grade: ${grade || 'Not specified'}${notes ? '\nSpecial Requests: ' + notes : ''}\n\nRouted to: ${routeEmails.join(', ')}`
      });

      if (email && email.includes('@')) {
        await sendEmail({
          to: email,
          subject: `PAAV-Gitombo Community School — Campus Visit Confirmation (${visitDate})`,
          text: `Dear ${name},\n\nThank you for scheduling a visit to PAAV-Gitombo Community School (${schoolName}) on ${visitDate}.\n\nOur administration team has received your visit request and will contact you via phone (${phone}) to confirm your arrival time and welcome you in Gitombo 'B', Kiambu County.\n\nWarm regards,\nAdministration & Admissions Desk\nPAAV-Gitombo Community School\nGitombo 'B', Kiambu County, Kenya\nHotline 24/7: +254 758 922 915\nEmail: info@paav-gitomboschool.co.ke\nWebsite: www.paav-gitomboschool.co.ke`
        });
      }

      const settings = await S();
      const rawAdminNumbers = String(settings.admin_sms_phone || process.env.ADMIN_SMS_PHONE || '+254758922915');
      const adminNumbers = rawAdminNumbers.split(/[,;\n]+/).map(n => n.trim()).filter(Boolean);
      const tourSms = `[Visit Booking] ${name} (${phone}) booked for ${schoolName} on ${visitDate} (${guests} guests, Grade: ${grade || 'N/A'})`;
      for (const num of adminNumbers) {
        try {
          await sendSMS({ to: num, message: tourSms });
        } catch (smsErr) {
          console.warn('[Admin Tour SMS Notice]:', smsErr?.message);
        }
      }

      if (phone) {
        try {
          await sendSMS({
            to: phone,
            message: `Dear ${name}, thank you for booking a visit to PAAV-Gitombo Community School on ${visitDate}. Our team will call you to confirm your visit.`
          });
        } catch (smsErr) {
          console.warn('[Parent Tour SMS Notice]:', smsErr?.message);
        }
      }
    } catch (err) {
      console.warn('[Visit Notification Notice]:', err?.message);
    }
  }

  return {
    ok: true,
    id: visitId,
    message: 'Campus visit booking recorded successfully!',
    redirectTo
  };
}

export async function recordAdmissionsEnquiry(raw = {}, { skipNotifications = false, source = 'website' } = {}) {
  const schoolParam = String(raw.school ?? raw.school_id ?? '').trim();
  let targetSchool = schoolParam && schoolParam !== '0' && schoolParam !== 'all' && schoolParam !== 'All Campuses' && schoolParam !== 'All Levels'
    ? await getSchool(schoolParam)
    : null;

  const name = String(raw.name || '').trim();
  const phone = String(raw.phone || '').trim();
  const email = String(raw.email || '').trim();
  const subject = String(raw.subject || '').trim();
  const message = String(raw.message || '').trim();
  const grade = String(raw.grade || '').trim() || extractGradeFromText(message);
  const status = String(raw.status || 'pending').trim() || 'pending';
  const created = nowSqlTimestamp();

  if (!targetSchool && (grade || message)) {
    const allSchools = await schools();
    const inferredId = inferSchoolIdFromText(`${grade} ${message} ${subject}`, '', allSchools);
    if (inferredId) {
      targetSchool = allSchools.find(s => Number(s.id) === Number(inferredId)) || null;
    }
  }

  const schoolId = Number(targetSchool?.id) || 0;
  const schoolName = targetSchool?.name || 'PAAV-Gitombo Community School';

  const routeEmails = [
    'info@paav-gitomboschool.co.ke',
    'admissions@paav-gitomboschool.co.ke'
  ];
  if (targetSchool?.email && !routeEmails.includes(targetSchool.email)) {
    routeEmails.push(targetSchool.email);
  }

  const redirectTo = raw.from_division || (schoolParam && targetSchool && !String(raw.return_to || '').startsWith('/contact'))
    ? `/s/${targetSchool.slug}/contact?ok=1`
    : String(raw.return_to || '').startsWith('/contact')
      ? '/contact?ok=1#enquire'
      : '/admissions?ok=1#enquire';

  if (!name || !message || (!phone && !email)) {
    return {
      ok: false,
      error: 'Full name, contact phone/email, and message are required.',
      redirectTo
    };
  }

  const recentDup = await q(
    'SELECT id FROM enquiries WHERE lower(name)=lower(?) AND phone=? AND message=? ORDER BY id DESC LIMIT 1',
    [name, phone, message]
  );
  let enquiryId = null;

  if (recentDup && recentDup.length > 0 && source === 'website') {
    enquiryId = Number(recentDup[0].id);
  } else {
    const ins = await qWrite(
      'INSERT INTO enquiries(school_id, name, phone, email, message, grade, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?)',
      [schoolId, name, phone, email, message, grade, source, '', status, created]
    );
    enquiryId = ins?.lastInsertRowid ? Number(ins.lastInsertRowid) : null;
  }

  try {
    const enqBody = [
      'Admissions & General Inquiry:',
      '',
      `Sender: ${name}`,
      `Phone: ${phone || 'Not specified'}`,
      `Email: ${email || 'Not specified'}`,
      `School Level: ${schoolName}`,
      ...(subject ? [`Subject: ${subject}`] : []),
      ...(grade ? [`Prospective Grade: ${grade}`] : []),
      '',
      'Message Details:',
      message
    ].join('\n');

    for (const recipientEmail of routeEmails) {
      const emIns = await qWrite(
        'INSERT INTO inbound_emails(sender_name, sender_email, recipient, subject, body, status, created) VALUES(?,?,?,?,?,?,?)',
        [
          name,
          email || phone || 'parent@paav-gitomboschool.co.ke',
          recipientEmail,
          `[Inquiry] ${name}: ${subject || schoolName}`,
          enqBody,
          'received',
          created
        ]
      );
      if (enquiryId && emIns?.lastInsertRowid) {
        await qWrite('UPDATE enquiries SET source_ref=? WHERE id=?', [`inbound_email:${Number(emIns.lastInsertRowid)}`, enquiryId]);
      }
    }

    if (email && email.includes('@')) {
      try {
        await triggerDepartmentalAutoReply({
          senderName: name,
          senderEmail: email,
          recipientEmail: 'info@paav-gitomboschool.co.ke',
          subject: `Inquiry — ${schoolName}`,
          body: message
        });
      } catch (arErr) {
        console.warn('[Enquiry AutoReply Notice]:', arErr?.message);
      }
    }
  } catch (mailLogErr) {
    console.warn('[Enquiry Webmail Mirror Notice]:', mailLogErr?.message);
  }

  if (!skipNotifications) {
    try {
      await sendEmail({
        to: routeEmails,
        subject: `[${schoolName}] Inquiry: ${name}${subject ? ' — ' + subject : ''}`,
        text: `Inquiry Details:\n\nSender: ${name}\nPhone: ${phone}\nEmail: ${email || 'N/A'}\nSchool Level: ${schoolName}${subject ? '\nSubject: ' + subject : ''}${grade ? '\nProspective Grade: ' + grade : ''}\n\nMessage:\n${message}\n\nRouted to: ${routeEmails.join(', ')}`
      });

      if (email && email.includes('@')) {
        await sendEmail({
          to: email,
          subject: `PAAV-Gitombo Community School — Inquiry Received (${subject || 'General Inquiry'})`,
          text: `Dear ${name},\n\nThank you for contacting PAAV-Gitombo Community School.\n\nWe have received your message regarding ${subject || schoolName}:\n\n"${message}"\n\nOur team is reviewing your inquiry and will get back to you shortly via ${phone ? 'phone (' + phone + ') or ' : ''}email.\n\nWarm regards,\nAdministration & Admissions Desk\nPAAV-Gitombo Community School\nGitombo 'B', Kiambu County, Kenya\nHotline 24/7: +254 758 922 915\nEmail: info@paav-gitomboschool.co.ke\nWebsite: www.paav-gitomboschool.co.ke`
        });
      }

      const settings = await S();
      const rawAdminNumbers = String(settings.admin_sms_phone || process.env.ADMIN_SMS_PHONE || '+254758922915');
      const adminNumbers = rawAdminNumbers.split(/[,;\n]+/).map(n => n.trim()).filter(Boolean);
      const enqMsgPreview = ((subject ? subject + ' - ' : '') + message).slice(0, 110);
      const enqSms = `[School Inquiry] From: ${name} (${phone}) for ${schoolName}: "${enqMsgPreview}"`;
      for (const num of adminNumbers) {
        try {
          await sendSMS({ to: num, message: enqSms });
        } catch (smsErr) {
          console.warn('[Admin Enquiry SMS Notice]:', smsErr?.message);
        }
      }

      if (phone) {
        try {
          await sendSMS({
            to: phone,
            message: `Dear ${name}, thank you for contacting PAAV-Gitombo Community School. Your message has been received and our team will reach out shortly.`
          });
        } catch (smsErr) {
          console.warn('[Parent Enquiry SMS Notice]:', smsErr?.message);
        }
      }
    } catch (err) {
      console.warn('[Enquiry Notification Notice]:', err?.message);
    }
  }

  return {
    ok: true,
    id: enquiryId,
    message: 'Inquiry submitted successfully!',
    redirectTo
  };
}

export async function recordDirectAdminSms(raw = {}) {
  const redirectTo = '/contact?sms_sent=1#admin-sms';
  const name = String(raw.name || 'Website Visitor').trim();
  const visitorPhone = String(raw.phone || '').trim();
  const message = String(raw.message || '').trim();
  const created = nowSqlTimestamp();

  if (!visitorPhone || !message) {
    return {
      ok: false,
      error: 'Phone number and message are required.',
      redirectTo
    };
  }

  const settings = await S();
  const rawAdminNumbers = String(settings.admin_sms_phone || process.env.ADMIN_SMS_PHONE || process.env.SCHOOL_PHONE || '+254758922915');
  const adminNumbers = rawAdminNumbers.split(/[,;\n]+/).map(n => n.trim()).filter(Boolean);

  let smsRowId = null;
  try {
    const smsIns = await qWrite(
      'INSERT INTO inbound_sms(sender, receiver, text, status, created) VALUES(?,?,?,?,?)',
      [visitorPhone, adminNumbers[0] || '+254758922915', `[PAAV Visitor SMS] ${name} (${visitorPhone}): ${message}`, 'received', created]
    );
    smsRowId = smsIns?.lastInsertRowid ? Number(smsIns.lastInsertRowid) : null;
  } catch (err) {
    console.warn('[Direct SMS DB Log Notice]:', err?.message);
  }

  try {
    await qWrite(
      'INSERT INTO comm_logs(type, direction, sender, recipient, content, status, created) VALUES(?,?,?,?,?,?,?)',
      ['sms', 'inbound', visitorPhone, adminNumbers.join(', '), message, 'received', created]
    );
  } catch {}

  try {
    const allSchools = await schools();
    const schoolId = inferSchoolIdFromText(message, '', allSchools);
    const grade = extractGradeFromText(message);
    const sourceRef = smsRowId ? `inbound_sms:${smsRowId}` : '';
    const asksForVisit = /\b(book\s+(?:a\s+|an\s+)?(?:campus\s+)?(?:visit|tour|interview(?:\s+slot)?)|schedule\s+(?:a\s+)?(?:visit|tour)|visit\s+(?:the\s+)?(?:school|campus))\b/i.test(message);

    if (asksForVisit) {
      await qWrite(
        'INSERT INTO visits(school_id, name, phone, email, visit_date, guests, grade, notes, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
        [schoolId, name, visitorPhone, '', 'To Confirm', 2, grade, message.slice(0, 260), 'direct_sms', sourceRef, 'pending', created]
      );
    } else {
      await qWrite(
        'INSERT INTO enquiries(school_id, name, phone, email, message, grade, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?)',
        [schoolId, name, visitorPhone, '', message, grade, 'direct_sms', sourceRef, 'pending', created]
      );
    }
  } catch (syncErr) {
    console.warn('[Direct SMS Admissions Sync Notice]:', syncErr?.message);
  }

  const smsBody = `[PAAV Visitor SMS] ${name} (${visitorPhone}): ${message}`;
  for (const num of adminNumbers) {
    try {
      await sendSMS({ to: num, message: smsBody });
    } catch (err) {
      console.warn('[Direct SMS Gateway Notice]:', err?.message);
    }
  }

  return {
    ok: true,
    message: 'Direct SMS dispatched to school administration!',
    redirectTo
  };
}

export async function recordJobApplication(raw = {}) {
  const redirectTo = '/careers?applied=1';
  const jobTitle = String(raw.job_title || 'General Application').trim();
  const name = String(raw.name || '').trim();
  const email = String(raw.email || '').trim();
  const phone = String(raw.phone || '').trim();
  const experience = String(raw.experience || '').trim();
  const coverLetter = String(raw.cover_letter || '').trim();
  const created = nowSqlTimestamp();

  if (!name || (!email && !phone)) {
    return { ok: false, error: 'Applicant name and contact details are required.', redirectTo };
  }

  await qWrite(
    'INSERT INTO job_applications(job_id, job_title, applicant_name, email, phone, experience, cover_letter, status, created) VALUES(?,?,?,?,?,?,?,"new",?)',
    [Number(raw.job_id) || 0, jobTitle, name, email, phone, experience, coverLetter, created]
  );

  const hrEmail = normalizeOfficialEmail(process.env.SCHOOL_EMAIL, 'info@paav-gitomboschool.co.ke');
  try {
    await qWrite(
      'INSERT INTO inbound_emails(sender_name, sender_email, recipient, subject, body, status, created) VALUES(?,?,?,?,?,?,?)',
      [name, email || phone, hrEmail, `[Career Application] ${jobTitle}: ${name}`, `Job Application for ${jobTitle}\n\nApplicant: ${name}\nEmail: ${email}\nPhone: ${phone}\nExperience: ${experience}\n\nCover Letter:\n${coverLetter}`, 'received', created]
    );
  } catch {}

  try {
    await notify({
      name,
      phone,
      email,
      to: Array.from(new Set([hrEmail, 'info@paav-gitomboschool.co.ke', 'admin@paav-gitomboschool.co.ke'])),
      subject: `[Career Application] ${jobTitle}: ${name}`,
      text: `Applicant: ${name}\nEmail: ${email}\nPhone: ${phone}\nPosition: ${jobTitle}\nExperience: ${experience}\nCover Letter:\n${coverLetter}`,
      sms: `Hi ${name}, PAAV-Gitombo Community School has received your application for ${jobTitle}. Thank you for your interest in serving with us!`
    });
  } catch (err) {
    console.warn('[Job Notification Notice]:', err?.message);
  }

  return { ok: true, message: 'Job application submitted successfully!', redirectTo };
}

export async function recordParentReview(raw = {}) {
  const redirectTo = '/?review_submitted=1#parent-reviews';
  const parentName = String(raw.parent_name || '').trim();
  const learnerName = String(raw.learner_name || '').trim();
  const grade = String(raw.grade_or_division || '').trim();
  const relationship = String(raw.relationship || 'Parent / Guardian').trim();
  const rating = Math.min(5, Math.max(1, Number(raw.rating) || 5));
  const comment = String(raw.comment || '').trim();
  const phone = String(raw.phone || '').trim();
  const email = String(raw.email || '').trim();
  const created = nowSqlTimestamp();

  if (!parentName || !comment || !grade) {
    return { ok: false, error: 'Parent name, level/grade, and review comment are required.', redirectTo };
  }

  await qWrite(
    'INSERT INTO parent_testimonials(parent_name, learner_name, grade_or_division, relationship, rating, comment, phone, email, status, created_at) VALUES(?,?,?,?,?,?,?,?,"pending",?)',
    [parentName, learnerName, grade, relationship, rating, comment, phone, email, created]
  );

  try {
    const settings = await S();
    const rawAdminNumbers = String(settings.admin_sms_phone || process.env.ADMIN_SMS_PHONE || '+254758922915');
    const adminNumbers = rawAdminNumbers.split(/[,;\n]+/).map(n => n.trim()).filter(Boolean);
    const alertSms = `[New Parent Review Pending] From: ${parentName} (${grade}): "${comment.slice(0, 80)}..." Pending admin approval in portal.`;
    for (const num of adminNumbers) {
      try {
        await sendSMS({ to: num, message: alertSms });
      } catch {}
    }
  } catch (err) {
    console.warn('[Review Alert Notice]:', err?.message);
  }

  return { ok: true, message: 'Thank you! Your review has been submitted for approval.', redirectTo };
}

export async function syncInboundEmailToAdmissions(row) {
  try {
    const allSchools = await schools();
    const parsed = parseInboundEmailRecord(row, allSchools);
    if (!parsed) return;
    if (parsed.visit) {
      const v = parsed.visit;
      const existing = v.source_ref ? await q('SELECT id FROM visits WHERE source_ref=? LIMIT 1', [v.source_ref]) : [];
      if (!existing.length) {
        await qWrite(
          'INSERT INTO visits(school_id, name, phone, email, visit_date, guests, grade, notes, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
          [v.school_id, v.name, v.phone, v.email, v.visit_date, v.guests, v.grade, v.notes, v.source, v.source_ref, v.status, v.created]
        );
      }
    }
    if (parsed.enquiry) {
      const e = parsed.enquiry;
      const existing = e.source_ref ? await q('SELECT id FROM enquiries WHERE source_ref=? LIMIT 1', [e.source_ref]) : [];
      if (!existing.length) {
        await qWrite(
          'INSERT INTO enquiries(school_id, name, phone, email, message, grade, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?)',
          [e.school_id, e.name, e.phone, e.email, e.message, e.grade, e.source, e.source_ref, e.status, e.created]
        );
      }
    }
  } catch (err) {
    console.warn('[syncInboundEmailToAdmissions Notice]:', err?.message);
  }
}

export async function syncInboundSmsToAdmissions(row) {
  try {
    const allSchools = await schools();
    const parsed = parseInboundSmsRecord(row, allSchools);
    if (!parsed) return;
    if (parsed.visit) {
      const v = parsed.visit;
      const existing = v.source_ref ? await q('SELECT id FROM visits WHERE source_ref=? LIMIT 1', [v.source_ref]) : [];
      if (!existing.length) {
        await qWrite(
          'INSERT INTO visits(school_id, name, phone, email, visit_date, guests, grade, notes, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
          [v.school_id, v.name, v.phone, v.email, v.visit_date, v.guests, v.grade, v.notes, v.source, v.source_ref, v.status, v.created]
        );
      }
    }
    if (parsed.enquiry) {
      const e = parsed.enquiry;
      const existing = e.source_ref ? await q('SELECT id FROM enquiries WHERE source_ref=? LIMIT 1', [e.source_ref]) : [];
      if (!existing.length) {
        await qWrite(
          'INSERT INTO enquiries(school_id, name, phone, email, message, grade, source, source_ref, status, created) VALUES(?,?,?,?,?,?,?,?,?,?)',
          [e.school_id, e.name, e.phone, e.email, e.message, e.grade, e.source, e.source_ref, e.status, e.created]
        );
      }
    }
  } catch (err) {
    console.warn('[syncInboundSmsToAdmissions Notice]:', err?.message);
  }
}
