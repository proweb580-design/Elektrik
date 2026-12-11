import { notFound } from "next/navigation";

// Unknown paths under /ru or /uz render the localized 404 inside the site layout.
export default function CatchAll() {
  notFound();
}
