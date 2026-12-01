"use client";

import { useState } from "react";
import { Icon } from "@/lib/icons";
import { STORE } from "@/lib/config";

export function LotChecker() {
  const [v, setV] = useState("");
  const [res, setRes] = useState<null | boolean>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setRes(v.trim().length >= 5);
      }}
      className="rv mt-10 rounded-[24px] bg-cocoal p-6 ring-1 ring-paper/10"
    >
      <p className="eyebrow text-peach">
        <Icon name="scan" size="sm" /> Verifikoni produktin tuaj
      </p>
      <p className="mt-2 text-[14px] text-paper/75">Shkruani kodin e lotit që ndodhet në fund të paketimit.</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="flex h-[52px] w-full flex-none items-center gap-3 rounded-full bg-paper/10 px-5 ring-1 ring-paper/15 focus-within:ring-peach sm:w-auto sm:flex-1">
          <Icon name="search" size="sm" className="text-paper/60" />
          <input
            value={v}
            onChange={(e) => {
              setV(e.target.value);
              setRes(null);
            }}
            placeholder="P.sh. AN24K113"
            className="h-full w-full min-w-0 bg-transparent uppercase tracking-[0.08em] text-paper outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-paper/45"
          />
        </label>
        <button className="btn btn-light">Verifiko</button>
      </div>
      <p className="mt-4 min-h-[22px] text-[14px]">
        {res === true && (
          <span className="flex items-center gap-2 font-semibold text-peach">
            <Icon name="check" size="sm" /> Faleminderit. Na e dërgoni kodin në WhatsApp {STORE.whatsapp} dhe ju konfirmojmë origjinën brenda ditës.
          </span>
        )}
        {res === false && <span className="text-blush">Kodi duket i shkurtër. Kontrollojeni në fund të paketimit.</span>}
      </p>
    </form>
  );
}
