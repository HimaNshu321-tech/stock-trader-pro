import nodemailer from 'nodemailer';
import crypto from 'crypto';

// In-memory OTP store: { identifier -> { otpHash, expiresAt, attempts, userPayload, mode } }
const PENDING_OTPS = new Map();

function createTransporter() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

export function normalizeMobile(mobile = '') {
  const digits = String(mobile).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

export function generateAndStoreOTP(identifier, userPayload, mode = 'LOGIN') {
  const otp = crypto.randomInt(100000, 999999).toString();
  const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

  PENDING_OTPS.set(identifier.toLowerCase().trim(), {
    otpHash,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes validity
    attempts: 0,
    userPayload,
    mode,
  });

  return otp;
}

export function verifyStoredOTP(identifier, inputOtp) {
  const key = identifier.toLowerCase().trim();
  const record = PENDING_OTPS.get(key);
  if (!record) {
    return { ok: false, error: 'OTP expired or not requested. Please request a new OTP.' };
  }

  if (Date.now() > record.expiresAt) {
    PENDING_OTPS.delete(key);
    return { ok: false, error: 'OTP has expired (5 min limit). Please login again.' };
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    PENDING_OTPS.delete(key);
    return { ok: false, error: 'Too many invalid OTP attempts. Locked for security.' };
  }

  const inputHash = crypto.createHash('sha256').update(String(inputOtp).trim()).digest('hex');
  if (inputHash !== record.otpHash) {
    return { ok: false, error: `Invalid OTP (${5 - record.attempts} attempts remaining).` };
  }

  PENDING_OTPS.delete(key);
  return { ok: true, userPayload: record.userPayload, mode: record.mode };
}

// Send OTP via Mobile SMS (Fast2SMS India API)
export async function sendMobileSMSOTP({ mobile, otp }) {
  const clean10 = normalizeMobile(mobile);
  const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();

  if (!clean10 || clean10.length !== 10 || !fast2smsKey) {
    console.log(`[MOBILE SMS OTP - LOCAL/SIMULATED] +91-${clean10 || mobile} | OTP: ${otp}`);
    return { smsSent: false };
  }

  try {
    const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: fast2smsKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'otp',
        variables_values: otp,
        numbers: clean10,
      }),
    });
    return { smsSent: res.ok };
  } catch (err) {
    console.error('Mobile SMS OTP Error:', err.message);
    return { smsSent: false };
  }
}

// Send OTP via Email + Mobile SMS simultaneously
export async function sendDualOTPEmailAndMobile({ toEmail, mobile, userName, otp, mode = 'LOGIN' }) {
  const transporter = createTransporter();
  const smsResult = await sendMobileSMSOTP({ mobile, otp });

  if (!transporter) {
    console.log(`[SECURITY DUAL OTP] Email: ${toEmail} | Mobile: +91-${mobile} | OTP: ${otp}`);
    return { emailSent: false, smsSent: smsResult.smsSent, fallbackMode: true };
  }

  try {
    await transporter.sendMail({
      from: `"InvestIQ Pro Security" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject: `${otp} is your InvestIQ Pro ${mode === 'REGISTER' ? 'Account Verification' : 'Login'} OTP`,
      html: `
        <div style="font-family: Arial, sans-serif; background:#0b0f17; color:#f1f5f9; padding:24px; border-radius:12px;">
          <h2 style="color:#10b981; margin-bottom:8px;">InvestIQ Pro Dual Security Verification</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>Use this 6-digit One-Time Password (OTP) sent to your Email (<strong>${toEmail}</strong>) & Mobile (<strong>+91-${mobile}</strong>):</p>
          <div style="font-size:28px; font-weight:bold; letter-spacing:6px; color:#38bdf8; background:#111827; padding:14px 20px; border-radius:8px; display:inline-block; margin:12px 0;">
            ${otp}
          </div>
          <p style="font-size:12px; color:#94a3b8;">Valid for 5 minutes. Never share this OTP with anyone.</p>
        </div>
      `,
    });
    return { emailSent: true, smsSent: smsResult.smsSent, fallbackMode: false };
  } catch (err) {
    console.error('OTP Email Send Error:', err.message);
    return { emailSent: false, smsSent: smsResult.smsSent, fallbackMode: true };
  }
}

export async function sendAdminLoginAlert({
  userName,
  userEmail,
  userMobile,
  ipAddress,
  eventType = 'LOGIN',
}) {
  const transporter = createTransporter();
  const adminEmail = (process.env.ADMIN_ALERT_EMAIL || process.env.SMTP_USER || '').trim();
  const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';

  console.log(
    `[ADMIN SECURITY AUDIT] ${eventType}: ${userName} | Email: ${userEmail} | Mobile: +91-${userMobile} | IP: ${ipAddress} | ${istTime}`
  );

  if (!transporter || !adminEmail) return;

  try {
    await transporter.sendMail({
      from: `"InvestIQ Pro Admin Guard" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject: `🔔 [InvestIQ Alert] User ${eventType}: ${userName} (+91-${userMobile})`,
      html: `
        <div style="font-family: Arial, sans-serif; background:#0b0f17; color:#f1f5f9; padding:20px; border-radius:12px; border:1px solid #10b981;">
          <h3 style="color:#10b981; margin-top:0;">InvestIQ Pro — User ${eventType} Security Notification</h3>
          <table style="width:100%; font-size:13px; border-collapse:collapse;">
            <tr><td style="padding:6px 0; color:#94a3b8;">User Name:</td><td><strong>${userName}</strong></td></tr>
            <tr><td style="padding:6px 0; color:#94a3b8;">Email Address:</td><td><strong>${userEmail}</strong></td></tr>
            <tr><td style="padding:6px 0; color:#94a3b8;">Mobile Number:</td><td><strong>+91-${userMobile || 'N/A'}</strong></td></tr>
            <tr><td style="padding:6px 0; color:#94a3b8;">IP Address:</td><td>${ipAddress || 'Unknown'}</td></tr>
            <tr><td style="padding:6px 0; color:#94a3b8;">Time (IST):</td><td>${istTime}</td></tr>
          </table>
        </div>
      `,
    });
  } catch (err) {
    console.error('Admin Alert Email Error:', err.message);
  }
}