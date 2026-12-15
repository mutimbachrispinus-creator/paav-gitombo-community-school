import { q } from './db.js';
import { sendEmail } from './notify.js';
import {
  isInternalSchoolEmail,
  normalizeOfficialEmail,
  sanitizeOfficialText
} from './domain.js';

export function extractCleanEmail(raw) {
  if (!raw) return '';
  const str = Array.isArray(raw) ? raw[0] : String(raw);
  const match = str.match(/<([^>]+)>/);
  if (match && match[1]) {
    return match[1].trim().toLowerCase();
  }
  return str.replace(/["']/g, '').trim().toLowerCase();
}

export function shouldSkipAutoReply({ senderEmail, subject = '' }) {
  if (!senderEmail || !senderEmail.includes('@')) return true;

  const emailLower = senderEmail.toLowerCase().trim();
  const subjectLower = subject.toLowerCase().trim();

  if (isInternalSchoolEmail(emailLower)) {
    return true;
  }

  const blockedPatterns = [
    'no-reply',
    'noreply',
    'mailer-daemon',
    'mail-daemon',
    'postmaster',
    'bounce',
    'notification',
    'notifications@',
    'resend.dev',
    'onboarding@resend.dev',
    'daemon@',
    'system@',
    'automated@'
  ];

  if (blockedPatterns.some(pattern => emailLower.includes(pattern))) {
    return true;
  }

  if (
    subjectLower.startsWith('auto-reply:') ||
    subjectLower.startsWith('automatic reply:') ||
    subjectLower.startsWith('out of office') ||
    subjectLower.startsWith('undelivered mail') ||
    subjectLower.startsWith('delivery status notification')
  ) {
    return true;
  }

  return false;
}

export const DEPARTMENT_AUTO_REPLIES = {
  admissions: {
    department: 'Admissions & Community Enrollment Desk',
    title: 'Admissions & Enrollment Desk',
    subject: 'Acknowledgment: Admissions Inquiry Received — PAAV-Gitombo Community School',
    badge: 'ADMISSIONS & LEARNER SUPPORT',
    defaultMessage: `Thank you for reaching out to PAAV-Gitombo Community School in Gitombo 'B', Kiambu County. We have received your inquiry and our team is reviewing your message.

We offer Christ-centered Competency-Based Curriculum (CBC) education across:
• ECDE Level (Playgroup, Pre-Primary 1 & Pre-Primary 2)
• Primary School Level (Lower Primary Grades 1–3 & Upper Primary Grades 4–6, KPSEA)
• Junior School Level (Grades 7, 8, and 9, KJSEA)
• High School & College Sponsorship Program & Senior School Initiative

A member of our team will contact you promptly during open hours (Mon – Fri: 8:00 AM – 6:00 PM) or via our 24/7 hotline (+254 758 922 915).`
  },

  info: {
    department: 'General Inquiries & Partnership Desk',
    title: 'PAAV-Gitombo Information Desk',
    subject: 'Acknowledgment: Message Received — PAAV-Gitombo Community School',
    badge: 'GENERAL INQUIRIES & PARTNERSHIPS',
    defaultMessage: `Thank you for contacting PAAV-Gitombo Community School! Whether you are a parent seeking admission details, a teacher looking to join our team, or a friend of PAAV and Hope Gitombo supporting our mission, our doors are always open.

Our offices in Gitombo 'B', Kiambu County are open Monday – Friday from 8:00 AM to 6:00 PM, and our 24/7 hotline is reachable at +254 758 922 915.`
  },

  support: {
    department: 'Support & Family Assistance Desk',
    title: 'Support Desk',
    subject: 'Acknowledgment: Support Request Received — PAAV-Gitombo Community School',
    badge: 'SUPPORT & FAMILY ASSISTANCE',
    defaultMessage: `Thank you for contacting the PAAV-Gitombo Community School Support Desk.

We have received your support inquiry and our team is reviewing it. A coordinator will reach out to you promptly during open hours (Mon – Fri: 8:00 AM – 6:00 PM) or via our 24/7 hotline (+254 758 922 915).`
  },

  careers: {
    department: 'Staff Recruitment & Ministry Team',
    title: 'Careers & Recruitment Desk',
    subject: 'Acknowledgment: Application Received — PAAV-Gitombo Community School',
    badge: 'STAFF & FACULTY RECRUITMENT',
    defaultMessage: `Thank you for your interest in serving at PAAV-Gitombo Community School.

We have logged your application with our leadership team. Shortlisted candidates who share our passion for Christ-centered CBC excellence and holistic child mentorship will be contacted directly.`
  },

  finance: {
    department: 'Stewardship, Sponsorship & Giving Desk',
    title: 'Stewardship & Donations Office',
    subject: 'Acknowledgment: Giving & Sponsorship Inquiry — PAAV-Gitombo Community School',
    badge: 'STEWARDSHIP & DONOR RELATIONS',
    defaultMessage: `Thank you for partnering with PAAV-Gitombo Community School to transform Gitombo one child and one family at a time!

Official local giving channels:
• Tai Sacco (Lipa na M-Pesa): Paybill 644700 | Account 005003818401
• Equity Bank: Paybill 247247 | Account 0721674622 (PAAV-GITOMBO)
• International Donors (via Hope Gitombo): https://www.coloradogives.org/donate/Paav-gitombo

Our stewardship team will follow up promptly with official acknowledgment.`
  },

  admin: {
    department: 'School Administration & Director’s Office',
    title: 'Central Administration',
    subject: 'Acknowledgment: Correspondence Received — PAAV-Gitombo Community School',
    badge: 'CENTRAL ADMINISTRATION',
    defaultMessage: `Thank you for contacting PAAV-Gitombo Community School Administration.

Your message has been logged and assigned to the appropriate coordinator for prompt attention.`
  }
};

export async function resolveAutoReplyConfig(rawRecipient) {
  const cleanRecipient = normalizeOfficialEmail(extractCleanEmail(rawRecipient), 'info@paav-gitomboschool.co.ke');
  const prefix = cleanRecipient.split('@')[0].toLowerCase().trim();

  let dbAccount = null;
  try {
    const rows = await q('SELECT * FROM email_accounts WHERE lower(email) = ? AND is_active = 1', [cleanRecipient]);
    if (rows && rows.length > 0) {
      dbAccount = rows[0];
    }
  } catch (err) {
    console.warn('[AutoReply DB Check Warning]:', err?.message);
  }

  const matchedKey = Object.keys(DEPARTMENT_AUTO_REPLIES).find(k => prefix.includes(k)) || 'info';
  const template = DEPARTMENT_AUTO_REPLIES[matchedKey] || DEPARTMENT_AUTO_REPLIES.info;

  const departmentName = dbAccount?.department || template.department;
  const displayName = dbAccount?.display_name || template.title;
  const badge = template.badge;
  const forwardTo = dbAccount?.forward_to || '';

  const customReply = sanitizeOfficialText(dbAccount?.auto_reply?.trim() || '');
  const autoReplyText = (customReply && customReply.length > 5) ? customReply : template.defaultMessage;
  const subjectPrefix = template.subject;

  return {
    email: normalizeOfficialEmail(dbAccount?.email || cleanRecipient, 'info@paav-gitomboschool.co.ke'),
    department: departmentName,
    displayName,
    badge,
    forwardTo: sanitizeOfficialText(forwardTo),
    autoReplyText,
    subjectPrefix
  };
}

export function buildAutoReplyHtml({
  senderName = 'Friend / Parent',
  departmentName,
  badge,
  originalSubject = 'Inquiry',
  messageText
}) {
  const paragraphs = String(messageText || '')
    .split('\n\n')
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => {
      if (p.includes('\n•') || p.startsWith('•')) {
        const items = p.split('\n').filter(Boolean).map(li => `<li style="margin-bottom: 6px;">${li.replace(/^[•\-\*]\s*/, '')}</li>`).join('');
        return `<ul style="margin: 12px 0 16px 20px; padding: 0; color: #334155; font-size: 14px; line-height: 1.6;">${items}</ul>`;
      }
      return `<p style="margin: 0 0 14px 0; color: #334155; font-size: 14.5px; line-height: 1.65;">${p.replace(/\n/g, '<br/>')}</p>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PAAV-Gitombo Community School Official Acknowledgment</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; padding: 30px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 620px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 18px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          <tr>
            <td style="background: linear-gradient(135deg, #890007 0%, #3b0003 100%); padding: 26px 30px; text-align: center; border-bottom: 3px solid #f5941b;">
              <img src="https://www.paav-gitomboschool.co.ke/logo.png" alt="PAAV-Gitombo Community School" width="68" style="display: block; margin: 0 auto 10px auto; max-width: 68px; height: auto;" />
              <h1 style="margin: 0; color: #ffffff; font-size: 19px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;">
                PAAV-GITOMBO COMMUNITY SCHOOL
              </h1>
              <p style="margin: 4px 0 0 0; color: #f5941b; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;">
                MORE THAN ACADEMICS &bull; EST. 2014
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #1E232A; padding: 8px 30px; text-align: center;">
              <span style="color: #f5941b; font-size: 11.5px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase;">
                ${badge}
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px 30px 24px 30px;">
              <p style="margin: 0 0 16px 0; font-size: 15px; font-weight: 700; color: #1E232A;">
                Dear ${senderName || 'Friend / Parent'},
              </p>
              ${paragraphs}
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 24px 0 20px 0; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 18px 20px;">
                <tr>
                  <td style="font-size: 12.5px; color: #475569; line-height: 1.8;">
                    <strong>Hotline 24/7:</strong> <a href="tel:+254758922915" style="color: #890007; text-decoration: none; font-weight: 700;">+254 758 922 915</a><br/>
                    <strong>WhatsApp:</strong> <a href="https://wa.me/254758922915" style="color: #15803d; text-decoration: none; font-weight: 700;">+254 758 922 915</a><br/>
                    <strong>Location:</strong> Gitombo ‘B’, Kiambu County, Kenya<br/>
                    <strong>Website:</strong> <a href="https://www.paav-gitomboschool.co.ke" style="color: #890007; font-weight: 700;">www.paav-gitomboschool.co.ke</a> &bull; Partner: <a href="https://www.hopegitombo.org" style="color: #890007; font-weight: 700;">hopegitombo.org</a>
                  </td>
                </tr>
              </table>
              <p style="margin: 20px 0 0 0; font-size: 13.5px; color: #1E232A;">
                Blessings &amp; warm regards,<br/>
                <strong>${departmentName}</strong><br/>
                PAAV-Gitombo Community School
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 30px; text-align: center;">
              <p style="margin: 0; font-size: 11.5px; color: #94a3b8; line-height: 1.5;">
                Automated confirmation regarding <em>"${originalSubject}"</em>.<br/>
                &copy; ${new Date().getFullYear()} PAAV-Gitombo Community School &bull; Gitombo ‘B’, Kiambu County, Kenya.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function triggerDepartmentalAutoReply({
  senderName,
  senderEmail,
  recipientEmail,
  subject = 'Inquiry',
  body = ''
}) {
  const cleanSender = extractCleanEmail(senderEmail);
  const cleanRecipient = extractCleanEmail(recipientEmail);

  if (shouldSkipAutoReply({ senderEmail: cleanSender, subject })) {
    return { skipped: true, reason: 'Anti-loop or automated sender check' };
  }

  const config = await resolveAutoReplyConfig(cleanRecipient);
  const replySubject = subject.startsWith('Re:')
    ? subject
    : `Re: ${subject} — ${config.displayName}`;

  const html = buildAutoReplyHtml({
    senderName: senderName || 'Friend / Parent',
    recipientEmail: config.email,
    departmentName: config.department,
    badge: config.badge,
    originalSubject: subject,
    messageText: config.autoReplyText
  });

  const fromSender = `PAAV-Gitombo ${config.department} <${config.email}>`;
  const plainTextReply = `${config.autoReplyText}\n\nWarm regards,\n${config.department}\nPAAV-Gitombo Community School\nGitombo 'B', Kiambu County, Kenya\nHotline 24/7: +254 758 922 915\nWebsite: www.paav-gitomboschool.co.ke`;

  try {
    await sendEmail({
      to: cleanSender,
      from: fromSender,
      subject: replySubject,
      text: plainTextReply,
      html
    });

    if (config.forwardTo && config.forwardTo.includes('@') && extractCleanEmail(config.forwardTo) !== cleanSender) {
      try {
        await sendEmail({
          to: config.forwardTo,
          from: fromSender,
          subject: `[FWD to ${config.email}] ${subject}`,
          text: `Forwarded inbound message from ${senderName || 'Sender'} <${cleanSender}> to ${config.email}:\n\n${body}`
        });
      } catch (fwdErr) {
        console.warn('[AutoReply Forwarding Warning]:', fwdErr?.message);
      }
    }

    return {
      success: true,
      autoReplied: true,
      sender: cleanSender,
      recipient: config.email,
      department: config.department,
      forwarded: Boolean(config.forwardTo)
    };
  } catch (err) {
    console.error('[AutoReply Dispatch Error]:', err?.message);
    return { success: false, error: err?.message };
  }
}
