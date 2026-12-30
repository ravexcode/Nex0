import { permanentRedirect } from "next/navigation";

// Support now lives on one page. Settings and older links still use this path.
export default function Page() {
  permanentRedirect("/support?type=suggestion");
}
