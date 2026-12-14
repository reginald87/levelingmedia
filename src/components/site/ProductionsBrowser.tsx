"use client";

import { useMemo, useState } from "react";
import type { Project } from "@prisma/client";
import Link from "next/link";
import { PRODUCTION_STATUSES } from "@/lib/studio";
import { ProjectCard } from "./SiteSections";

export function ProductionsBrowser({ projects }: { projects: Project[] }) {
  const [status, setStatus] = useState("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const statusOk = status === "ALL" || project.status.toUpperCase() === status;
      const hay = `${project.title} ${project.type} ${project.tagline} ${project.logline} ${project.status}`.toLowerCase();
      return statusOk && (!q || hay.includes(q));
    });
  }, [projects, query, status]);

  return (
    <section className="productions-index section-pad">
      <div className="section-kicker">
        <span>THE SLATE</span>
        <span className="gold-dot" />
      </div>
      <div className="productions-tools" data-reveal>
        <div className="productions-filters" aria-label="Filter productions">
          <button type="button" className={`filter-pill${status === "ALL" ? " active" : ""}`} onClick={() => setStatus("ALL")}>All</button>
          {PRODUCTION_STATUSES.map((item) => (
            <button key={item} type="button" className={`filter-pill${status === item ? " active" : ""}`} onClick={() => setStatus(item)}>{item}</button>
          ))}
        </div>
        <label className="productions-search">
          <span>Search slate</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title, genre, status" />
        </label>
      </div>
      <p className="productions-count" data-reveal>{filtered.length} {filtered.length === 1 ? "production" : "productions"}</p>
      {filtered.length > 0 ? (
        <div className="project-grid">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="news-empty" data-reveal>
          <span>NO MATCH</span>
          <p>No productions match this filter. <Link className="inline-link" href="/productions">Clear filters</Link></p>
        </div>
      )}
    </section>
  );
}
