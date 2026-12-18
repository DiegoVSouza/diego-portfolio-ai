import { useCallback, useEffect, useRef, useState } from "react";
import { emitPulse } from "../scene/pulse";
import { Button, Command, FlowDiagram, Headline, Lead, Progress, RunLog, StatusSeal, WakeNotice, useElapsed, type RunStep } from "colagem-ui";
import { flowLabels, getFlow, getLayout, pinnedLink } from "../content/flows";
import { caseCards } from "../content/caseIndex";
import { Link, hrefFor } from "../site/router";
import { Disclosure } from "../site/Disclosure";
import { FlowStage } from "../site/FlowStage";
import { useLang } from "../site/Shell";

/** What /api/status returns. Reading it wakes nothing (LIVE-004). */
export interface StatusReply {
  state: "asleep" | "awake" | "waking" | "unknown";
  services?: { name: string; state: string }[];
  budget?: { leftUsd: number; ceilingUsd: number } | null;
  turnstileSiteKey?: string | null;
  consoleUrl?: string | null;
  accounts?: { role: string; user: string; password: string }[];
  startAvailable?: boolean;
}

export interface RunsReply {
  runs: { id: string; at: string; steps: (RunStep & { agent: string })[] }[];
}

const EXPECTED_WAKE_SECONDS = 40;

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  try {
    const response = await fetch(url, { signal, headers: { accept: "application/json" } });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Loads the Turnstile widget. The script is requested only here, on /demo/, and only when a site key exists. */
function useTurnstile(siteKey: string | null | undefined, onToken: (token: string) => void, attempt: number) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!siteKey || !box.current) return;
    const target = box.current;
    const w = window as unknown as { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void } };
    let id: string | undefined;
    const mount = () => {
      if (w.turnstile && target.isConnected) id = w.turnstile.render(target, { sitekey: siteKey, callback: onToken, theme: "dark" });
    };
    if (w.turnstile) mount();
    else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = mount;
      document.head.appendChild(script);
    }
    return () => {
      if (id && w.turnstile) w.turnstile.remove(id);
    };
  }, [siteKey, onToken, attempt]);
  return box;
}

/** The live demo itself. Embedded in the first stop of the SupportOps case, and shown alone on /demo/. */
export function DemoPanel({ embedded = false }: { embedded?: boolean }) {
  const { lang, t } = useLang();
  const [status, setStatus] = useState<StatusReply | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [runs, setRuns] = useState<RunsReply["runs"]>([]);
  const [token, setToken] = useState("");
  const [waking, setWaking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [challengeAttempt, setChallengeAttempt] = useState(0);
  const H = embedded ? "h3" : "h2";
  const Sub = embedded ? "h4" : "h3";
  const hClass = embedded ? "sub-h" : "section-h";
  const elapsed = useElapsed(waking);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const reply = await getJson<StatusReply>("/api/status", signal);
    setStatus(reply);
    setLoaded(true);
    return reply;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    void getJson<RunsReply>("/api/runs/latest", controller.signal).then((r) => setRuns(r?.runs ?? []));
    return () => controller.abort();
  }, [refresh]);

  // While the stack is awake the visitor may be running tickets in the console. Poll the run list, and send one
  // scene event per step of a run that appears after the page opened. Runs already listed on arrival make none.
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    const known = (list: RunsReply["runs"]) => new Set(list.map((r) => r.id));
    if (seen.current === null && loaded) seen.current = known(runs);
    if (status?.state !== "awake") return undefined;
    const timer = window.setInterval(async () => {
      if (document.hidden) return;
      const reply = await getJson<RunsReply>("/api/runs/latest");
      const list = reply?.runs ?? [];
      const baseline = seen.current ?? new Set<string>();
      for (const run of list.filter((r) => !baseline.has(r.id))) {
        run.steps.forEach((_, i) => window.setTimeout(emitPulse, i * 450));
        baseline.add(run.id);
      }
      seen.current = baseline;
      setRuns(list);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [status?.state, loaded, runs]);

  // While waking, poll the status. Only the click on the start button can start the stack.
  useEffect(() => {
    if (!waking) return;
    const timer = window.setInterval(async () => {
      const reply = await refresh();
      if (reply?.state === "awake") setWaking(false);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [waking, refresh]);
  useEffect(() => {
    if (waking && elapsed > EXPECTED_WAKE_SECONDS * 3) {
      setWaking(false);
      setFailed(true);
      setToken("");
      setChallengeAttempt((attempt) => attempt + 1);
    }
  }, [waking, elapsed]);

  const onToken = useCallback((value: string) => setToken(value), []);
  const widget = useTurnstile(status?.turnstileSiteKey, onToken, challengeAttempt);

  const start = async () => {
    setFailed(false);
    setWaking(true);
    try {
      const response = await fetch("/api/demo/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
      if (!response.ok) throw new Error("start refused");
    } catch {
      setWaking(false);
      setFailed(true);
      setToken("");
      setChallengeAttempt((attempt) => attempt + 1);
    }
  };

  const state = status?.state ?? "unknown";
  const canStart = Boolean(status?.startAvailable) && Boolean(token) && state !== "awake" && !waking;
  const latest = runs[0];
  const system = getFlow("system");
  const live: Record<string, string> = {};
  for (const s of latest?.steps ?? []) {
    const node = system.runStep?.[s.agent];
    if (node) live[node] = `${s.latencyMs} ms · ${s.tokens} tok`;
  }

  const awake = state === "awake" && Boolean(status?.consoleUrl);
  const account = status?.accounts?.find((item) => item.user === "demo");
  return (
    <>
      <section aria-labelledby="live-h" className="demo-hero">
        <H id="live-h" className={hClass}>{t.tryNow}</H>
        <p role="status" className="demo-state">
          <StatusSeal kind={state === "awake" ? "full" : state === "asleep" ? "none" : "partial"} label={!loaded ? t.demoChecking : waking || state === "waking" ? t.demoWaking : state === "awake" ? t.demoAwake : state === "asleep" ? t.demoAsleep : t.demoUnknown} />
        </p>
        {awake && (
          <>
            <Sub className="sub-h">{t.demoAccounts}</Sub>
            {account ? (
              <>
                <p className="sub">{t.accountsReady}</p>
                <ul className="accounts">
                  <li className="account">
                    <span className="account-role">{t.demoUsername}</span>
                    <span className="account-field"><code>{account.user}</code><CopyButton value={account.user} label={t.copy} done={t.copied} /></span>
                    <span className="account-role">{t.demoPassword}</span>
                    <span className="account-field"><code>{account.password}</code><CopyButton value={account.password} label={t.copy} done={t.copied} /></span>
                  </li>
                </ul>
              </>
            ) : <p className="surface-text">{t.demoAccountsBody}</p>}
          </>
        )}
        {!awake && <div ref={widget} />}
        <p className="cta">
          {awake ? (
            <a className="btn btn-big" href={status!.consoleUrl!} target="_blank" rel="noopener noreferrer" aria-label={`${t.openDemo} (${t.newTab})`}>{t.openDemo} ↗</a>
          ) : (
            <Button onClick={() => void start()} disabled={!canStart} disabledReason={canStart ? undefined : !status?.startAvailable ? t.demoNoWake : !token ? t.demoNeedChallenge : undefined}>{t.demoStart}</Button>
          )}
        </p>
        {waking && (
          <WakeNotice
            service="demo"
            elapsed={elapsed}
            expected={EXPECTED_WAKE_SECONDS}
            failed={false}
            onRetry={() => undefined}
            labels={{ waking: (s, e, x) => `${s}: ${e}s / ~${x}s`, failed: (s) => s, retry: "Retry" }}
          />
        )}
        {failed && <p className="surface-text" role="alert">{t.demoWakeFailed}</p>}
        <p className="sub">{t.demoPublic}</p>
      </section>

      <section aria-labelledby="demo-tour-h">
        <H id="demo-tour-h" className={hClass}>{t.demoTour}</H>
        <ol className="tour">
          {t.demoSteps.map(([title, body], i) => (
            <li key={title}>
              <Disclosure className="tour-step" summary={<><span className="tour-n">{i + 1}</span> {title}</>}>
                <p>{body}</p>
              </Disclosure>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="tech-h">
        <H id="tech-h" className={hClass}>{t.techDetails}</H>
        <Disclosure summary={t.stackStatus}>
          {status?.services && status.services.length > 0 && (
            <ul className="plain">{status.services.map((s) => <li key={s.name}><code>{s.name}</code>: {s.state}</li>)}</ul>
          )}
          <p className="sub">{t.demoStartWhy}</p>
          {status?.budget && (
            <>
              <Sub className="sub-h">{t.demoBudget}</Sub>
              <Progress value={Math.round((status.budget.leftUsd / status.budget.ceilingUsd) * 100)} label={`${t.demoBudget}: USD ${status.budget.leftUsd.toFixed(2)} / ${status.budget.ceilingUsd.toFixed(2)}`} />
            </>
          )}
          <p className="sub">{t.demoLimitNote}</p>
        </Disclosure>
        <Disclosure summary={t.demoRuns} hint={latest ? latest.at : undefined} defaultOpen={!embedded}>
          {latest ? (
            <>
              <RunLog
                caption={t.demoRuns}
                labels={t.runLog}
                steps={latest.steps.map((s) => ({ id: s.id, agent: s.agent, project: s.project, model: s.model, latencyMs: s.latencyMs, tokens: s.tokens, costUsd: s.costUsd }))}
              />
              <FlowStage label={t.flowRegion} hint={t.flowHint}>
                <FlowDiagram
                  flow={system}
                  layout={getLayout("system")}
                  lang={lang}
                  labels={flowLabels(lang)}
                  live={live}
                  links={{ code: (path, node) => pinnedLink(node.repo ?? "p05", path), docs: (path, node) => pinnedLink(node.repo ?? "p05", path) }}
                />
              </FlowStage>
            </>
          ) : (
            <p className="surface-text">{t.demoRunsEmpty}</p>
          )}
        </Disclosure>
      </section>
    </>
  );
}

/** Copies one value. A blocked clipboard fails silently; the value is on screen either way. */
function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="tg copy-btn"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        }).catch(() => undefined);
      }}
    >
      {copied ? done : label}
    </button>
  );
}

export function DemoPage() {
  const { lang, t } = useLang();
  return (
    <>
      <p className="crumb"><Link to={hrefFor({ page: "case", slug: "supportops" }, lang)}>← {t.projectOf.replace("{n}", "1").replace("{total}", String(caseCards.length))}</Link></p>
      <Headline>{t.demoTitle}</Headline>
      <Lead>{t.demoLead}</Lead>
      <Command verb="demo status" object="" />
      <DemoPanel />

      <p className="step-next">
        <Link className="btn" to={`${hrefFor({ page: "case", slug: "supportops" }, lang)}#flow`}>{t.nextToFlow}</Link>
      </p>
    </>
  );
}
