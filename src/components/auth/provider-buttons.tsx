import { GithubIcon } from "@/components/ui/brand-icons";
import { oauthRedirectRequest } from "@/client/auth";
import { rememberLoginNext } from "@/utils/safe-path";
import { showSnackbar } from "@/components/ui/snackbar";

// GitHub is the only OAuth provider.
export default function GithubButton(props: {
  toggler: React.Dispatch<React.SetStateAction<boolean>>;
  toggled: boolean;
  snackbar?: React.RefObject<null>;
}) {
  const goToProviderAuth = async() => {
    props.toggler(false);
    rememberLoginNext();
    const res = await oauthRedirectRequest("Github").catch(() => null);

    if(!res || res.status !== 200 || !res.data?.url) {
      props.toggler(true);
      if(props.snackbar) {
        showSnackbar(res?.data?.message ?? "Sign in with GitHub is not available", "warn", props.snackbar);
      }
      return;
    }

    window.location.href = res.data.url;
  }

  return (
    <button
    type="button"
    onClick={() => {
      goToProviderAuth();
    }}
    disabled={!props.toggled}
    className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface text-sm font-medium text-text transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60">
      <GithubIcon size={16} />
      Continue with GitHub
    </button>
  )
}
