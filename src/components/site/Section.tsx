import { Icon } from "@/lib/icons";
import { Words } from "./Words";

/** Titulli i seksionit: etiketë me ikonë, titull me pjesë të theksuar dhe diçka në të djathtë. */
export function SectionHead({
  icon,
  eyebrow,
  title,
  accent,
  right,
  center,
  light,
}: {
  icon: string;
  eyebrow: string;
  title: string;
  accent: string;
  right?: React.ReactNode;
  center?: boolean;
  light?: boolean;
}) {
  return (
    <div className={`flex flex-wrap items-end gap-6 ${center ? "justify-center text-center" : "justify-between"}`}>
      <div className={center ? "mx-auto max-w-[760px]" : "max-w-[720px]"}>
        <p className={`eyebrow rv ${center ? "justify-center" : ""} ${light ? "text-peach" : ""}`}>
          <Icon name={icon} size="sm" /> {eyebrow}
        </p>
        <h2 className="split mt-5 font-display text-[clamp(34px,5vw,62px)] leading-[1.04]">
          <Words text={title} />
          <em className={light ? "text-peach" : "text-rose"}>
            <Words text={accent} base={0.2} />
          </em>
        </h2>
      </div>
      {right}
    </div>
  );
}
