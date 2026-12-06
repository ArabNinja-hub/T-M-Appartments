import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow text-brass-deep">Error 404</p>
        <h1 className="mt-4 font-serif text-5xl font-medium text-charcoal sm:text-6xl">
          This page has checked out.
        </h1>
        <p className="mt-5 text-stone">
          We couldn&apos;t find the page you were looking for. Explore our apartments or send us your
          dates and we&apos;ll help you find the right stay.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/accommodation">Explore Apartments</ButtonLink>
          <ButtonLink href="/" variant="secondary">
            Return Home
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
