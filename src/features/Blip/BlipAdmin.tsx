import { usePersistentState } from "../../hooks/usePersistentState"
import { BlipDataSchema, type BlipVariant, type IBlipType } from "./types"

import { Button } from "../../components/Button";
import { produce } from "immer";
import { BLIP_COMPONENTS } from "./BlipRegistry";
import { OBS_BLIPS } from "../ObsSource/ObsBlipRegistry";

export default function BlipAdmin({ showAll = false }: { showAll?: boolean }) {
    const [blipData, setBlipData] = usePersistentState({
        storageKey: 'blipData',
        schema: BlipDataSchema,
        fallback: {}
    })

    const blipTypes = Object.keys(BLIP_COMPONENTS) as IBlipType[];

    const clearBlip = () => {
        setBlipData(produce((draft) => {
            draft.showBlip = undefined;
            draft.showBlipVariant = undefined;
            draft.showBlipSelection = undefined;
            draft.deactivateRequestId = undefined;
        }));
    };

    const activateBlip = (showBlip: IBlipType, showBlipVariant?: string) => {
        setBlipData(produce((draft) => {
            draft.showBlip = showBlip;
            draft.showBlipVariant = showBlipVariant;
            draft.showBlipSelection = undefined;
            draft.deactivateRequestId = undefined;
        }));
    };

    const requestDeactivateBlip = (blip: IBlipType) => {
        const registryEntry = BLIP_COMPONENTS[blip];
        const handlesDeactivate =
            "component" in registryEntry && registryEntry.handlesDeactivate;

        if (!handlesDeactivate) {
            clearBlip();
            return;
        }

        setBlipData(produce((draft) => {
            if (draft.showBlip !== blip) return;
            draft.deactivateRequestId = Date.now();
        }));
    };

    function getVariantId(variant: BlipVariant) {
        return typeof variant === "string" ? variant : variant.variant;
    }

    const activeEntry = blipData.showBlip ? BLIP_COMPONENTS[blipData.showBlip] : undefined;
    const activeVariantExtendedComponent =
        activeEntry &&
        "component" in activeEntry &&
        blipData.showBlipVariant
            ? activeEntry.variantExtendedComponents?.[blipData.showBlipVariant]
            : undefined;
    const ExtendedComponent =
        activeVariantExtendedComponent ??
        (activeEntry && "component" in activeEntry ? activeEntry.extendedComponent : undefined);

    return (
        <div className="">
            <div className="bg-green-200 flex flex-wrap gap-2 p-2">
                {blipTypes.filter(blip => showAll || !(blip in OBS_BLIPS)).map(blip => {
                    const isActive = blipData.showBlip === blip;
                    const hasObsVersion = blip in OBS_BLIPS;
                    const registryEntry = BLIP_COMPONENTS[blip];
                    const variants = "component" in registryEntry ? registryEntry.variants : undefined;

                    return (
                        <div key={`blip_${blip}`} className="group relative">
                            <Button
                                size="lg"
                                className={`ring-black ${hasObsVersion ? 'opacity-60 hover:bg-blue-900' : ''}`}
                                mode={isActive ? 'activated' : undefined}
                                onClick={() => isActive ? requestDeactivateBlip(blip) : activateBlip(blip)}
                            >{blip}</Button>
                            {variants && (
                                <div
                                    className={`absolute left-0 top-full z-20 min-w-full pt-1 ${isActive && blipData.showBlipVariant ? 'block' : 'hidden group-hover:block'
                                        }`}
                                >
                                    <div className="flex flex-col gap-1 rounded-lg bg-green-100 p-1 shadow-lg ring-1 ring-black/15">
                                        {variants.map((variantEntry) => {
                                            const variant = getVariantId(variantEntry);
                                            const isVariantActive =
                                                isActive && blipData.showBlipVariant === variant;

                                            return (
                                                <Button
                                                    key={`${blip}_${variant}`}
                                                    size="lg"
                                                    variant="b"
                                                    mode={isVariantActive ? 'activated' : undefined}
                                                    className="whitespace-nowrap ring-black"
                                                    onClick={() => isVariantActive ? requestDeactivateBlip(blip) : activateBlip(blip, variant)}
                                                >{variant}</Button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                }
                )}
            </div>
            {ExtendedComponent && (
                <div className="bg-green-50 mt-2 border-t border-black/20 p-2">
                    <ExtendedComponent />
                </div>
            )}
        </div>
    )


}




