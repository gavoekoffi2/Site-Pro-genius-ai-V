import type { CSSProperties, ElementType } from "react";

/** Titre dont chaque mot monte derrière sa ligne en s’élargissant. */
export default function Title({
  children,
  as: Tag = "h2",
  className = "",
}: {
  children: string;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`display rv-title ${className}`}>
      {children.split(" ").map((w, i) => (
        <span key={i}>
          <span className="word" style={{ "--i": i } as CSSProperties}>
            <span>{w}</span>
          </span>{" "}
        </span>
      ))}
    </Tag>
  );
}
