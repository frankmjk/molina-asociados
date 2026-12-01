import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "center" | "start";
  id?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, lead, align = "center", id, className }: Props) {
  const center = align === "center";
  return (
    <Reveal className={cn("max-w-3xl", center && "mx-auto text-center", className)}>
      <p className={cn("eyebrow", center && "justify-center")}>{eyebrow}</p>
      <h2 id={id} className="type-h2 mt-4 font-semibold text-fg">
        {title}
      </h2>
      {lead ? <p className="type-lead mt-5 text-muted">{lead}</p> : null}
    </Reveal>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10", className)}>{children}</div>;
}
