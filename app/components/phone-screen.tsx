import type { PinTarget, Screen } from "./features-data";

// A placeholder app screen, drawn in HTML so it stays sharp and readable at any phone size.
// Sizes are in em; the phone sets its font-size from its own height. Pinned elements carry a
// numbered pin that links to the matching row in the side panel.
export function PhoneScreen({
  screen,
  hot = null,
  onPin,
}: {
  screen: Screen;
  hot?: number | null;
  onPin?: (n: number) => void;
}) {
  const pinOf = (t: PinTarget) => screen.pins.indexOf(t); // -1 when not pinned
  const cls = (base: string, n: number) =>
    [base, n >= 0 && "is-spot", n >= 0 && n === hot && "is-hot"]
      .filter(Boolean)
      .join(" ") || undefined;
  const pin = (n: number) =>
    n < 0 ? null : onPin ? (
      <button
        type="button"
        className="ps-pin"
        aria-label={`Point ${n + 1}`}
        onClick={() => onPin(n)}
      >
        {n + 1}
      </button>
    ) : (
      <span className="ps-pin" aria-hidden="true">
        {n + 1}
      </span>
    );

  const gaugePin = pinOf("gauge"),
    chartPin = pinOf("chart"),
    tankPin = pinOf("tank");

  return (
    <div className="ps has-spot">
      <div className="ps-status">
        <span>9:41</span>
        <span className="ps-tag">Preview</span>
      </div>
      <p className="ps-kicker">AgroHaven</p>
      <p className="ps-title">{screen.name}</p>

      {screen.gauge && (
        <div
          className={cls(
            `ps-gauge tone-${screen.gauge.tone ?? "ok"}`,
            gaugePin,
          )}
          style={{ "--v": screen.gauge.value } as React.CSSProperties}
        >
          <b>{screen.gauge.value}%</b>
          <span>{screen.gauge.label}</span>
          {pin(gaugePin)}
        </div>
      )}

      {screen.chart && (
        <div className={cls("ps-chart", chartPin)}>
          {screen.chart.map((h, i) => (
            <i
              key={i}
              style={{ height: `${h}%` }}
              className={i === screen.chart!.length - 1 ? "is-last" : undefined}
            />
          ))}
          {pin(chartPin)}
        </div>
      )}

      <ul className={`ps-rows ps-${screen.kind}`}>
        {screen.rows.map((r, i) => (
          <li key={r.label} className={cls("", pinOf(i))}>
            {screen.kind === "steps" && (
              <span
                className={`ps-check${r.done ? " is-done" : ""}`}
                aria-hidden="true"
              />
            )}
            <span className="ps-main">
              <b>{r.label}</b>
              {r.detail && <small>{r.detail}</small>}
            </span>
            {r.pill && (
              <em className={`ps-pill tone-${r.tone ?? "muted"}`}>{r.pill}</em>
            )}
            {r.value && <span className="ps-value">{r.value}</span>}
            {r.toggle && <span className="ps-toggle" aria-label="On" />}
            {pin(pinOf(i))}
          </li>
        ))}
      </ul>

      {screen.tank != null && (
        <div className={cls("ps-tank", tankPin)}>
          <span>Water tank</span>
          <b>{screen.tank}%</b>
          <i aria-hidden="true">
            <i style={{ width: `${screen.tank}%` }} />
          </i>
          {pin(tankPin)}
        </div>
      )}

      <p className="ps-note">Sample data</p>
      <div className="ps-nav" aria-hidden="true">
        <i className="is-on" />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
