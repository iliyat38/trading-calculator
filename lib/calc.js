export const MMR = 0.005;

export const toNumber = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
};

export function calculate({ capital, risk, entry, stop, leverage, fee }, targets) {
    const c = toNumber(capital);
    const r = toNumber(risk);
    const e = toNumber(entry);
    const s = toNumber(stop);
    const lev = toNumber(leverage);
    const f = toNumber(fee) / 100;

    const d = e > 0 && s > 0 && e !== s ? (s < e ? 1 : -1) : 0;
    if (!d || c <= 0 || r <= 0 || r > 100 || lev < 1 || f >= 1) return { side: d };

    const lossPerUnit = Math.abs(e - s) + f * (e + s);
    const riskAmount = (c * r) / 100;
    const quantity = riskAmount / lossPerUnit;
    const notional = quantity * e;
    const margin = notional / lev;
    const liquidation = (e * (1 - d / lev)) / (1 - d * MMR);

    let closed = 0;
    let totalR = 0;
    let fees = 0;
    const takeProfits = targets.map((t) => {
        const rr = toNumber(t.rr);
        const share = toNumber(t.close) / 100;
        const price = (e * (1 + d * f) + d * rr * lossPerUnit) / (1 - d * f);
        const ok = rr > 0 && price > 0;
        if (ok) {
            closed += share;
            totalR += rr * share;
            fees += quantity * share * f * (e + price);
        }
        return ok ? price : null;
    });

    return {
        side: d,
        riskAmount,
        quantity,
        notional,
        margin,
        liquidation: liquidation > 0 ? liquidation : null,
        stopBeyondLiquidation: liquidation > 0 && d * (s - liquidation) <= 0,
        takeProfits,
        closed: closed * 100,
        totalR,
        fees: closed > 0 ? fees : quantity * f * (e + s),
        profit: closed > 0 && closed <= 1.000001 ? totalR * riskAmount : null,
    };
}