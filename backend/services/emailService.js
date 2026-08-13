// backend/services/emailService.js
const nodemailer = require('nodemailer');

let transporter = null;

// Initialize transporter based on configuration
function initTransporter() {
  const provider = process.env.EMAIL_PROVIDER || 'demo';

  if (provider === 'gmail' && process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    // Try with explicit SMTP settings
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // use TLS
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    console.log('[Email Service] Configured Gmail SMTP for OTP delivery');
  } else {
    transporter = null;
    console.log('[Email Service] Using demo mode (OTP shown in popup)');
  }
}

// Generate 6-digit OTP
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP via email
async function sendOTP(email, otp) {
  if (!transporter) {
    console.log(`[Demo Mode] OTP for ${email}: ${otp}`);
    return {
      success: true,
      provider: 'demo',
      demoOtp: otp
    };
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.GMAIL_USER,
      to: email,
      subject: '🔐 FreelanceGuard - Your OTP Code',
      html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
                        <h1 style="color: white; margin: 0;">FreelanceGuard</h1>
                        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Contract Signing Verification</p>
                    </div>
                    
                    <div style="padding: 30px; background: #f9f9f9; border-radius: 0 0 10px 10px;">
                        <h2 style="color: #333; margin-top: 0;">Your OTP Code</h2>
                        <p style="color: #666;">Use this code to verify your identity and sign the contract:</p>
                        
                        <div style="background: #667eea; color: white; font-size: 32px; font-weight: bold; padding: 20px; 
                                    border-radius: 10px; text-align: center; letter-spacing: 8px; margin: 20px 0;">
                            ${otp}
                        </div>
                        
                        <p style="color: #999; font-size: 14px;">
                            ⏰ This code expires in <strong>10 minutes</strong>.<br>
                            🔒 Never share this code with anyone.<br>
                            📧 If you didn't request this, please ignore this email.
                        </p>
                    </div>
                    
                    <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
                        © 2024 FreelanceGuard. Secure Contract Management.
                    </div>
                </div>
            `
    };

    await transporter.sendMail(mailOptions);
    console.log(`[Email Service] OTP sent successfully to ${email}`);

    return {
      success: true,
      provider: 'gmail',
      message: `OTP sent to ${email}`
    };
  } catch (error) {
    console.error('[Email Service] Failed to send email:', error.message);
    console.log('[Email Service] Falling back to demo mode');
    // Fallback to demo mode if email fails
    return {
      success: true,
      provider: 'demo',
      demoOtp: otp,
      error: error.message
    };
  }
}

// Verify email configuration works
async function verifyConnection() {
  if (!transporter) {
    console.log('[Email Service] Demo mode - no verification needed');
    return true;
  }

  try {
    await transporter.verify();
    console.log('[Email Service] Gmail connection verified successfully');
    return true;
  } catch (error) {
    console.error('[Email Service] Gmail verification failed:', error.message);
    // Don't set transporter to null - we'll try anyway and fallback per-request
    return false;
  }
}

module.exports = {
  initTransporter,
  generateOtp,
  sendOTP,
  verifyConnection
};
