import React from "react";
import { useWords, useWorld, type SectionId } from "../../realm/words";

type SectionHeaderProps = {
  section: Exclude<SectionId, "home">;
};

/** A plain title anyone understands, with a line under it in the voice of the chosen world. */
const SectionHeader: React.FC<SectionHeaderProps> = ({ section }) => {
  const world = useWorld();
  const [title, line] = useWords().heads[section];
  return (
    <header className={`world-head world-head--${world}`}>
      {world === "souls" ? (
        <svg className="world-head__sword" viewBox="0 0 420 34" aria-hidden="true">
          <path d="M150 17H8L0 17L10 13H150ZM270 17H412L420 17L410 13H270Z" fill="currentColor" opacity=".55" />
          <path d="M150 17H8L0 17L10 21H150ZM270 17H412L420 17L410 21H270Z" fill="currentColor" opacity=".3" />
          <path d="M150 8V26M270 8V26" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path className="world-head__flame" d="M210 1C214 9 222 13 221 22C220 29 215 32 210 32C204 32 199 29 199 22C199 16 204 14 205 8C207 9 209 5 210 1Z" fill="var(--fire2)" />
          <path d="M210 14C212 18 215 20 214 25C213 29 211 30 210 30C207 30 205 28 206 24C206 21 209 19 210 14Z" fill="var(--fire3)" />
          <path d="M176 17L184 9L192 17L184 25ZM228 17L236 9L244 17L236 25Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      ) : null}
      <h2 className="world-head__title">{title}</h2>
      <p className="world-head__line">{line}</p>
    </header>
  );
};

export default SectionHeader;
