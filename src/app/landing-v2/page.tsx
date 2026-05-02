import { permanentRedirect } from "next/navigation";

/** Old preview URL — home now uses this design. */
export default function LandingV2RedirectPage() {
  permanentRedirect("/");
}
