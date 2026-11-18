import { useState } from "react";
import BlipAdmin from "../Blip/BlipAdmin";
import ObsBlipAdmin from "../ObsSource/ObsBlipAdmin";
import VidclipAdmin from "../Vidclips/VidclipAdmin";

export default function Overcards() {
    const [showAllLegacyBlips, setShowAllLegacyBlips] = useState(false);

    return (
        <div className="grid grid-cols-[max-content_1fr] m-2 gap-1">
            <div className="m-1 mx-2 mt-2 text-right font-bold bg-white">Vidclips</div>
            <VidclipAdmin />
            <ObsBlipAdmin />
            <div className="m-1 mx-2 mt-2 text-right font-bold bg-white">
                Legacy Blips
                <label className="mt-1 flex items-center justify-end gap-1 text-sm font-normal">
                    <input
                        type="checkbox"
                        checked={showAllLegacyBlips}
                        onChange={event => setShowAllLegacyBlips(event.target.checked)}
                    />
                    show all
                </label>
            </div>
            <BlipAdmin showAll={showAllLegacyBlips} />
        </div>
    );
}
