import { IconBrandGithubFilled, IconBrandGitlab, IconBrandGoogleFilled, IconZoomCancel } from "@tabler/icons-react";
import { oauthRedirectRequest } from "@/client/auth";
import { rememberLoginNext } from "@/utils/safe-path";
import { showSnackbar } from "@/components/ui/snackbar";

export default function ProviderButton(props: {
  provider: string;
  toggler: React.Dispatch<React.SetStateAction<boolean>>;
  toggled: boolean;
  snackbar?: React.RefObject<null>;
}) {
  const goToProviderAuth = async() => {
    props.toggler(false);
    rememberLoginNext();
    const res = await oauthRedirectRequest(props.provider).catch(() => null);

    if(!res || res.status !== 200 || !res.data?.url) {
      props.toggler(true);
      if(props.snackbar) {
        showSnackbar(res?.data?.message ?? `Sign in with ${props.provider} is not available`, "warn", props.snackbar);
      }
      return;
    }

    const data = res.data;
    window.location.href = data.url;
  }

  return (
    <button
    type="button"
    onClick={() => {
      goToProviderAuth();
    }}
    disabled={props.toggled ? false : true}
    className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-transparent py-2 text-sm font-medium text-text transition-[background-color,border-color] duration-150 hover:border-border-hover hover:bg-surface-hover disabled:cursor-wait disabled:opacity-60">
      {
        props.provider === "Github" ? (
          <IconBrandGithubFilled
          size={18}
          aria-hidden />
        ) : props.provider === "Google" ? (
          <IconBrandGoogleFilled
          size={18}
          aria-hidden />
        ) : props.provider === "Gitlab" ? (
          <IconBrandGitlab
          size={18}
          aria-hidden />
        ) : (
          <IconZoomCancel
          size={18}
          aria-hidden />
        )
      }

      <span>
        { props.provider }
      </span>
    </button>
  )
}
