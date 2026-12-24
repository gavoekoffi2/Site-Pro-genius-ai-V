/** Liste réglée, une ligne par élément. */
export default function Rows({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map((t) => (
        <li key={t} className="rv display t-lg border-t border-line py-6 last:border-b md:py-8">
          {t}
        </li>
      ))}
    </ul>
  );
}
