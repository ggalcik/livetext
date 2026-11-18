import { useState } from "react";
import { format } from "date-fns";
import { useAngryState } from "../Blip/angryState";
import { Button } from "../../components/Button";
import type { ObsMessage } from "../../components/Relay/messages";
import { useRelay } from "../../components/Relay/useRelay";
import { OBS_BLIPS, type ObsBlipConfig, type ObsBlipName } from "./ObsBlipRegistry";
import { HelloBlipSchema, type BlipVariant } from "../Blip/types";
import { usePersistentState } from "../../hooks/usePersistentState";

export default function ObsBlipAdmin() {
  const [angry] = useAngryState();
  const [, setHelloBlip] = usePersistentState({
    storageKey: "helloBlip",
    schema: HelloBlipSchema,
    fallback: { todayDate: format(new Date(), "yyyyMMdd"), allNames: [], selectedNames: [] },
  });
  const [showAngryAdmin, setShowAngryAdmin] = useState(false);
  const [activeBlip, setActiveBlip] = useState<{
    blip: ObsBlipName;
    eventId: string;
    variant?: string;
  } | null>(null);

  const { send, status } = useRelay({
    onMessage(message) {
      if (message.type !== "blip/status") return;
      if (message.status === "started") {
        setActiveBlip({
          blip: message.blip,
          eventId: message.eventId,
          variant: message.variant,
        });
      } else {
        if (message.blip === "Hello") {
          setHelloBlip(current => ({ ...current, waveActive: false, waveRequestId: undefined }));
        }
        setActiveBlip((current) => current?.eventId === message.eventId ? null : current);
      }
    },
  });

  const toggleBlip = (blip: ObsBlipName, requestedVariant?: string) => {
    if (blip === "Angry %") {
      setShowAngryAdmin(!showAngryAdmin);
      if (showAngryAdmin) {
        if (status === "connected" && activeBlip?.blip === blip) {
          send({ type: "blip/action", blip, action: "end" });
        }
        return;
      }
      if (status !== "connected") return;
      if (angry.currentDate === format(new Date(), "yyyyMMdd")) {
        send({ type: "blip/play", blip, eventId: crypto.randomUUID() });
        send({ type: "blip/action", blip, action: `show:${angry.value}` });
      }
      return;
    }

    setShowAngryAdmin(false);
    if (status !== "connected") return;

    const config = OBS_BLIPS[blip] as ObsBlipConfig;
    const variant = requestedVariant ?? config.defaultVariant;
    const isMainButton = requestedVariant === undefined;
    const isActive = activeBlip?.blip === blip && (
      isMainButton || activeBlip.variant === variant
    );
    if (isActive && config.deactivateAction) {
      send({ type: "blip/action", blip, action: config.deactivateAction });
      return;
    }
    const eventId = isActive ? activeBlip.eventId : crypto.randomUUID();
    const command: ObsMessage = {
      type: isActive ? "blip/stop" : "blip/play",
      blip,
      eventId,
      variant,
    };
    send(command);
  };

  const sendBlipAction = (blip: ObsBlipName, action: string) => {
    if (status !== "connected") return;
    const message: ObsMessage = { type: "blip/action", blip, action };
    send(message);
  };

  const adminBlip = showAngryAdmin
    ? "Angry %"
    : activeBlip?.blip === "Angry %" ? undefined : activeBlip?.blip;
  const activeConfig = adminBlip
    ? OBS_BLIPS[adminBlip] as ObsBlipConfig
    : null;
  const ExtendedComponent = activeConfig?.extendedComponent;

  return (
    <>
      <div className="m-1 mx-2 mt-2 text-right font-bold bg-white">
        Blips
        <div
          role="status"
          aria-label={`Relay ${status}`}
          title={`Relay ${status}`}
          className="mt-1 text-sm font-normal"
        >
          relay: {status === "connected" ? "\u2705" : "\u274c"}
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 bg-green-200 p-2">
          {(Object.entries(OBS_BLIPS) as [ObsBlipName, ObsBlipConfig][])
            .map(([blip, config]) => {
              const isActive = blip === "Angry %" ? showAngryAdmin : activeBlip?.blip === blip;

              return (
                <div key={blip} className="group relative">
                  <Button
                    size="lg"
                    mode={isActive ? "activated" : undefined}
                    className="ring-black"
                    disabled={status !== "connected" && blip !== "Angry %"}
                    onClick={() => toggleBlip(blip)}
                  >
                    {config.label ?? blip}
                  </Button>
                  {config.variants && (
                    <div className={`absolute left-0 top-full z-20 min-w-full pt-1 ${
                      isActive && activeBlip?.variant ? "block" : "hidden group-hover:block"
                    }`}>
                      <div className="flex flex-col gap-1 rounded-lg bg-green-100 p-1 shadow-lg ring-1 ring-black/15">
                        {config.variants.map((variantEntry: BlipVariant) => {
                          const variant = typeof variantEntry === "string"
                            ? variantEntry
                            : variantEntry.variant;
                          const isVariantActive =
                            activeBlip?.blip === blip && activeBlip.variant === variant;

                          return (
                            <Button
                              key={`${blip}_${variant}`}
                              size="lg"
                              variant="b"
                              mode={isVariantActive ? "activated" : undefined}
                              className="whitespace-nowrap ring-black"
                              onClick={() => toggleBlip(blip, variant)}
                            >
                              {variant}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
        {adminBlip && ExtendedComponent && (
          <div className="border-t border-black/20 bg-green-50 p-2">
            <ExtendedComponent
              sendAction={(action) => sendBlipAction(adminBlip, action)}
            />
          </div>
        )}
      </div>
    </>
  );
}
