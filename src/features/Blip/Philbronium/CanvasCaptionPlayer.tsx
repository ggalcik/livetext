import { useEffect, useRef } from "react";
import captions from "./captions.json";
import type { Caption } from "./types";
import type { BlipProps } from "../types";
import { resolvePublicAssetPath } from "../../../helpers/assetPaths";
import whistleAudio from "../assets/philbronium_whistle.mp3";
import drumAudio from "../assets/philbronium_drum.mp3";
import "./Philbronium.css";

const BOX_SIZE = 400;
const FONT_BASIS = 300;
const FONT_FAMILY = "Elephant";
const FONT_SIZE = 24;
const FONT_COLOR = "#FFF085";
const FRAME_START_PADDING = 20;
const FRAME_END_PADDING = 40;
const PULSE_COUNT = 8;
const DRUM_START_VOLUME = 0.1;
const DRUM_VOLUME_STEP = 0.04;
const DRUM_START_PITCH_SEMITONES = -22;
const DRUM_PITCH_STEP_SEMITONES = 2;
const atemporalAudio = resolvePublicAssetPath("local/soundboard/philbro_atemporal.mp3");
const which = "atemporal";
const captionDuration = Math.max(...captions[which].map(c => c.end + (c.fadeOut || 0)));

export default function CanvasCaptionPlayer({ endBlip }: BlipProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const backgroundRef = useRef<HTMLDivElement | null>(null);
  const backgroundTextRef = useRef<HTMLDivElement | null>(null);

  // draw active captions onto canvas for a given time
  function drawFrame(time: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // bg
    ctx.fillStyle = "#303";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // text settings
    ctx.textBaseline = "top"; // align to top-left as requested
    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.fillStyle = FONT_COLOR;

    (captions[which] as Caption[])
      .filter((c) => time >= c.start && time <= (c.end + (c.fadeOut || 0)))
      .forEach((c) => {
        // compute opacity with optional fadeOut
        let opacity = 1;
        if (c.fadeOut && time > c.end) {
          const fadeProgress = (time - c.end) / c.fadeOut;
          opacity = Math.max(1 - fadeProgress, 0);
        }

        const x = c.left != null
          ? (c.left / 100) * BOX_SIZE
          : c.right != null
            ? BOX_SIZE - (c.right / 100) * BOX_SIZE
            : 0;

        ctx.textAlign = c.right != null ? "right" : "left";
        const y = (c.top / 100) * canvas.height;
        const rotate = (c.rotate || 0) * (Math.PI / 180);
        // const scale = c.scale ;
        const scale = c.scale * (BOX_SIZE / FONT_BASIS);
        // const scale = c.scale * 2 ;

        ctx.save();
        ctx.translate(x, y); // top-left anchor
        if (rotate) ctx.rotate(rotate);
        if (scale !== 1) ctx.scale(scale, scale);
        ctx.globalAlpha = opacity;
        ctx.fillText(c.text, 0, 0);
        ctx.restore();
      });
  }

  useEffect(() => {
    const audio = new Audio(atemporalAudio);
    const whistle = new Audio(whistleAudio);
    whistle.volume = 0.5;
    const drums = Array.from({ length: PULSE_COUNT }, (_, index) => {
      const drum = new Audio(drumAudio);
      drum.preload = "auto";
      drum.volume = Math.max(0, Math.min(1, DRUM_START_VOLUME + index * DRUM_VOLUME_STEP));
      // Changing playback speed with pitch preservation disabled shifts the pitch.
      drum.preservesPitch = false;
      drum.playbackRate = 2 ** ((DRUM_START_PITCH_SEMITONES + index * DRUM_PITCH_STEP_SEMITONES) / 12);
      return drum;
    });
    let lastDrumPulse = 0;
    let frame = 0;
    let endedAt: number | undefined;
    let endedTime = 0;
    let disposed = false;
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = BOX_SIZE;
      canvas.height = BOX_SIZE;
    }
    audio.onended = () => {
      endedAt = performance.now();
      endedTime = Number.isFinite(audio.duration) ? audio.duration : audio.currentTime;
    };
    const loop = (now: number) => {
      const time = endedAt === undefined
        ? audio.currentTime
        : endedTime + (now - endedAt) / 1000;
      const animationDuration = Math.max(
        captionDuration,
        Number.isFinite(audio.duration) ? audio.duration : 0,
      );
      const progress = Math.min(time / animationDuration, 1);
      const pulse = Math.floor(time);
      if (pulse >= 1 && pulse <= PULSE_COUNT && pulse > lastDrumPulse) {
        lastDrumPulse = pulse;
        void drums[pulse - 1].play().catch((error: unknown) => {
          if (!disposed) console.warn("Unable to play philbronium drum", error);
        });
      }
      if (boxRef.current) {
        const pulseElapsed = time - pulse;
        const brightness = pulse >= 1 && pulse <= PULSE_COUNT
          ? Math.round(255 * Math.max(0, 1 - pulseElapsed / 0.3))
          : 0;
        boxRef.current.style.backgroundColor = `rgb(${brightness}, ${brightness}, ${brightness})`;
      }
      const remaining = animationDuration + 1 - time;
      const backgroundFadeOut = Math.max(0, Math.min(1, remaining / 0.3));
      if (backgroundRef.current) {
        backgroundRef.current.style.opacity = String(Math.max(0, Math.min(time - 3, 1)) * backgroundFadeOut);
      }
      if (backgroundTextRef.current) {
        backgroundTextRef.current.style.opacity = String(Math.max(0, Math.min(time - 1, 1)) * backgroundFadeOut);
      }
      if (boxRef.current) {
        boxRef.current.style.padding = `${FRAME_START_PADDING + (FRAME_END_PADDING - FRAME_START_PADDING) * progress}px`;
        boxRef.current.style.transform = `translate(-50%, -50%) scale(${0.6 + 0.4 * progress})`;
        boxRef.current.style.visibility = time >= animationDuration ? "hidden" : "visible";
      }
      drawFrame(Math.min(time, animationDuration));
      if (endedAt !== undefined && time >= animationDuration + 1) {
        endBlip();
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    drawFrame(0);
    frame = requestAnimationFrame(loop);
    void audio.play().catch(() => {
      if (!disposed) endBlip();
    });
    void whistle.play().catch((error: unknown) => {
      if (!disposed) console.warn("Unable to play philbronium whistle", error);
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      audio.onended = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      whistle.pause();
      whistle.removeAttribute("src");
      whistle.load();
      for (const drum of drums) {
        drum.pause();
        drum.removeAttribute("src");
        drum.load();
      }
    };
  }, [endBlip]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div ref={backgroundRef} className="absolute inset-0 bg-yellow-200" style={{ opacity: 0 }} />
      <div ref={backgroundTextRef} className="philbronium-backdrop" aria-hidden="true" style={{ opacity: 0 }}>
        <div className="philbronium-text-rows">
          {Array.from({ length: 20 }, (_, row) => (
            <div className="philbronium-text-row" key={row}>
              <div className="philbronium-text-track">
                {[0, 1].map(copy => (
                  <span key={copy}>{"go ahead • ".repeat(12)}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        ref={boxRef}
        className="absolute left-1/2 bg-black"
        style={{ top: "33.333333%", padding: FRAME_START_PADDING, transform: "translate(-50%, -50%) scale(0.6)" }}
      >
        <canvas ref={canvasRef} className="block bg-[#303]" />
      </div>
    </div>
  );
}
