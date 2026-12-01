"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import { Icon } from "@/lib/icons";

export function LoginForm() {
  const [err, act, busy] = useActionState(loginAction, null);
  return (
    <form action={act} className="mt-10 space-y-5">
      <label className={`fld ${err ? "bad" : ""}`} style={{ ["--pad" as string]: "32px" }}>
        <span className="fi">
          <Icon name="lock" size="sm" />
        </span>
        <input type="password" name="password" placeholder="••••••••" required autoFocus autoComplete="current-password" />
        <span className="fl">Fjalëkalimi</span>
      </label>
      {err && (
        <p className="flex items-center gap-2 text-[14px] font-medium text-clay">
          <Icon name="x" size="sm" /> {err}
        </p>
      )}
      <button disabled={busy} className="btn btn-dark w-full">
        {busy ? "Duke hyrë..." : "Hyr në panel"} <Icon name="arrow" size="sm" />
      </button>
    </form>
  );
}
