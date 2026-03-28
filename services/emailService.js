import nodemailer from 'nodemailer'

// Lazy-loaded transporter - created on first use after dotenv is loaded
let transporter = null

/**
 * Get or create the email transporter (lazy initialization)
 * This ensures environment variables are loaded before creating the transporter
 */
function getTransporter() {
  if (transporter) return transporter
  
  console.log('[EMAIL] Creating transporter with credentials:')
  console.log('[EMAIL] - User:', process.env.SMTP_EMAIL ? `${process.env.SMTP_EMAIL.substring(0, 10)}...` : 'NOT SET')
  console.log('[EMAIL] - Password: exists =', !!process.env.SMTP_PASSWORD)
  
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
    throw new Error('Missing SMTP_EMAIL or SMTP_PASSWORD - cannot create email transporter')
  }
  
  transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  })
  
  console.log('[EMAIL] ✅ Transporter initialized successfully')
  return transporter
}

/**
 * Generate professional HTML email for quote request
 */
function generateEmailHTML(data) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #10b981 0%, #04b76b 100%); color: white; padding: 30px; text-align: center; }
        .header h2 { margin: 0; font-size: 24px; font-weight: 600; }
        .content { padding: 30px; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 16px; font-weight: 600; color: #1f2937; border-bottom: 2px solid #10b981; display: inline-block; padding-bottom: 5px; margin-bottom: 15px; }
        .section ul { list-style: none; padding: 0; margin: 0; }
        .section li { padding: 8px 0; display: flex; }
        .section li strong { color: #1f2937; min-width: 120px; }
        .section li span { color: #6b7280; }
        hr { border: none; border-top: 1px solid #e5e7eb; margin: 25px 0; }
        .footer { background-color: #f9fafb; padding: 20px 30px; text-align: center; color: #6b7280; font-size: 13px; }
        .footer p { margin: 5px 0; }
        .brand { color: #10b981; font-weight: 600; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>New Quote Request - 4CJCleaningServices</h2>
        </div>
        
        <div class="content">
          <div class="section">
            <div class="section-title">Customer Details</div>
            <ul>
              <li><strong>Name:</strong> <span>${data.name}</span></li>
              <li><strong>Email:</strong> <span>${data.email}</span></li>
              <li><strong>Phone:</strong> <span>${data.phone}</span></li>
              <li><strong>Address:</strong> <span>${data.address}</span></li>
            </ul>
          </div>

          <div class="section">
            <div class="section-title">Service Details</div>
            <ul>
              <li><strong>Service Type:</strong> <span>${data.service}</span></li>
              ${data.message ? `<li><strong>Additional Notes:</strong> <span>${data.message}</span></li>` : ''}
            </ul>
          </div>

          <hr/>

          <p style="color: #6b7280; font-size: 13px; text-align: center;">
            This request was submitted via the website on ${new Date().toLocaleString('en-CA', { timeZone: 'America/Edmonton' })} (Mountain Time)
          </p>
        </div>

        <div class="footer">
          <p>© ${new Date().getFullYear()} <span class="brand">4CJ Cleaning Services</span>. All rights reserved.</p>
          <p>📞 403-397-4776 | 📧 4cjcleaningservices@gmail.com</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Send quote request email
 */
export async function sendQuoteEmail(quoteData) {
  console.log('[EMAIL] ------- SENDING QUOTE EMAIL -------')
  console.log('[EMAIL] To (business):', process.env.QUOTE_EMAIL)
  console.log('[EMAIL] From:', process.env.SMTP_EMAIL)
  console.log('[EMAIL] Reply-To (customer):', quoteData.email)
  
  try {
    if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
      throw new Error('Missing SMTP credentials - cannot send email')
    }
    
    const transporter = getTransporter()
    
    const mailOptions = {
      from: process.env.SMTP_EMAIL,
      to: process.env.QUOTE_EMAIL || 'muhummadshahyan36@gmail.com',
      replyTo: quoteData.email,
      subject: `New Quote Request - 4CJCleaningServices`,
      html: generateEmailHTML(quoteData),
    }

    console.log('[EMAIL] ⏳ Attempting to send via SMTP...')
    const info = await transporter.sendMail(mailOptions)
    console.log('[EMAIL] ✅ Email sent successfully!')
    console.log('[EMAIL] Message ID:', info.messageId)
    console.log('[EMAIL] Server response:', info.response)
    console.log('[EMAIL] -------')
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('[EMAIL] ❌ FAILED to send quote email!')
    console.error('[EMAIL] Error message:', error.message)
    console.error('[EMAIL] Error code:', error.code)
    console.error('[EMAIL] -------')
    console.error('[EMAIL] Error details:', error)
    throw new Error(`Failed to send quote email: ${error.message}`)
  }
}

/**
 * Send confirmation email to customer
 */
export async function sendCustomerConfirmation(customerEmail, customerName) {
  console.log('[EMAIL] Attempting to send confirmation email to customer:', customerEmail)
  
  try {
    const transporter = getTransporter()
    
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #10b981 0%, #04b76b 100%); color: white; padding: 30px; text-align: center; }
          .header h2 { margin: 0; font-size: 24px; font-weight: 600; }
          .content { padding: 30px; }
          .footer { background-color: #f9fafb; padding: 20px 30px; text-align: center; color: #6b7280; font-size: 13px; }
          .brand { color: #10b981; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Thank You!</h2>
          </div>
          
          <div class="content">
            <p>Hi <strong>${customerName}</strong>,</p>
            
            <p>We've received your quote request and it's now in our system. Our team will review your information and get back to you within 24 hours with a detailed, transparent quote.</p>
            
            <p><strong>What's next?</strong></p>
            <ul>
              <li>Our team will contact you at the phone number provided</li>
              <li>We'll send a detailed quote via email</li>
              <li>No obligations — you can review at your own pace</li>
              <li>We're here to answer any questions</li>
            </ul>
            
            <p>If you need to reach us before we contact you, feel free to call us at <strong>403-397-4776</strong>.</p>
            
            <p>Thank you for choosing <strong>4CJ Cleaning Services</strong>!</p>
            
            <p>Best regards,<br/><strong>The 4CJ Cleaning Services Team</strong></p>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} <span class="brand">4CJ Cleaning Services</span></p>
            <p>📞 403-397-4776 | 📧 4cjcleaningservices@gmail.com | 📍 Airdrie, AB</p>
          </div>
        </div>
      </body>
      </html>
    `

    const mailOptions = {
      from: process.env.SMTP_EMAIL,
      to: customerEmail,
      subject: `Quote Request Received - 4CJCleaningServices`,
      html: html,
    }

    console.log('[EMAIL] Sending confirmation email...')
    const info = await transporter.sendMail(mailOptions)
    console.log('[EMAIL] ✅ Confirmation email sent successfully:', info.messageId)
    console.log('[EMAIL] Response:', info.response)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('[EMAIL] ⚠️ Failed to send confirmation email:', error.message)
    console.error('[EMAIL] Error details:', error)
    // Don't throw error for confirmation email - it's not critical
    return { success: false, error: error.message }
  }
}
