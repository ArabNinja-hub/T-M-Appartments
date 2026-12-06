import { BUSINESS_LEGAL_PLACEHOLDER, BUSINESS_NAME } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";

export const metadata = buildPageMetadata({
  title: "Privacy & Booking Enquiries",
  description:
    "How T & M Apartments handles booking enquiry data, cookies and availability confirmations.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  const lastReviewed = "Pre-launch draft — legal review required before public launch";

  return (
    <>
      <PageHero
        compact
        eyebrow="Privacy & Terms"
        title="Privacy & booking enquiry information."
        description="How we handle the details you share with us, and what a booking enquiry means."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy & Enquiries" }]}
      />

      <section className="py-14 sm:py-20">
        <Container className="max-w-3xl">
          <p className="border border-sand-deep bg-linen px-4 py-3 text-[12.5px] italic text-brass-deep">
            Placeholder policy draft ({lastReviewed}). Operator: {BUSINESS_LEGAL_PLACEHOLDER}.
          </p>

          <div className="prose-neutral mt-10 space-y-10 text-[15px] leading-relaxed text-stone">
            <section>
              <h2 className="font-serif text-3xl font-medium text-charcoal">1. Information we collect</h2>
              <p className="mt-3">
                When you submit a booking enquiry through {BUSINESS_NAME}, we collect the information
                you provide in the form: your name, email address, phone/WhatsApp number, preferred
                contact method, requested apartment, check-in and check-out dates, number of guests,
                and any optional message you include.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-medium text-charcoal">2. How we use your information</h2>
              <p className="mt-3">
                We use your details solely to respond to your accommodation enquiry, check
                availability, prepare a quote, coordinate your stay if you choose to confirm a
                booking, and maintain an internal record of guest communications. We do not sell
                your personal information or use enquiry submissions for unrelated third-party
                advertising.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-medium text-charcoal">3. Booking enquiries vs confirmed reservations</h2>
              <p className="mt-3">
                Submitting an enquiry form or sending a WhatsApp message does not create a confirmed
                reservation or guarantee availability. A stay is only confirmed once our team has
                verified availability, issued a quote or confirmation in writing, and any agreed
                confirmation steps have been completed directly with you.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-medium text-charcoal">4. No online card payments</h2>
              <p className="mt-3">
                This website does not collect credit or debit card details. Any deposit or payment
                arrangements for a confirmed stay are communicated directly by our team using
                verified business contact details.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-medium text-charcoal">5. Cookies, analytics & embedded maps</h2>
              <p className="mt-3">
                This website does not set advertising or tracking cookies. Administrative sign-in
                uses a strictly necessary session cookie visible only to site administrators. Google
                Maps embeds are only loaded on click once a verified property map has been
                configured; loading an embedded map is subject to Google&apos;s own privacy policy.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-medium text-charcoal">6. Your choices &amp; data requests</h2>
              <p className="mt-3">
                You may ask us to correct or delete your enquiry details, subject to any records we
                are required to retain for confirmed bookings or legal obligations. Contact us
                {settings.email ? (
                  <>
                    {" "}
                    at <a href={`mailto:${settings.email}`} className="text-charcoal underline">{settings.email}</a>
                  </>
                ) : (
                  " using our confirmed business contact channels (to be published prior to launch)"
                )}{" "}
                and include your enquiry reference if available.
              </p>
            </section>
          </div>
        </Container>
      </section>
    </>
  );
}
