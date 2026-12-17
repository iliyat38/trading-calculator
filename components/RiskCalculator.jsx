"use client";

import { useCallback, useState } from "react";
import Field from "./Field";
import ThemeToggle from "./ThemeToggle";
import { calculate, toNumber } from "@/lib/calc";

const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const pf = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 8 });
const usd = (n) => (n == null ? "—" : `$${nf.format(n)}`);
const price = (n) => (n == null ? "—" : pf.format(n));

function Stat({ label, value }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/10 p-3">
      <dt className="text-xs text-white/65">{label}</dt>
      <dd className="mt-1 break-all font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export default function RiskCalculator() {
  const [form, setForm] = useState({
    capital: "",
    risk: "1",
    entry: "",
    stop: "",
    leverage: "",
    fee: "0.06",
    rr: "2",
  });
  const [advanced, setAdvanced] = useState(false);
  const [targets, setTargets] = useState([{ id: 1, rr: "5", close: "100" }]);

  const setField = useCallback(
    (name, value) => setForm((p) => ({ ...p, [name]: value })),
    [],
  );
  const setTarget = (id, key, value) =>
    setTargets((list) =>
      list.map((t) => (t.id === id ? { ...t, [key]: value } : t)),
    );
  const addTarget = () =>
    setTargets((list) => [
      ...list,
      { id: list.at(-1).id + 1, rr: "", close: "" },
    ]);
  const removeTarget = (id) =>
    setTargets((list) => list.filter((t) => t.id !== id));

  const activeTargets = advanced ? targets : [{ rr: form.rr, close: "100" }];
  const res = calculate(
    { ...form, leverage: form.leverage || "10" },
    activeTargets,
  );
  const ready = res.quantity != null;
  const overClosed = ready && res.closed > 100.0001;

  const warnings = ready
    ? [
        res.margin > toNumber(form.capital) &&
          "Margin is larger than your capital. Raise leverage or lower risk.",
        res.stopBeyondLiquidation &&
          "Liquidation happens before your stop. Lower the leverage.",
        overClosed && "Close % adds up to more than 100.",
        advanced &&
          res.closed < 99.999 &&
          `${nf.format(100 - res.closed)}% of the position has no target.`,
      ].filter(Boolean)
    : [];

  const theme =
    res.side === 1
      ? "from-[#0b7a5a] to-[#064536]"
      : res.side === -1
        ? "from-[#c2364f] to-[#6e1830]"
        : "from-[#28325c] to-[#141a33]";

  const levels = ready
    ? [
        ...activeTargets.map((t, i) => ({
          name: advanced ? `Take profit ${i + 1}` : "Take profit",
          value: res.takeProfits[i],
          dot: "bg-emerald-300",
        })),
        { name: "Entry", value: toNumber(form.entry), dot: "bg-white" },
        { name: "Stop loss", value: toNumber(form.stop), dot: "bg-rose-300" },
        {
          name: "Liquidation (approx.)",
          value: res.liquidation,
          dot: "bg-amber-300",
        },
      ]
        .filter((l) => l.value != null)
        .sort((a, b) => b.value - a.value)
    : [];

  return (
    <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-white dark:bg-[#141a30] dark:ring-1 dark:ring-white/10 shadow-[0_30px_80px_-30px_rgba(20,26,51,0.35)] lg:grid-cols-[1.15fr_1fr]">
      <section className="flex flex-col space-y-4 p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold tracking-tight">Position size</h1>
          <div className="ml-auto flex rounded-full bg-[#eef1f8] p-1 text-sm font-semibold dark:bg-[#0e1224]">
            {[false, true].map((mode) => (
              <button
                key={String(mode)}
                type="button"
                onClick={() => setAdvanced(mode)}
                aria-pressed={advanced === mode}
                className={`rounded-full px-4 py-1.5 cursor-pointer transition hover:bg-[#e2e6f5] dark:hover:bg-[#2b32544b] ${advanced === mode ? "bg-white shadow dark:bg-[#2b3254]" : "text-[#6b7294] dark:text-[#8f97bb]"}`}
              >
                {mode ? "Advanced" : "Simple"}
              </button>
            ))}
          </div>
          <ThemeToggle />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Capital"
            name="capital"
            value={form.capital}
            onChange={setField}
            placeholder="1000"
            suffix="USDT"
          />
          <Field
            label="Risk per trade"
            name="risk"
            value={form.risk}
            onChange={setField}
            placeholder="1"
            suffix="%"
          />
          <Field
            label="Entry price"
            name="entry"
            value={form.entry}
            onChange={setField}
            placeholder="100"
            suffix="$"
          />
          <Field
            label="Stop loss"
            name="stop"
            value={form.stop}
            onChange={setField}
            placeholder="95"
            suffix="$"
          />
          <Field
            label="Leverage"
            name="leverage"
            value={form.leverage}
            onChange={setField}
            placeholder="10"
            suffix="×"
          />
          <Field
            label="Taker fee (each side)"
            name="fee"
            value={form.fee}
            onChange={setField}
            placeholder="0"
            suffix="%"
          />
        </div>
        {!advanced ? (
          <div>
            <span className="mb-1.5 block text-sm font-medium text-[#5a6284] dark:text-[#a3abcd]">
              Risk to reward
            </span>
            <div className="flex gap-2">
              <Field
                name="rr"
                value={form.rr}
                onChange={setField}
                placeholder="2"
                suffix="R"
                className="flex-1"
              />
              {["2", "3", "5"].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setField("rr", v)}
                  aria-pressed={form.rr === v}
                  className={`h-12 w-12 shrink-0 rounded-xl font-bold cursor-pointer transition ${
                    form.rr === v
                      ? "bg-[#3b4fe0] text-white shadow-lg shadow-[#3b4fe0]/30"
                      : "bg-[#eef1f8] hover:bg-[#e2e6f5] dark:bg-[#232a48] dark:hover:bg-[#2b3254]"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {targets.map((t, i) => (
              <div
                key={t.id}
                className="rounded-2xl border border-[#e6e9f3] p-4 dark:border-[#2b3254]"
              >
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="font-bold">
                    Target {i + 1}
                    <span className="ml-2 font-medium text-[#6b7294]">
                      {((toNumber(t.rr) * toNumber(t.close)) / 100).toFixed(2)}{" "}
                      R expected
                    </span>
                  </span>
                  {targets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTarget(t.id)}
                      className="text-[#8b91ad] hover:text-rose-600"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Risk to reward"
                    name="rr"
                    value={t.rr}
                    onChange={(k, v) => setTarget(t.id, k, v)}
                    suffix="R"
                  />
                  <Field
                    label="Close amount"
                    name="close"
                    value={t.close}
                    onChange={(k, v) => setTarget(t.id, k, v)}
                    suffix="%"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addTarget}
              className="w-full rounded-xl border border-dashed border-[#bfc5de] py-3 font-semibold text-[#3b4fe0] hover:bg-[#f3f5ff] dark:border-[#3a4270] dark:text-[#98a4ff] dark:hover:bg-white/5"
            >
              + Add target
            </button>
          </div>
        )}
        {!advanced && (
          <div className="hidden flex-1 items-center justify-center lg:flex">
            <p className="text-sm font-medium tracking-wide text-[#a6abc2] dark:text-[#555d80]">
              Powered by Iliya
            </p>
          </div>
        )}
      </section>

      <section
        aria-live="polite"
        className={`flex flex-col bg-linear-to-br p-5 text-white transition-colors sm:p-8 ${theme}`}
      >
        <span className="self-start rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold">
          {res.side === 1
            ? "↗ Long"
            : res.side === -1
              ? "↘ Short"
              : "Enter entry and stop"}
        </span>

        <p className="mt-6 text-sm text-white/70">Position size (units)</p>
        <p className="break-all text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
          {ready ? pf.format(res.quantity) : "—"}
        </p>
        <p className="mt-1 text-white/70">
          {ready
            ? `${usd(res.notional)} total value`
            : "Fill in the trade to see the size"}
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-2">
          <Stat label="Margin" value={usd(res.margin)} />
          <Stat label="Fees (open + close)" value={usd(res.fees)} />
          <Stat label="Loss at stop" value={usd(res.riskAmount)} />
          <Stat
            label={
              advanced && ready
                ? `Profit (${nf.format(res.totalR)} R)`
                : "Profit"
            }
            value={usd(res.profit)}
          />
        </dl>

        {levels.length > 0 && (
          <ul className="mt-6 divide-y divide-white/10 border-t border-white/10">
            {levels.map((l) => (
              <li
                key={l.name}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="flex items-center gap-2 text-white/80">
                  <span className={`h-2 w-2 rounded-full ${l.dot}`} />
                  {l.name}
                </span>
                <span className="font-semibold tabular-nums">
                  {price(l.value)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {warnings.map((w) => (
          <p
            key={w}
            className="mt-3 rounded-xl bg-amber-200 p-3 text-sm font-medium text-amber-950"
          >
            {w}
          </p>
        ))}
      </section>
    </div>
  );
}
