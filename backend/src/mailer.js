
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logoPath = path.join(
  __dirname,
  '..',
  'assets',
  'Screenshot 2026-12-14 155442.png'
);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

const brandHeader = `
  <div style="background:#f5f2ea;padding:22px;text-align:center;">
    <img
      src="cid:technoxnom-logo"
      alt="TECHXNOM SOLUTIONS"
      style="display:block;width:100%;max-width:340px;height:auto;margin:auto;"
    />
  </div>
`;

const brandFooter = `
  <div style="background:#f5f2ea;padding:22px;text-align:center;
              border-top:1px solid #e5e0d5;">
    <p style="margin:0;color:#182b3a;font-size:18px;font-weight:bold;">
      TECHXNOM SOLUTIONS
    </p>
    <p style="margin:7px 0 0;color:#647887;font-size:12px;">
      Innovating the Future Through Technology
    </p>
    <p style="margin:12px 0 0;color:#888;font-size:11px;">
      This is an automated email from TECHXNOM SOLUTIONS.
    </p>
  </div>
`;

function emailLayout(content) {
  return `
  <!DOCTYPE html>
  <html>
    <body style="margin:0;padding:20px;background:#f3f4f6;
                 font-family:Arial,Helvetica,sans-serif;">
      <div style="max-width:620px;margin:auto;background:#ffffff;
                  border:1px solid #e5e7eb;border-radius:10px;
                  overflow:hidden;">
        ${brandHeader}
        <div style="padding:28px 24px;color:#25313a;">
          ${content}
        </div>
        ${brandFooter}
      </div>
    </body>
  </html>`;
}

function detailsTable(enquiry, reference) {
  const rows = [
    ['Client Name', enquiry.name],
    ['Email Address', enquiry.email],
    ['Phone Number', enquiry.phone],
    ['Selected Service', enquiry.service],
    ['Enquiry Reference', reference],
    ['Enquiry Date', new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata'
    })]
  ];

  return `
    <table role="presentation" width="100%" cellspacing="0"
      cellpadding="10" style="border-collapse:collapse;
      border:1px solid #e5e7eb;font-size:14px;">
      ${rows.map(([label, value]) => `
        <tr>
          <td style="width:38%;background:#f5f2ea;
              border-bottom:1px solid #e5e7eb;font-weight:bold;">
            ${escapeHtml(label)}
          </td>
          <td style="border-bottom:1px solid #e5e7eb;">
            ${escapeHtml(value || 'Not provided')}
          </td>
        </tr>
      `).join('')}
    </table>
  `;
}

function logoAttachment() {
  return [{
    filename: 'technoxnom-logo.png',
    path: logoPath,
    cid: 'technoxnom-logo'
  }];
}

export async function verifyMailer() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP_USER or SMTP_PASS is missing in .env');
  }

  await transporter.verify();
  console.log('SMTP connection successful');
}

export async function sendEnquiryEmails(enquiry, reference) {
  if (!enquiry?.email || !enquiry?.name) {
    throw new Error('Client name and email are required');
  }

  if (!process.env.SMTP_TO) {
    throw new Error('SMTP_TO is missing in .env');
  }

  const safeName = escapeHtml(enquiry.name);
  const safeService = escapeHtml(enquiry.service || 'General Enquiry');
  const safeMessage = escapeHtml(enquiry.message || 'No message provided')
    .replace(/\n/g, '<br>');

  const companyHtml = emailLayout(`
    <p style="font-size:13px;color:#159b78;font-weight:bold;">
      NEW CLIENT ENQUIRY NOTIFICATION
    </p>
    <h1 style="color:#182b3a;font-size:26px;">
      New Enquiry Received!
    </h1>
    <p>Hello TECHXNOM SOLUTIONS Team,</p>
    <p>A new client has submitted an enquiry through your website.
       Please review the details below.</p>

    <h3 style="color:#182b3a;">CLIENT INFORMATION</h3>
    ${detailsTable(enquiry, reference)}

    <h3 style="color:#182b3a;margin-top:24px;">CLIENT MESSAGE</h3>
    <div style="background:#f5f2ea;padding:16px;border-radius:6px;
                line-height:1.7;">
      ${safeMessage}
    </div>

    <p style="margin-top:24px;color:#159b78;font-weight:bold;">
      Action Required
    </p>
    <p>Please review this enquiry and contact the client.</p>
  `);

  const clientHtml = emailLayout(`
    <p style="font-size:13px;color:#159b78;font-weight:bold;">
      CLIENT ENQUIRY CONFIRMATION
    </p>
    <h1 style="color:#182b3a;font-size:26px;">
      Thank You, ${safeName}!
    </h1>
    <p>Dear ${safeName},</p>
    <p>Thank you for contacting <strong>TECHXNOM SOLUTIONS</strong>.</p>
    <p>We have successfully received your enquiry regarding
       <strong>${safeService}</strong>. Our team will review your
       requirements and get in touch with you shortly.</p>

    <h3 style="color:#182b3a;">YOUR ENQUIRY DETAILS</h3>
    ${detailsTable(enquiry, reference)}

    <div style="margin-top:24px;padding:18px;background:#eaf7f1;
                border-radius:6px;">
      <h3 style="margin:0 0 8px;color:#159b78;">
        Your Enquiry Has Been Received!
      </h3>
      <p style="margin:0;line-height:1.6;">
        Your request is now with our team. We appreciate your interest
        in our services.
      </p>
    </div>

    <p style="margin-top:24px;">Best Regards,<br>
      <strong>TECHXNOM SOLUTIONS Team</strong>
    </p>
  `);

  const common = {
    attachments: logoAttachment()
  };

  const results = await Promise.allSettled([
    transporter.sendMail({
      ...common,
      from: {
        name: 'TECHXNOM SOLUTIONS',
        address: process.env.SMTP_FROM || process.env.SMTP_USER
      },
      to: process.env.SMTP_TO,
      replyTo: enquiry.email,
      subject: `New Enquiry: ${enquiry.name} - ${enquiry.service || 'General Enquiry'}`,
      text: `New enquiry from ${enquiry.name}\nEmail: ${enquiry.email}\nPhone: ${enquiry.phone || 'Not provided'}\nService: ${enquiry.service || 'Not provided'}\nReference: ${reference}\nMessage: ${enquiry.message || ''}`,
      html: companyHtml
    }),

    transporter.sendMail({
      ...common,
      from: {
        name: 'TECHXNOM SOLUTIONS',
        address: process.env.SMTP_FROM || process.env.SMTP_USER
      },
      to: enquiry.email,
      subject: `We received your enquiry - TECHXNOM SOLUTIONS (${reference})`,
      text: `Dear ${enquiry.name}, we have received your enquiry for ${enquiry.service || 'our services'}. Reference: ${reference}. Our team will contact you shortly.`,
      html: clientHtml
    })
  ]);

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(
        index === 0 ? 'Company email failed:' : 'Client email failed:',
        result.reason?.message || result.reason
      );
    }
  });

  return {
    companyEmailSent: results[0].status === 'fulfilled',
    clientEmailSent: results[1].status === 'fulfilled'
  };
}
