import fastForward from "./assets/fast_forward.png";

// Percentages of the OBS blip container. The cabinet is horizontally centered.
const CABINET_WIDTH_PERCENT = 50;
const CABINET_TOP_PERCENT = 10;
const CABINET_HEIGHT_PERCENT = 50;

export default function FastForward() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
      <section
        className="absolute left-1/2 flex -translate-x-1/2 flex-col box-border overflow-hidden rounded-[8px] border-(length:--fast-forward-border) border-solid border-[#69412c] bg-[#17140f] shadow-[inset_0_0_0_2px_#ac7950,0_4px_12px_#0008] [--fast-forward-border:clamp(4px,1.5cqw,12px)]"
        aria-label="Fast Forward cabinet"
        style={{
          width: `${CABINET_WIDTH_PERCENT}%`,
          top: `${CABINET_TOP_PERCENT}%`,
          height: `${CABINET_HEIGHT_PERCENT}%`,
        }}
      >
        <div className="relative flex-none border-b-(length:--fast-forward-border) border-solid border-[#69412c] bg-[#454545] shadow-[0_2px_0_#ac7950] after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(180deg,#fff2,transparent_45%,#ffd58b0d)] after:shadow-[inset_0_0_18px_#ffe0a333] after:content-['']">
          <img
            className="block h-auto w-full brightness-[1.2] drop-shadow-[0_0_5px_#ffd58b66]"
            src={fastForward}
            alt="Fast Forward"
            draggable={false}
          />
        </div>
        <div
          className="flex flex-none items-center border-b-(length:--fast-forward-border) border-solid border-[#69412c] bg-[#efb343] px-4 py-2 shadow-[inset_0_2px_8px_#8b541522]"
          aria-label="Single-line display"
        >
          <div className="w-full overflow-hidden text-center font-[Arial,Helvetica,sans-serif] text-xl leading-[1.2] font-black whitespace-nowrap text-[#382413]">Morality</div>
        </div>
        <div
          className="min-h-0 flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_top,#fff,#fff4c4_85%)] p-[5%] font-[monospace] text-[3.5cqw] text-[#382413] shadow-[inset_0_0_18px_#8b64251a]"
          aria-label="Scrolling text display"
        >
          {/* Scrolling text and its playback behavior will be supplied later. */}
          <div />
        </div>
      </section>
    </div>
  );
}
