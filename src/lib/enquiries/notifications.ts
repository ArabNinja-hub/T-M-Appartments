import { BUSINESS_NAME } from "@/config/site";
import { getSiteUrl, isResendConfigured } from "@/lib/env";
import type { BookingEnquiry, SiteSettings } from "@/lib/types";
import { calculateNights, escapeHtml, formatDisplayDate, pluralize } from "@/lib/utils";

export interface NotificationOutcome {
  businessEmailSent: boolean;
  guestEmailSent: boolean;
  skippedReason: string | null;
}

const PREFERRED_CONTACT_LABEL = {
  whatsapp: "WhatsApp",
  phone: "Phone call",
  email: "Email",
} as const;

export async function notifyNewEnquiry(
  enquiry: BookingEnquiry,
  settings: SiteSettings,
): Promise<NotificationOutcome> {
  if (!isResendConfigured()) {
    console.info(
      `[notifications] RESEND_API_KEY/EMAIL_FROM not set — enquiry ${enquiry.reference} saved to dashboard without email dispatch.`,
    );
    return {
      businessEmailSent: false,
      guestEmailSent: false,
      skippedReason: "Resend is not configured. Enquiry is stored in the admin dashboard.",
    };
  }

  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.EMAIL_FROM!;
  const siteUrl = getSiteUrl();
  const businessRecipient =
    (process.env.ENQUIRY_NOTIFICATION_EMAIL ?? "").trim() || settings.email.trim();
  const nights = calculateNights(enquiry.checkIn, enquiry.checkOut);

  const summaryRows = `
    <tr><td style="padding:8px 0;color:#5c574f;width:150px;">Reference</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(enquiry.reference)}</td></tr>
    <tr><td style="padding:8px 0;color:#5c574f;">Apartment</td><td style="padding:8px 0;">${escapeHtml(enquiry.apartmentName)}</td></tr>
    <tr><td style="padding:8px 0;color:#5c574f;">Check-in</td><td style="padding:8px 0;">${escapeHtml(formatDisplayDate(enquiry.checkIn))}</td></tr>
    <tr><td style="padding:8px 0;color:#5c574f;">Check-out</td><td style="padding:8px 0;">${escapeHtml(formatDisplayDate(enquiry.checkOut))} (${nights} ${pluralize(nights, "night")})</td></tr>
    <tr><td style="padding:8px 0;color:#5c574f;">Guests</td><td style="padding:8px 0;">${enquiry.guests}</td></tr>
  `;

  let businessEmailSent = false;
  let guestEmailSent = false;

  if (businessRecipient) {
    const adminUrl = `${siteUrl}/admin/enquiries/${enquiry.id}`;
    const { error } = await resend.emails.send({
      from,
      to: businessRecipient,
      replyTo: enquiry.email,
      subject: `New enquiry ${enquiry.reference} — ${enquiry.apartmentName} (${enquiry.checkIn} → ${enquiry.checkOut})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1f2521;line-height:1.5;">
          <h2 style="margin-bottom:4px;">New booking enquiry received</h2>
          <p style="margin-top:0;color:#8a6d3b;font-size:13px;"><strong>Action required:</strong> Verify availability before confirming this stay.</p>
          <table style="width:100%;border-collapse:collapse;border-top:1px solid #e6e1d8;border-bottom:1px solid #e6e1d8;margin:16px 0;">${summaryRows}</table>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:6px 0;color:#5c574f;width:150px;">Guest</td><td>${escapeHtml(enquiry.fullName)}</td></tr>
            <tr><td style="padding:6px 0;color:#5c574f;">Email</td><td><a href="mailto:${escapeHtml(enquiry.email)}">${escapeHtml(enquiry.email)}</a></td></tr>
            <tr><td style="padding:6px 0;color:#5c574f;">Phone / WhatsApp</td><td>${escapeHtml(enquiry.phone)}</td></tr>
            <tr><td style="padding:6px 0;color:#5c574f;">Preferred reply</td><td>${PREFERRED_CONTACT_LABEL[enquiry.preferredContact]}</td></tr>
          </table>
          ${
            enquiry.message
              ? `<div style="background:#f7f4ee;padding:14px;margin-top:16px;border-left:3px solid #a38556;"><strong>Guest message:</strong><br/>${escapeHtml(enquiry.message).replace(/\n/g, "<br/>")}</div>`
              : ""
          }
          <p style="margin-top:24px;"><a href="${escapeHtml(adminUrl)}" style="background:#1f2d26;color:#ffffff;padding:12px 20px;text-decoration:none;display:inline-block;">Open in admin dashboard</a></p>
        </div>
      `,
    });
    if (error) console.error("[notifications] Business email failed:", error.message);
    else businessEmailSent = true;
  } else {
    console.warn("[notifications] No ENQUIRY_NOTIFICATION_EMAIL or site email configured for business alert.");
  }

  const receiptUrl = `${siteUrl}/enquire/confirmation?ref=${encodeURIComponent(enquiry.reference)}`;
  const { error: guestError } = await resend.emails.send({
    from,
    to: enquiry.email,
    subject: `We received your enquiry (${enquiry.reference}) — ${BUSINESS_NAME}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1f2521;line-height:1.6;">
        <h2 style="margin-bottom:8px;">Thank you, ${escapeHtml(enquiry.fullName)}.</h2>
        <p>We have received your booking enquiry for <strong>${BUSINESS_NAME}</strong>.</p>
        <div style="background:#f7f4ee;border:1px solid #e6e1d8;padding:14px 16px;margin:18px 0;">
          <strong>This is not a confirmed reservation yet.</strong><br/>
          <span style="font-size:14px;color:#5c574f;">Our team will check availability for your dates and contact you via ${PREFERRED_CONTACT_LABEL[enquiry.preferredContact]} with a quote and confirmation details.</span>
        </div>
        <table style="width:100%;border-collapse:collapse;">${summaryRows}</table>
        <p style="margin-top:24px;font-size:14px;">Keep your reference number <strong>${escapeHtml(enquiry.reference)}</strong> handy if you contact us about this stay.</p>
        <p style="font-size:13px;color:#7a746b;"><a href="${escapeHtml(receiptUrl)}">View your enquiry receipt</a></p>
      </div>
    `,
  });
  if (guestError) console.error("[notifications] Guest acknowledgement failed:", guestError.message);
  else guestEmailSent = true;

  return { businessEmailSent, guestEmailSent, skippedReason: null };
}
