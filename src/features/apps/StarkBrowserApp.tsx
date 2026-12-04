"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, ExternalLink, Globe, Plus, RotateCw, Shield, X } from "lucide-react";
import { Button, StatusBadge } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  history: string[];
  historyIndex: number;
}

export function StarkBrowserApp() {
  const bookmarks = useWorkspaceDataStore((s) => s.browserBookmarks);
  const history = useWorkspaceDataStore((s) => s.browserHistory);
  const addBrowserHistory = useWorkspaceDataStore((s) => s.addBrowserHistory);
  const addBrowserBookmark = useWorkspaceDataStore((s) => s.addBrowserBookmark);

  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: "tab-1",
      title: "New Tab",
      url: "tsos://home",
      history: ["tsos://home"],
      historyIndex: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState("tab-1");
  const [addressInput, setAddressInput] = useState("tsos://home");
  const [reloadNonce, setReloadNonce] = useState(0);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0]!;

  const navigateTo = (rawUrl: string) => {
    let target = rawUrl.trim();
    if (!target) return;

    if (!target.startsWith("http://") && !target.startsWith("https://") && !target.startsWith("tsos://")) {
      if (target.includes(".") && !target.includes(" ")) {
        target = `https://${target}`;
      } else {
        target = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(target)}`;
      }
    }

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        const sliced = tab.history.slice(0, tab.historyIndex + 1);
        return {
          ...tab,
          url: target,
          title: target.replace(/^https?:\/\//, "").split("/")[0] || "New Tab",
          history: [...sliced, target],
          historyIndex: sliced.length,
        };
      }),
    );
    setAddressInput(target);
    addBrowserHistory(target);
  };

  const goBack = () => {
    if (activeTab.historyIndex <= 0) return;
    const nextIdx = activeTab.historyIndex - 1;
    const url = activeTab.history[nextIdx] ?? "tsos://home";
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url, historyIndex: nextIdx } : t)),
    );
    setAddressInput(url);
  };

  const goForward = () => {
    if (activeTab.historyIndex >= activeTab.history.length - 1) return;
    const nextIdx = activeTab.historyIndex + 1;
    const url = activeTab.history[nextIdx] ?? "tsos://home";
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url, historyIndex: nextIdx } : t)),
    );
    setAddressInput(url);
  };

  const addTab = () => {
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [
      ...prev,
      { id, title: "New Tab", url: "tsos://home", history: ["tsos://home"], historyIndex: 0 },
    ]);
    setActiveTabId(id);
    setAddressInput("tsos://home");
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) {
      const freshId = id === "tab-1" ? "tab-home" : "tab-1";
      setTabs([
        {
          id: freshId,
          title: "New Tab",
          url: "tsos://home",
          history: ["tsos://home"],
          historyIndex: 0,
        },
      ]);
      setActiveTabId(freshId);
      setAddressInput("tsos://home");
      return;
    }
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (activeTabId === id && next[0]) {
      setActiveTabId(next[0].id);
      setAddressInput(next[0].url);
    }
  };

  const isInternalHome = activeTab.url === "tsos://home";

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)]">
      {/* Tab strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)] px-2 pt-2">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`flex max-w-[190px] items-center gap-2 rounded-t-lg border border-b-0 px-3 py-1.5 text-xs transition-colors ${
              tab.id === activeTab.id
                ? "border-[var(--tsos-border)] border-t-2 border-t-[var(--tsos-accent)] bg-[var(--tsos-surface)] font-semibold"
                : "border-transparent text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setActiveTabId(tab.id);
                setAddressInput(tab.url);
              }}
              className="truncate"
            >
              {tab.title}
            </button>
            <button
              type="button"
              title={`Close ${tab.title}`}
              aria-label={`Close ${tab.title}`}
              onClick={() => closeTab(tab.id)}
              className="rounded p-0.5 opacity-75 transition-colors hover:bg-red-500/15 hover:text-[var(--tsos-status-error)] hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addTab}
          aria-label="New browser tab"
          className="mb-1 rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Navigation bar */}
      <div className="flex items-center gap-2 border-b border-[var(--tsos-border)] px-3 py-2">
        <button
          type="button"
          onClick={goBack}
          disabled={activeTab.historyIndex <= 0}
          aria-label="Back"
          className="rounded p-1.5 disabled:opacity-35 hover:bg-[var(--tsos-glass-highlight)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={activeTab.historyIndex >= activeTab.history.length - 1}
          aria-label="Forward"
          className="rounded p-1.5 disabled:opacity-35 hover:bg-[var(--tsos-glass-highlight)]"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setReloadNonce((n) => n + 1)}
          aria-label="Reload"
          className="rounded p-1.5 hover:bg-[var(--tsos-glass-highlight)]"
        >
          <RotateCw className="h-4 w-4" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigateTo(addressInput);
          }}
          className="flex flex-1 items-center gap-2 rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-1"
        >
          <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--tsos-text-secondary)]" />
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            aria-label="Address bar"
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </form>

        {!isInternalHome && (
          <>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBrowserBookmark(activeTab.title, activeTab.url)}
              aria-label="Bookmark page"
            >
              <Bookmark className="h-3.5 w-3.5" />
            </Button>
            <a
              href={activeTab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--tsos-border)] px-2.5 py-1 text-xs hover:border-[var(--tsos-accent)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open External
            </a>
          </>
        )}
      </div>

      {/* Viewport */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isInternalHome ? (
          <div className="mx-auto max-w-3xl space-y-6 p-6">
            <div className="space-y-2 text-center">
              <StatusBadge tone="neutral" label="Sandboxed Browser View" />
              <h2 className="text-xl font-semibold">STARK Browser</h2>
              <p className="text-xs text-[var(--tsos-text-secondary)]">
                Enter any URL or search term above. Websites that block iframe embedding via
                X-Frame-Options or CSP remain protected and can be opened directly in a new tab.
              </p>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                Bookmarks & Favorites
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {bookmarks.map((bm) => (
                  <button
                    key={bm.id}
                    type="button"
                    onClick={() => navigateTo(bm.url)}
                    className="flex items-center justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-left hover:border-[var(--tsos-accent)]"
                  >
                    <div>
                      <p className="text-sm font-medium">{bm.title}</p>
                      <p className="text-[11px] text-[var(--tsos-text-secondary)]">{bm.url}</p>
                    </div>
                    <Globe className="h-4 w-4 text-[var(--tsos-accent)]" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                Recent History
              </h3>
              <div className="flex flex-wrap gap-2">
                {history.slice(0, 8).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => navigateTo(item)}
                    className="rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-1 text-xs hover:border-[var(--tsos-accent)]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--tsos-border)] bg-amber-500/10 px-4 py-2 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[var(--tsos-status-warn)]" />
                If this site refuses embedding due to X-Frame-Options / CSP security headers, use
                Open External.
              </span>
              <button
                type="button"
                onClick={() => navigateTo("tsos://home")}
                className="font-semibold text-[var(--tsos-accent)] hover:underline"
              >
                Back to New Tab
              </button>
            </div>
            <iframe
              key={`${activeTab.url}-${reloadNonce}`}
              src={activeTab.url}
              title={activeTab.title}
              sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
              className="h-full w-full flex-1 bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
