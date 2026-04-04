const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports (like 587 which uses STARTTLS)
  auth: {
    user: process.env.EMAIL_USER || 'ethereal_user',
    pass: process.env.EMAIL_PASS || 'ethereal_pass',
  },
  // Add some timeout to avoid hanging
  connectionTimeout: 10000, 
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    // If EMAIL_FROM is already formatted as "Name <email@example.com>", use it directly.
    // Otherwise, construct it using EMAIL_USER or a default.
    from: process.env.EMAIL_FROM || `"QuickSphere" <${process.env.EMAIL_USER || 'noreply@quicksphere.app'}>`,
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully. Message ID: %s', info.messageId);
    
    if (process.env.NODE_ENV !== 'production' && info.messageId.includes('ethereal')) {
       console.log('🔗 Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
    return info;
  } catch (error) {
    console.error('❌ Email sending failed!');
    console.error('Error Details:', {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
      address: error.address,
      port: error.port
    });
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

const sendOtpEmail = async (email, otp) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>QuickSphere Verification</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 40px 40px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">QuickSphere</h1>
                  <p style="color: rgba(255, 255, 255, 0.8); margin: 8px 0 0 0; font-size: 14px; font-weight: 500;">Secure Email Verification</p>
                </td>
              </tr>
              <!-- Content -->
              <tr>
                <td style="padding: 40px 40px;">
                  <h2 style="color: #1e293b; margin: 0; font-size: 20px; font-weight: 700;">Hello there!</h2>
                  <p style="color: #64748b; margin: 20px 0 0 0; font-size: 16px; line-height: 1.6;">Welcome to QuickSphere. To finalize your account setup, please enter the 6-digit verification code provided below in the app.</p>
                  
                  <div style="margin: 32px 0; padding: 24px; background-color: #f1f5f9; border-radius: 12px; text-align: center;">
                    <span style="display: block; font-size: 36px; font-weight: 900; color: #1e293b; letter-spacing: 12px; font-family: 'Courier New', Courier, monospace;">${otp}</span>
                  </div>

                  <p style="color: #64748b; margin: 0; font-size: 14px; line-height: 1.6;">This code is valid for <strong>10 minutes</strong>. For your security, please do not share this code with anyone.</p>
                  
                  <div style="margin-top: 32px; padding-top: 32px; border-top: 1px solid #e2e8f0; text-align: center;">
                    <p style="color: #94a3b8; margin: 0; font-size: 12px;">If you didn't request this email, you can safely ignore it.</p>
                  </div>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="padding: 0 40px 40px 40px; text-align: center;">
                  <p style="color: #94a3b8; margin: 0; font-size: 12px;">&copy; 2026 QuickSphere Inc. Built for local excellence.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
  return sendEmail({ to: email, subject: '🔑 Verify your QuickSphere Account', html });
};

const sendResetOtpEmail = async (email, otp) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>QuickSphere Password Reset</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #fef2f2; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #fef2f2; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <tr>
                <td style="background-color: #ef4444; padding: 40px 40px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 800;">QuickSphere</h1>
                  <p style="color: rgba(255, 255, 255, 0.9); margin: 8px 0 0 0; font-size: 14px; font-weight: 600;">Password Reset Request</p>
                </td>
              </tr>
              <!-- Content -->
              <tr>
                <td style="padding: 40px 40px;">
                  <h2 style="color: #111827; margin: 0; font-size: 20px; font-weight: 700;">Reset your password?</h2>
                  <p style="color: #4b5563; margin: 20px 0 0 0; font-size: 16px; line-height: 1.6;">We received a request to reset the password for your QuickSphere account. Please use this secure code to proceed:</p>
                  
                  <div style="margin: 32px 0; padding: 24px; background-color: #fff1f2; border: 1px dashed #fecaca; border-radius: 12px; text-align: center;">
                    <span style="display: block; font-size: 36px; font-weight: 900; color: #be123c; letter-spacing: 12px;">${otp}</span>
                  </div>

                  <p style="color: #4b5563; margin: 0; font-size: 14px; line-height: 1.6;">If you didn't initiate this request, your account security may be comprised. Reset your password immediately or contact support.</p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="padding: 32px 40px; background-color: #f9fafb; text-align: center; border-top: 1px solid #f3f4f6;">
                  <p style="color: #9ca3af; margin: 0; font-size: 12px;">&copy; 2026 QuickSphere Inc. Secure Login System.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
  return sendEmail({ to: email, subject: '🛡️ Password Reset for QuickSphere', html });
};

module.exports = { sendOtpEmail, sendResetOtpEmail };
