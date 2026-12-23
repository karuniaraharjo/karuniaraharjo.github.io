"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const homeLimit = 3;

export default function ExpandableGrid({ children, className, id, showMore, showLess }) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = children.length > homeLimit;
  const Icon = expanded ? ChevronUp : ChevronDown;

  return <>
    <div id={id} className={className}>
      {expanded ? children : children.slice(0, homeLimit)}
    </div>
    {canExpand && <button
      type="button"
      className="button secondary section-toggle"
      aria-expanded={expanded}
      aria-controls={id}
      onClick={() => setExpanded((previous) => !previous)}
    >
      {expanded ? showLess : showMore}
      <Icon size={17} aria-hidden="true" />
    </button>}
  </>;
}
