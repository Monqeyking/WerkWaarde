"use client";

import { useEffect, useId, useState } from "react";
import CopyCode from "./CopyCode";
import { caosBySector } from "../../lib/cao-pages";
import { findCao, readPrefillCao } from "../../lib/caos";
import { EMBED_HEIGHT, embedPath, embedSnippet } from "../../lib/embed";

const groups = caosBySector();

/** Preview and code of the embed, optionally preset to one cao (also from /insluiten#cao=…). */
export default function EmbedBuilder() {
  const [caoId, setCaoId] = useState("");
  const selectId = useId();
  const cao = findCao(caoId) ?? undefined;
  // A cao page links here as /insluiten#cao=metalektro.
  useEffect(() => {
    const apply = () => {
      const preset = readPrefillCao(new URL(window.location.href));
      if (preset) setCaoId(preset.id);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  return <>
    <div className="field embed-cao-choice">
      <span className="field-label"><label htmlFor={selectId}>Voor één cao (optioneel)</label></span>
      <span className="input-wrap"><select id={selectId} value={caoId} onChange={(event) => setCaoId(event.target.value)}>
        <option value="">Geen: bezoekers kiezen zelf hun cao</option>
        {groups.map((group) => <optgroup key={group.sector} label={group.sector}>
          {group.caos.map((option) => <option key={option.id} value={option.id}>{option.name.replace(/^Cao /, "")}</option>)}
        </optgroup>)}
      </select></span>
    </div>
    <p className="choice-note">{cao
      ? <>De calculator opent met de {cao.name.replace(/^Cao /, "cao ")} gekozen: pensioenpremie, vakantiegeld en eventuele 13e maand rekenen meteen mee. Je bezoeker kan de cao nog wijzigen.</>
      : <>Kies een cao als je site over één sector gaat, bijvoorbeeld voor een vakbond, een HR-afdeling of een vakblad.</>}</p>
    <iframe className="embed-preview" src={embedPath(cao)} title="Voorbeeld: bruto-nettocalculator van Nettoplaatje" data-nettoplaatje style={{ height: EMBED_HEIGHT }} />
    <p>Kopieer deze code en plak hem op de plek waar de calculator moet komen, bijvoorbeeld in een blok ‘Aangepaste HTML’ in WordPress.</p>
    <CopyCode code={embedSnippet(cao)} />
  </>;
}
