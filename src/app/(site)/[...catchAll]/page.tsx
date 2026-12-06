import { notFound } from "next/navigation";

/** Ensures unknown public URLs render the branded 404 inside the public site layout. */
export default function CatchAllNotFound() {
  notFound();
}
