import Link from "next/link";
import type { Cao } from "../../lib/caos";

/** Small line under a calculator that points site owners to the embed code, for one cao on a cao page. */
export default function EmbedCta({ className = "shell", cao }: { className?: string; cao?: Cao }) {
  return <p className={`embed-cta ${className}`}>
    {cao
      ? <><span>Schrijf je voor mensen met de {cao.name.replace(/^Cao /, "cao ")}?</span> <Link href={`/insluiten#cao=${cao.id}`}>Zet deze calculator met hun cao gratis op je eigen site →</Link></>
      : <><span>Schrijf je over salaris of werk?</span> <Link href="/insluiten">Zet deze calculator gratis op je eigen site →</Link></>}
  </p>;
}
