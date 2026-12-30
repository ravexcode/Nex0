import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { keepDashboardLocally, loadDashboard, saveDashboard, syncDashboard } from "@/modules/user.module";
import type { DashboardLayout } from "@/types/dashboard.types";
import type { UserData } from "@/types/user.types";
import { DEFAULT_LAYOUT } from "@/utils/dashboard-layout";

/**
 * The user's widgets. Each change is written to this browser at once and sent to
 * the server by save(), or when the page goes away with changes still waiting.
 */
export function useDashboardLayout(user: UserData, snackbar: React.RefObject<null>) {
  const router = useRouter();
  const [initial] = useState(() => loadDashboard(user));
  // null means the default layout.
  const [layout, setLayout] = useState(initial.layout);
  const server = useRef(initial.server);
  const pending = useRef<{ layout: DashboardLayout | null } | null>(null);

  useEffect(() => {
    syncDashboard(router, user).then((result) => {
      if (result === "saved") server.current = initial.layout;
    });

    return () => {
      const unsent = pending.current;
      if (!unsent) return;
      pending.current = null;
      saveDashboard(router, user.id, unsent.layout);
    };
  }, [router, user, initial]);

  function change(next: DashboardLayout | null) {
    setLayout(next);
    pending.current = { layout: next };
    keepDashboardLocally(user.id, next, server.current);
  }

  async function save() {
    const unsent = pending.current;
    if (!unsent) return;
    pending.current = null;
    const result = await saveDashboard(router, user.id, unsent.layout, snackbar);
    if (result === "saved") server.current = unsent.layout;
  }

  return { widgets: layout ?? DEFAULT_LAYOUT, isDefault: layout === null, change, save };
}
