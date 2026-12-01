"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import JobCard, { readSaved } from "./JobCard";
import { BUDGET_BANDS, EXPERIENCE, SORTS, TYPES } from "@/lib/constants";
import type { Facets, JobListResponse, JobSummary, SortKey } from "@/lib/types";

type Remote = "all" | "remote" | "onsite";

const PAGE_SIZE = 9;

function SkeletonCard() {
  return (
    <div className="jobcard jobcard--skeleton" aria-hidden>
      <div className="sk sk--logo" />
      <div className="sk sk--line" />
      <div className="sk sk--line sk--short" />
      <div className="sk sk--block" />
      <div className="sk sk--line sk--short" />
    </div>
  );
}

export default function JobsBrowser() {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [levels, setLevels] = useState<string[]>([]);
  const [remote, setRemote] = useState<Remote>("all");
  const [minBudget, setMinBudget] = useState(0);
  const [maxBudget, setMaxBudget] = useState(0);
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [tookMs, setTookMs] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [facets, setFacets] = useState<Facets | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [drawer, setDrawer] = useState(false);

  const firstLoad = useRef(true);

  // hydrate filters from the URL once
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const list = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);

    setQuery(params.get("q") ?? "");
    setDebounced(params.get("q") ?? "");
    setCategories(list("category"));
    setTypes(list("type"));
    setLevels(list("experience"));
    const remoteParam = params.get("remote");
    setRemote(remoteParam === "remote" || remoteParam === "onsite" ? remoteParam : "all");
    setMinBudget(Number(params.get("min")) || 0);
    setMaxBudget(Number(params.get("max")) || 0);
    const sortParam = params.get("sort") as SortKey | null;
    if (sortParam && SORTS.some((option) => option.value === sortParam)) setSort(sortParam);
    setSavedIds(readSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<number[]>).detail;
      setSavedIds(detail ?? readSaved());
    };
    window.addEventListener("skillbridge:saved", sync);
    return () => window.removeEventListener("skillbridge:saved", sync);
  }, []);

  useEffect(() => {
    fetch("/api/facets")
      .then((response) => response.json())
      .then((data: Facets) => setFacets(data))
      .catch(() => undefined);
  }, []);

  // debounce the search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(query);
      setPage(1);
    }, 320);
    return () => clearTimeout(timer);
  }, [query]);

  // keep the URL shareable
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (debounced.trim()) params.set("q", debounced.trim());
    if (categories.length) params.set("category", categories.join(","));
    if (types.length) params.set("type", types.join(","));
    if (levels.length) params.set("experience", levels.join(","));
    if (remote !== "all") params.set("remote", remote);
    if (minBudget) params.set("min", String(minBudget));
    if (maxBudget) params.set("max", String(maxBudget));
    if (sort !== "newest") params.set("sort", sort);
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [ready, debounced, categories, types, levels, remote, minBudget, maxBudget, sort]);

  const savedKey = savedOnly ? savedIds.join(",") : "";

  useEffect(() => {
    if (!ready) return;

    if (savedOnly && savedIds.length === 0) {
      setJobs([]);
      setTotal(0);
      setPages(1);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams();
    if (debounced.trim()) params.set("q", debounced.trim());
    if (categories.length) params.set("category", categories.join(","));
    if (types.length) params.set("type", types.join(","));
    if (levels.length) params.set("experience", levels.join(","));
    if (remote !== "all") params.set("remote", remote);
    if (minBudget) params.set("minBudget", String(minBudget));
    if (maxBudget) params.set("maxBudget", String(maxBudget));
    if (savedOnly) params.set("ids", savedIds.join(","));
    params.set("sort", savedOnly ? "newest" : sort);
    params.set("page", String(page));
    params.set("limit", String(savedOnly ? Math.max(savedIds.length, 3) : PAGE_SIZE));

    if (page === 1) setLoading(true);
    else setLoadingMore(true);
    setError("");

    fetch(`/api/jobs?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Could not load briefs.");
        return payload as JobListResponse;
      })
      .then((payload) => {
        setTookMs(payload.tookMs);
        setTotal(payload.total);
        setPages(payload.pages);
        setJobs((current) =>
          page === 1
            ? payload.jobs
            : [...current, ...payload.jobs.filter((job) => !current.some((item) => item.id === job.id))],
        );
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        setLoading(false);
        setLoadingMore(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, debounced, categories, types, levels, remote, minBudget, maxBudget, sort, page, savedOnly, savedKey]);

  const toggle = (value: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    setPage(1);
  };

  const activeBand = useMemo(
    () => BUDGET_BANDS.findIndex((band) => band.min === minBudget && band.max === maxBudget),
    [minBudget, maxBudget],
  );

  const chips = useMemo(() => {
    const list: { key: string; label: string; clear: () => void }[] = [];
    categories.forEach((category) =>
      list.push({
        key: `cat-${category}`,
        label: category,
        clear: () => {
          setCategories((current) => current.filter((item) => item !== category));
          setPage(1);
        },
      }),
    );
    types.forEach((type) =>
      list.push({
        key: `type-${type}`,
        label: type,
        clear: () => {
          setTypes((current) => current.filter((item) => item !== type));
          setPage(1);
        },
      }),
    );
    levels.forEach((level) =>
      list.push({
        key: `level-${level}`,
        label: level,
        clear: () => {
          setLevels((current) => current.filter((item) => item !== level));
          setPage(1);
        },
      }),
    );
    if (remote !== "all") {
      list.push({
        key: "remote",
        label: remote === "remote" ? "Remote" : "On-site",
        clear: () => {
          setRemote("all");
          setPage(1);
        },
      });
    }
    if (minBudget || maxBudget) {
      list.push({
        key: "budget",
        label: `${minBudget ? `₹${minBudget.toLocaleString("en-IN")}+` : "Any"} → ${
          maxBudget ? `₹${maxBudget.toLocaleString("en-IN")}` : "∞"
        }`,
        clear: () => {
          setMinBudget(0);
          setMaxBudget(0);
          setPage(1);
        },
      });
    }
    if (debounced.trim()) {
      list.push({
        key: "q",
        label: `“${debounced.trim()}”`,
        clear: () => {
          setQuery("");
          setDebounced("");
          setPage(1);
        },
      });
    }
    return list;
  }, [categories, types, levels, remote, minBudget, maxBudget, debounced]);

  const clearAll = () => {
    setQuery("");
    setDebounced("");
    setCategories([]);
    setTypes([]);
    setLevels([]);
    setRemote("all");
    setMinBudget(0);
    setMaxBudget(0);
    setSort("newest");
    setSavedOnly(false);
    setPage(1);
  };

  const filterCount =
    categories.length + types.length + levels.length + (remote !== "all" ? 1 : 0) + (minBudget || maxBudget ? 1 : 0);

  return (
    <div className="shell jobs-shell">
      <header className="jobs-head">
        <p className="eyebrow">
          <span className="pulse" aria-hidden />
          the board · updated live
        </p>
        <h1>
          Find work that <em>pays</em>.
        </h1>
        <p className="jobs-head__lede">
          {facets ? facets.total : 30}+ open briefs from creators, studios and small teams. Filter
          by budget, skill and setup — every listing is fixed-scope and escrow-protected.
        </p>
        <div className="jobs-head__meta">
          <span>
            <strong>{facets?.total ?? "—"}</strong> open briefs
          </span>
          <span>
            <strong>{facets?.remoteCount ?? "—"}</strong> remote friendly
          </span>
          <span>
            <strong>{facets?.categories.length ?? "—"}</strong> categories
          </span>
          <span className="jobs-head__api">sorted &amp; filtered in SQL · server-side</span>
        </div>
      </header>

      <div className="jobs-layout">
        <aside className={`filters ${drawer ? "is-open" : ""}`} aria-label="Filter briefs">
          <div className="filters__head">
            <h2>Filters</h2>
            <button type="button" className="filters__clear" onClick={clearAll}>
              Reset
            </button>
            <button type="button" className="filters__close" onClick={() => setDrawer(false)} aria-label="Close filters">
              ✕
            </button>
          </div>

          <div className="filters__group">
            <h3>Category</h3>
            <div className="filters__list">
              {(facets?.categories ?? []).map((category) => (
                <label className="check" key={category.name}>
                  <input
                    type="checkbox"
                    checked={categories.includes(category.name)}
                    onChange={() => toggle(category.name, categories, setCategories)}
                  />
                  <span className="check__box" aria-hidden />
                  <span className="check__label">{category.name}</span>
                  <span className="check__count">{category.count}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filters__group">
            <h3>Work setup</h3>
            <div className="segmented">
              {(["all", "remote", "onsite"] as Remote[]).map((option) => (
                <button
                  type="button"
                  key={option}
                  className={remote === option ? "is-on" : ""}
                  onClick={() => {
                    setRemote(option);
                    setPage(1);
                  }}
                >
                  {option === "all" ? "All" : option === "remote" ? "Remote" : "On-site"}
                </button>
              ))}
            </div>
          </div>

          <div className="filters__group">
            <h3>Budget</h3>
            <div className="filters__bands">
              {BUDGET_BANDS.map((band) => (
                <button
                  type="button"
                  key={band.label}
                  className={activeBand === BUDGET_BANDS.indexOf(band) ? "is-on" : ""}
                  onClick={() => {
                    setMinBudget(band.min);
                    setMaxBudget(band.max);
                    setPage(1);
                  }}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filters__group">
            <h3>Experience</h3>
            <div className="filters__list">
              {EXPERIENCE.map((level) => {
                const count = facets?.experience.find((item) => item.name === level)?.count;
                return (
                  <label className="check" key={level}>
                    <input
                      type="checkbox"
                      checked={levels.includes(level)}
                      onChange={() => toggle(level, levels, setLevels)}
                    />
                    <span className="check__box" aria-hidden />
                    <span className="check__label">{level}</span>
                    {count ? <span className="check__count">{count}</span> : null}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="filters__group">
            <h3>Engagement</h3>
            <div className="filters__list">
              {TYPES.map((type) => (
                <label className="check" key={type}>
                  <input
                    type="checkbox"
                    checked={types.includes(type)}
                    onChange={() => toggle(type, types, setTypes)}
                  />
                  <span className="check__box" aria-hidden />
                  <span className="check__label">{type}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {drawer && <button type="button" className="filters__scrim" onClick={() => setDrawer(false)} aria-label="Close filters" />}

        <div className="jobs-main">
          <div className="toolbar">
            <div className="searchbox">
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
                <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search roles, skills, studios…"
                aria-label="Search briefs"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  ✕
                </button>
              )}
            </div>

            <div className="toolbar__right">
              <button
                type="button"
                className={`pill ${savedOnly ? "is-on" : ""}`}
                onClick={() => {
                  setSavedOnly((value) => !value);
                  setPage(1);
                }}
                aria-pressed={savedOnly}
              >
                Saved {savedIds.length ? `· ${savedIds.length}` : ""}
              </button>

              <label className="sortbox">
                <span>Sort</span>
                <select value={sort} onChange={(event) => { setSort(event.target.value as SortKey); setPage(1); }}>
                  {SORTS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <button type="button" className="pill pill--filters" onClick={() => setDrawer(true)}>
                Filters {filterCount ? `· ${filterCount}` : ""}
              </button>
            </div>
          </div>

          <div className="jobs-meta">
            <p>
              {loading ? "Querying…" : `${total} brief${total === 1 ? "" : "s"}`}
              {tookMs !== null && !loading && <span className="jobs-meta__ms"> · API {tookMs}ms</span>}
            </p>
            {chips.length > 0 && (
              <div className="chips">
                {chips.map((chip) => (
                  <button type="button" key={chip.key} className="chip" onClick={chip.clear}>
                    {chip.label} <span aria-hidden>✕</span>
                  </button>
                ))}
                <button type="button" className="chip chip--clear" onClick={clearAll}>
                  Clear all
                </button>
              </div>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}

          {loading ? (
            <div className="jobgrid">
              {Array.from({ length: 6 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty glass">
              <span className="empty__mark" aria-hidden>
                ◍
              </span>
              <h3>{savedOnly ? "No saved briefs yet." : "No briefs match that mix."}</h3>
              <p>
                {savedOnly
                  ? "Tap the bookmark on any brief and it lands here."
                  : "Loosen a filter or search a broader skill — the board moves fast."}
              </p>
              <button type="button" className="btn btn--ghost" onClick={clearAll}>
                Reset filters
              </button>
            </div>
          ) : (
            <div className="jobgrid">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          {!loading && jobs.length > 0 && page < pages && (
            <div className="pager">
              <button
                type="button"
                className="btn btn--glass"
                onClick={() => setPage((value) => value + 1)}
                disabled={loadingMore}
              >
                {loadingMore ? "Loading…" : `Load more briefs (${total - jobs.length} left)`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
