import { ButtonLink } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-lg border border-sand bg-white px-6 py-16 text-center">
      <p className="eyebrow text-brass-deep">Not found</p>
      <h1 className="mt-3 font-serif text-4xl font-medium text-charcoal">This record could not be found.</h1>
      <p className="mt-3 text-sm text-stone">
        It may have been deleted or the link is incomplete. Return to the dashboard to continue.
      </p>
      <div className="mt-6 flex justify-center">
        <ButtonLink href="/admin" size="sm">Back to Overview</ButtonLink>
      </div>
    </div>
  );
}
