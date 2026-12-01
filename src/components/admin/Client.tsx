"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/lib/icons";

export function Submit({ children, className = "btn btn-dark" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={className}>
      {pending ? "Duke ruajtur..." : children}
    </button>
  );
}

export function ConfirmButton({ msg, children, className }: { msg: string; children: React.ReactNode; className?: string }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(msg)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

/** Zgjedhja e fotove me parapamje para ngarkimit. */
export function ImagePicker({ form }: { form: string }) {
  const [urls, setUrls] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={() => setOver(false)}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-[20px] border-2 border-dashed px-4 py-8 text-center transition ${over ? "border-rose bg-blush" : "border-ink/15 hover:border-rose hover:bg-blush/40"}`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-rose">
          <Icon name="image" />
        </span>
        <span className="mt-3 text-[14px] font-bold">Shtoni foto</span>
        <span className="mt-1 text-[13px] text-soft">JPG, PNG ose WEBP, deri 4 MB secila</span>
        <input
          form={form}
          type="file"
          name="images"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => {
            urls.forEach(URL.revokeObjectURL);
            setUrls(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)));
          }}
        />
      </label>
      {urls.length > 0 && (
        <div className="mt-3">
          <p className="text-[13px] font-semibold text-rose">{urls.length} foto gati, ruani produktin që të ngarkohen.</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {urls.map((u) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
