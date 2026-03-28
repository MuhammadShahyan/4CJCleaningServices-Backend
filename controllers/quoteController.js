import { supabase } from '../config/supabaseClient.js'
import { sendQuoteEmail, sendCustomerConfirmation } from '../services/emailService.js'

export async function submitQuote(req, res, next) {
  console.log('\n' + '='.repeat(70))
  console.log('[SERVER] ✅ RECEIVED QUOTE REQUEST FROM FRONTEND')
  console.log('='.repeat(70))
  console.log('[SERVER] 📦 Request body:', JSON.stringify(req.body, null, 2))
  console.log('[SERVER] 🔐 Email credentials check:')
  console.log('[SERVER]   - SMTP_EMAIL:', process.env.SMTP_EMAIL ? `${process.env.SMTP_EMAIL.substring(0, 10)}...` : 'NOT SET')
  console.log('[SERVER]   - SMTP_PASSWORD:', !!process.env.SMTP_PASSWORD ? 'SET' : 'NOT SET')
  
  // Validate email credentials are available
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
    console.error('[SERVER] ❌ CRITICAL: Email credentials not configured')
    console.error('[SERVER] Cannot proceed without SMTP_EMAIL and SMTP_PASSWORD')
    return res.status(500).json({
      success: false,
      message: 'Email service is not configured. Please contact the administrator.'
    })
  }
  console.log('[SERVER] ✅ Email credentials validated')
  
  try {
    const payload = {
      name: req.body.name,
      phone: req.body.phone,
      email: req.body.email,
      address: req.body.address,
      service: req.body.service,
      message: req.body.message ?? '',
    }

    console.log('[QUOTE] Payload prepared:', payload.email)

    // Save to Supabase if available
    if (supabase) {
      console.log('[QUOTE] 📁 Saving to Supabase...')
      const { error } = await supabase.from('quotes').insert(payload)
      if (error) {
        console.error('[QUOTE] ❌ Supabase save failed:', error.message)
        throw new Error(error.message)
      }
      console.log('[QUOTE] ✅ Saved to Supabase')
    }

    // Send email to business
    let businessEmailSent = false
    try {
      console.log('[SERVER] 📧 SENDING BUSINESS QUOTE EMAIL...')
      const emailResult = await sendQuoteEmail(payload)
      businessEmailSent = true
      console.log('[SERVER] ✅ BUSINESS EMAIL SENT SUCCESSFULLY')
      console.log('[SERVER] Message ID:', emailResult.messageId)
    } catch (emailError) {
      console.error('[SERVER] ❌ FAILED TO SEND BUSINESS EMAIL')
      console.error('[SERVER] Error:', emailError.message)
      console.error('[SERVER] Stack:', emailError.stack)
      businessEmailSent = false
    }

    // Send confirmation email to customer
    let customerEmailSent = false
    try {
      console.log('[SERVER] 📧 SENDING CUSTOMER CONFIRMATION EMAIL...')
      const confirmResult = await sendCustomerConfirmation(payload.email, payload.name)
      if (confirmResult.success) {
        customerEmailSent = true
        console.log('[SERVER] ✅ CUSTOMER CONFIRMATION EMAIL SENT')
      } else {
        console.warn('[SERVER] ⚠️ Customer confirmation email failed (non-critical)')
      }
    } catch (confirmError) {
      console.error('[SERVER] ⚠️ CUSTOMER CONFIRMATION FAILED (non-critical)')
      console.error('[SERVER] Error:', confirmError.message)
      customerEmailSent = false
    }

    // Check if at least business email was sent (customer confirmation is nice-to-have)
    if (!businessEmailSent) {
      console.error('[SERVER] ❌ CRITICAL FAILURE: Business email did not send')
      console.error('[SERVER] Returning error response to frontend')
      return res.status(500).json({
        success: false,
        message: 'We received your request but failed to send our team a notification. Please try again or call us at 403-397-4776.',
        data: payload
      })
    }

    console.log('[SERVER] ✅ QUOTE SUBMISSION COMPLETED SUCCESSFULLY')
    console.log('[SERVER] ========================================')
    console.log('[SERVER] Final status:')
    console.log('[SERVER]   - Business email: ' + (businessEmailSent ? '✅ SENT' : '❌ FAILED'))
    console.log('[SERVER]   - Customer email: ' + (customerEmailSent ? '✅ SENT' : '⚠️ SKIPPED'))
    console.log('[SERVER] ========================================')
    console.log('[SERVER] Returning SUCCESS response to frontend\n')
    
    return res.status(200).json({
      success: true,
      message: 'Your quote request has been sent successfully! We will contact you within 24 hours.',
      data: payload,
      emailStatus: {
        businessEmail: businessEmailSent,
        customerEmail: customerEmailSent
      }
    })
  } catch (error) {
    console.error('[SERVER] ❌ UNHANDLED ERROR IN QUOTE SUBMISSION')
    console.error('[SERVER] Error message:', error.message)
    console.error('[SERVER] Error stack:', error.stack)
    console.error('[SERVER] Passing to error handler\n')
    return next(error)
  }
}
