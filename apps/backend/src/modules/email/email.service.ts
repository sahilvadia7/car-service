import nodemailer from 'nodemailer';
import { env } from '../../config/env';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }

  private getTemplate(eyebrow: string, headline: string, sub: string, name: string, body: string, footerNote?: string, ctaText?: string, ctaLink?: string) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500&display=swap');
          body { margin: 0; padding: 0; background-color: #f2f2f0; font-family: 'DM Sans', Arial, sans-serif; }
          .ew { background: #f2f2f0; padding: 2rem 1rem; }
          .ec { max-width: 580px; margin: 0 auto; background: #fff; border-radius: 3px; overflow: hidden; border: 0.5px solid #ddd; }
          .eh { background: #fff; padding: 2.5rem 2.5rem 0; }
          .elr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2.5rem; }
          .eli { display: flex; align-items: center; gap: 8px; }
          .elb { width: 8px; height: 8px; border-radius: 50%; background: #c8102e; }
          .eln { font-family: 'Bebas Neue', Arial, sans-serif; font-size: 22px; letter-spacing: 2px; color: #111; }
          .eht { font-family: 'Bebas Neue', Arial, sans-serif; font-size: 52px; line-height: 0.92; color: #111; letter-spacing: 0.5px; margin-bottom: 1.5rem; }
          .eht em { color: #c8102e; font-style: normal; }
          .ehs { font-size: 14px; color: #666; line-height: 1.7; font-weight: 300; max-width: 360px; margin-bottom: 0; }
          .stripe { height: 3px; background: #c8102e; margin-top: 2rem; }
          .ebody { padding: 2rem 2.5rem; }
          .egreet { font-size: 15px; color: #333; line-height: 1.8; margin-bottom: 1.5rem; font-weight: 300; }
          .egreet strong { color: #111; font-weight: 500; }
          .content { font-size: 14px; color: #666; line-height: 1.7; font-weight: 300; }
          .ctabox { border: 0.5px solid #e0e0e0; border-left: 3px solid #c8102e; padding: 1.4rem 1.5rem; margin-top: 2rem; border-radius: 0 3px 3px 0; background: #fafafa; }
          .ctap { font-size: 13px; color: #666; margin: 0 0 1rem; line-height: 1.6; font-weight: 300; }
          .ctabtn { display: inline-block; background: #c8102e; color: #fff; font-family: 'Bebas Neue', Arial, sans-serif; font-size: 17px; letter-spacing: 2px; padding: 11px 28px; border-radius: 2px; text-decoration: none; }
          .giftbar { background: #111; padding: 1rem 2.5rem; display: flex; align-items: center; justify-content: space-between; }
          .gifttext { font-size: 13px; color: #fff; font-weight: 400; line-height: 1.4; }
          .giftcode { background: #c8102e; color: #fff; font-family: 'Bebas Neue', Arial, sans-serif; font-size: 15px; letter-spacing: 2px; padding: 5px 14px; border-radius: 2px; }
          .footer { background: #f7f7f5; padding: 1.5rem 2.5rem; border-top: 0.5px solid #e8e8e8; }
          .flogo { font-family: 'Bebas Neue', Arial, sans-serif; font-size: 18px; color: #aaa; letter-spacing: 2px; margin-bottom: 6px; }
          .ftext { font-size: 11px; color: #aaa; line-height: 1.8; font-weight: 300; }
          /* Extra components */
          .pgrid { display: table; width: 100%; border-spacing: 8px; margin: 20px -8px; }
          .pcard { display: table-cell; background: #fafafa; border: 0.5px solid #e8e8e8; padding: 16px; border-radius: 3px; width: 50%; vertical-align: top; }
          .ptitle { font-size: 13px; font-weight: 500; color: #111; margin-bottom: 4px; }
          .pdesc { font-size: 12px; color: #888; line-height: 1.5; font-weight: 300; }
          .steps { display: table; width: 100%; border: 0.5px solid #e8e8e8; border-radius: 3px; overflow: hidden; margin-top: 20px; }
          .step { display: table-cell; padding: 16px; text-align: center; background: #fff; border-right: 0.5px solid #e8e8e8; }
          .snum { font-family: 'Bebas Neue', Arial, sans-serif; font-size: 26px; color: #c8102e; line-height: 1; }
          .slabel { font-size: 11px; color: #999; margin-top: 3px; font-weight: 300; }
        </style>
      </head>
      <body>
        <div class="ew">
          <div class="ec">
            <div class="eh">
              <div class="elr">
                <div class="eli"><div class="elb"></div><div class="eln">CarCare Pro</div></div>
                <div style="font-size:11px;color:#bbb;letter-spacing:1px;">${eyebrow}</div>
              </div>
              <h1 class="eht">${headline}</h1>
              <p class="ehs">${sub}</p>
              <div class="stripe"></div>
            </div>
            <div class="ebody">
              <p class="egreet">Hi <strong>${name}</strong> — ${body.includes('onboarded') ? 'welcome aboard.' : 'greetings.'}</p>
              <div class="content">${body}</div>
              ${ctaText ? `
                <div class="ctabox">
                  <p class="ctap">${footerNote || 'Your dashboard is live. Click below to proceed.'}</p>
                  <a href="${ctaLink || '#'}" class="ctabtn">${ctaText} →</a>
                </div>
              ` : ''}
            </div>
            <div class="giftbar">
              <div class="gifttext">First service — 15% off, on us.<br><span style="font-size:11px;color:#888;">Valid 30 days from signup.</span></div>
              <div class="giftcode">WELCOME15</div>
            </div>
            <div class="footer">
              <div class="flogo">CarCare Pro</div>
              <p class="ftext">© 2026 CarCare Pro · Ahmedabad, India<br>You're receiving this because you created an account at carcarepro.com.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async sendWelcomeEmail(to: string, name: string) {
    const perksGrid = `
      <div class="pgrid">
        <div class="pcard">
          <div class="ptitle">Priority booking</div>
          <div class="pdesc">Skip queues with member-only service slots.</div>
        </div>
        <div class="pcard">
          <div class="ptitle">Smart reminders</div>
          <div class="pdesc">Never miss a service date again.</div>
        </div>
      </div>
      <div class="pgrid" style="margin-top:-8px;">
        <div class="pcard">
          <div class="ptitle">Up to 20% off</div>
          <div class="pdesc">Exclusive rates on every service.</div>
        </div>
        <div class="pcard">
          <div class="ptitle">Vehicle history</div>
          <div class="pdesc">Full service logs, always accessible.</div>
        </div>
      </div>
    `;

    const stepsRow = `
      <div class="steps">
        <div class="step"><div class="snum">01</div><div class="slabel">Add vehicle</div></div>
        <div class="step"><div class="snum">02</div><div class="slabel">Pick service</div></div>
        <div class="step" style="border-right:none;"><div class="snum">03</div><div class="slabel">Drive worry-free</div></div>
      </div>
    `;

    const body = `
      We built CarCare Pro for people who want their vehicle treated right, without the hassle. Here's everything waiting for you inside your account:
      ${perksGrid}
      <div style="text-align:center; font-size:10px; color:#bbb; letter-spacing:2px; margin-top:24px; text-transform:uppercase;">Get started in 3 steps</div>
      ${stepsRow}
    `;

    const html = this.getTemplate(
      'Member Welcome',
      'You\'re<br>officially<br><em>in the club.</em>',
      'Professional car care, simplified. Your account is live and your vehicle\'s best life starts right now.',
      name,
      body,
      'Your dashboard is live. Add your car and book your first service — takes under 2 minutes.',
      'Open My Dashboard',
      `${env.FRONTEND_URL}/dashboard`
    );

    const mailOptions = {
      from: `"CarCare Pro" <${env.SMTP_USER}>`,
      to,
      subject: 'Welcome to the club — CarCare Pro',
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${to}`);
    } catch (error) {
      console.error(`Failed to send welcome email to ${to}:`, error);
    }
  }

  async sendBookingConfirmationEmail(to: string, name: string, details: any) {
    const body = `
      Your service booking has been successfully scheduled. We've reserved a dedicated bay and technician for your vehicle:<br><br>
      <div style="background: #fafafa; border: 0.5px solid #e8e8e8; padding: 16px; border-radius: 3px;">
        <p style="margin: 0; color: #111; font-weight: 500;">Vehicle: ${details.make} ${details.model} (${details.licensePlate})</p>
        <p style="margin: 8px 0 0; color: #666;">Time Slot: ${details.preferredTimeSlot}</p>
        <p style="margin: 4px 0 0; color: #666;">Location: ${details.locationName || 'Downtown Workshop'}</p>
      </div>
      <br>
      Please ensure you arrive 10 minutes before your slot for a quick intake inspection.
    `;

    const html = this.getTemplate(
      'Service Appointment',
      'Booking<br><em>Confirmed.</em>',
      'Your service slot is locked in. Our team is preparing for your arrival.',
      name,
      body,
      'Your booking details are available in your dashboard. You can modify or cancel up to 24h before.',
      'View My Booking',
      `${env.FRONTEND_URL}/dashboard`
    );

    const mailOptions = {
      from: `"CarCare Pro" <${env.SMTP_USER}>`,
      to,
      subject: 'Booking Confirmed — CarCare Pro',
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Booking confirmation email sent to ${to}`);
    } catch (error) {
      console.error(`Failed to send booking email to ${to}:`, error);
    }
  }

  async sendStatusUpdateEmail(to: string, name: string, status: string, orderId: number) {
    const readableStatus = status.replace('_', ' ').toUpperCase();
    const body = `
      The status of your vehicle service (Order #${orderId}) has been updated by our workshop manager.<br><br>
      <div style="background: #fafafa; border: 0.5px solid #e8e8e8; padding: 24px; border-radius: 3px; text-align: center; border-top: 3px solid #c8102e;">
        <p style="margin: 0; color: #888; font-size: 10px; letter-spacing: 2px; text-transform: uppercase;">Current Phase</p>
        <p style="margin: 8px 0 0; color: #111; font-family: 'Bebas Neue', Arial, sans-serif; font-size: 32px; letter-spacing: 2px;">${readableStatus}</p>
      </div>
      <br>
      You can track the live progress, view inspection photos, and approve parts directly from your dashboard.
    `;

    const html = this.getTemplate(
      'Service Update',
      'Status<br><em>Updated.</em>',
      `Order #${orderId} has progressed to the next stage of service.`,
      name,
      body,
      'Track the live status of your vehicle directly from your personal dashboard.',
      'Track Live Progress',
      `${env.FRONTEND_URL}/dashboard`
    );

    const mailOptions = {
      from: `"CarCare Pro" <${env.SMTP_USER}>`,
      to,
      subject: `Service Update: Order #${orderId} is ${readableStatus}`,
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Status update email sent to ${to}`);
    } catch (error) {
      console.error(`Failed to send status update email to ${to}:`, error);
    }
  }

  async sendEmployeeWelcomeEmail(to: string, name: string, role: string, tempPassword: string) {
    const readableRole = role.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
    const body = `
      Welcome to the CarCare Pro operations team. Your internal portal access has been provisioned.<br><br>
      <div style="background: #fafafa; border: 0.5px solid #e8e8e8; padding: 20px; border-radius: 3px; border-left: 3px solid #c8102e;">
        <p style="margin: 0; color: #111; font-weight: 500;">Role: ${readableRole}</p>
        <p style="margin: 8px 0 0; color: #666;">Access Email: ${to}</p>
        <p style="margin: 4px 0 0; color: #666;">Temp Password: <code style="background: #ececec; padding: 2px 6px; border-radius: 3px; color: #111;">${tempPassword}</code></p>
      </div>
      <br>
      <p style="color: #c8102e; font-size: 12px;"><strong>Required:</strong> You must update your password upon your first successful login.</p>
    `;

    const html = this.getTemplate(
      'Staff Onboarding',
      'Internal<br>Access<em> Ready.</em>',
      `Welcome aboard, ${name}. Your credentials for the CarCare Pro staff portal are below.`,
      name,
      body,
      'Login to your workspace to start managing workshop operations and customer services.',
      'Access Staff Portal',
      `${env.FRONTEND_URL}/login`
    );

    const mailOptions = {
      from: `"CarCare Pro" <${env.SMTP_USER}>`,
      to,
      subject: `Welcome to the Team — Staff Access Ready`,
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Employee welcome email sent to ${to}`);
    } catch (error) {
      console.error(`Failed to send employee welcome email:`, error);
    }
  }
}
