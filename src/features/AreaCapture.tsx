import { useEffect, useRef, useState } from "react";
import { startAreaCapture } from "../helpers/obs";

export default function AreaCapture() {
  const restoreRef = useRef<(() => Promise<void>) | null>(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      void restoreRef.current?.().catch(error => console.warn("Could not restore area capture sources:", error));
    };
  }, []);

  async function toggle() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      if (restoreRef.current) {
        await restoreRef.current();
        restoreRef.current = null;
        setActive(false);
      } else {
        setActive(true);
        const session = await startAreaCapture();
        restoreRef.current = session.restore;
        if (!mountedRef.current) {
          await session.restore();
          restoreRef.current = null;
        } else if (session.error) {
          setError("OBS routing failed. Move onto Area Capture again to restore sources.");
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update OBS sources.");
      if (!restoreRef.current) setActive(false);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return <>
    {active && <div
      className="pointer-events-none absolute inset-0 z-40"
      style={{ background: "repeating-linear-gradient(135deg, #404040 0px, #404040 14px, #737373 14px, #737373 16px)" }}
      aria-hidden="true"
    />}
    <div className="absolute bottom-2 left-2 right-2 z-50 flex flex-col items-center gap-1">
      {error && <p role="alert" className="rounded bg-red-950 px-2 py-1 text-sm text-white">{error}</p>}
      <button type="button" aria-pressed={active} disabled={busy}
        onMouseEnter={() => void toggle()}
        onClick={event => {
          // Keyboard and assistive activation have no mouse click count.
          if (event.detail === 0) void toggle();
        }}
        title="Move onto this button to toggle Area Capture. Moving away leaves it unchanged."
        className={`rounded border px-12 py-10 text-sm font-semibold shadow disabled:opacity-60 ${active ? "border-amber-300 bg-amber-300 text-black" : "border-gray-500 bg-gray-800 text-white hover:bg-gray-700"}`}>
        {busy ? "Area Capture…" : "Area Capture"}
      </button>
    </div>
  </>;
}
