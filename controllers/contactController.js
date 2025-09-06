const transporter = require('../config/mailer')

const sendContactForm = async (req, res) => {
  try {
    const {
      name,
      email,
      company,
      services,
      details,
      contactMode,
      phoneNumber,
      preferredEmail,
      meetingLink
    } = req.body

    // ✅ Professional HTML Email Template
    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; padding: 30px; background: #f4f6f8; color: #333;">
        <div style="max-width: 650px; margin: auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <div style="background: #2c3e50; padding: 18px 25px;">
            <h2 style="color: #ffffff; margin: 0; font-size: 20px;">New Contact Form Submission</h2>
          </div>

          <!-- Table -->
          <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
            <tbody>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Name</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Email</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Company</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${
                  company || 'N/A'
                }</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Services</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${
                  services && services.length ? services.join(', ') : 'N/A'
                }</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Details</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${
                  details || 'N/A'
                }</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Preferred Contact Mode</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${
                  contactMode || 'N/A'
                }</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Phone</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${
                  phoneNumber || 'N/A'
                }</td>
              </tr>
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">Preferred Email</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${
                  preferredEmail || 'N/A'
                }</td>
              </tr>
              <tr>
                <td style="padding: 12px; font-weight: bold;">Meeting Preference</td>
                <td style="padding: 12px;">${meetingLink || 'N/A'}</td>
              </tr>
            </tbody>
          </table>

          <!-- Footer -->
          <div style="background: #f4f6f8; padding: 15px 25px; text-align: center; font-size: 13px; color: #555;">
            This message was generated from the website contact form.
          </div>
        </div>
      </div>
    `

    await transporter.sendMail({
      from: `"Website Contact" <${process.env.SMTP_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      subject: 'New Contact Form Submission',
      html: htmlTemplate
    })

    res.json({ success: true, message: 'Message sent successfully!' })
  } catch (err) {
    console.error('Error sending email:', err)
    res.status(500).json({ success: false, error: err.message })
  }
}

module.exports = { sendContactForm }
