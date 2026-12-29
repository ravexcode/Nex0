import animationClose from "@/utils/animation-close";

export default function SnackBar({ ref } : { ref :React.RefObject<null> }) {
  return (
    <div
    role="status"
    aria-live="polite"
    aria-atomic="true"
    className="pointer-events-none fixed bottom-4 left-1/2 z-100 hidden w-max max-w-120 -translate-x-1/2 rounded-md border border-border bg-surface-hover px-4 py-2 text-center text-sm font-medium text-text shadow-[0_8px_24px_rgb(0_0_0_/_0.35),0_2px_6px_rgb(0_0_0_/_0.25)]"
    ref={ref}>
    </div>
  )
}

export function showSnackbar(
  message: string,
  type: "valid" | "warn" | "critic",
  snackbar: React.RefObject<null>
) {
  if(!snackbar.current) return;

  const current : HTMLElement = snackbar.current;
  current.classList.remove("bg-green-600");
  current.classList.remove("bg-orange-600");
  current.classList.remove("bg-red-600");
  current.classList.remove("border-success");
  current.classList.remove("border-warning");
  current.classList.remove("border-danger");

  if(current.classList.contains("animate-fade-out-down")) current.classList.remove("animate-fade-out-down");

  const tone = type === "valid" ? "border-success" : type === "warn" ? "border-warning" : "border-danger";

  current.innerText = message;

  current.classList.add(tone);

  current.classList.replace("hidden", "block");

  const interval = setInterval(hideSnackbar, 2000);

  function hideSnackbar() {
    current.classList.add("animate-fade-out-down");
    animationClose(
      current,
      "fade-out-down",
      "block",
      "hidden"
    );
    clearInterval(interval);
    return;
  }
}
