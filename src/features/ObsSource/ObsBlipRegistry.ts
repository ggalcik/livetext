import Philbronium from "../Blip/Philbronium/Philbronium";
import Hello, { HelloAdmin } from "../Blip/Hello";
import Egregore from "../Blip/Egregore";
import Angry, { AngryAdmin } from "../Blip/Angry";
import ForeverAtheist from "../Blip/ForeverAtheist";
import HolyHonkers from "../Blip/HolyHonkers";
import { NamesAdmin } from "../Blip/Names";
import WhySoAngry, { WhySoAngryAdmin } from "../Blip/WhySoAngry";
import MammaMia from "../Blip/MammaMia";
import TheMoreYouKnow from "../Blip/TheMoreYouKnow";
import OverNames from "../Blip/OverNames";
import OverAnalogy from "../Blip/OverAnalogy";
import OverSnail from "../Blip/OverSnail";
import OverOrchestra, { OverOrchestraAdmin } from "../Blip/OverOrchestra";
import SadWindow from "../Blip/SadWindow";
import FastForward from "../Blip/FastForward";
import WhyDoThis, { WhyDoThisAdmin } from "../Blip/WhyDoThis";
import type { BlipProps, BlipVariant } from "../Blip/types";
import type { ObsLayerConfig } from "./types";

export type ObsBlipConfig = ObsLayerConfig & {
  component: React.ComponentType<BlipProps>;
  label?: string;
  variants?: BlipVariant[];
  defaultVariant?: string;
  deactivateAction?: string;
  extendedComponent?: React.ComponentType<{ sendAction: (action: string) => void }>;
};

export const OBS_BLIPS = {

  Hello: {
    component: Hello,
    extendedComponent: HelloAdmin,
    deactivateAction: "end",
  },
  "Why Angry": {
    component: WhySoAngry,
    deactivateAction: "end",
    variants: ["Pick"],
    extendedComponent: WhySoAngryAdmin,
  },
  Egregore: {
    component: Egregore,
    variants: ["Rhizigore"],
  },
  "Angry %": {
    component: Angry,
    extendedComponent: AngryAdmin,
  },
  "Holy Honkers": {
    component: HolyHonkers,
    variants: ["sailor"],
  }, 
  Forever: {
    component: ForeverAtheist,
  },
    "Fav names": {
    component: OverNames,
    deactivateAction: "end",
    extendedComponent: NamesAdmin,
  },
  Snail: {
    component: OverSnail,
    variants: ["1a", "1b", "2", "3", "N", "Xeno"],
  }, "Mamma Mia": {
    component: MammaMia,
  }, philbronium: {
    component: Philbronium,
  },
  Analogy: {
    component: OverAnalogy,
  },
  "The More You Know": {
    component: TheMoreYouKnow,
    variants: ["Space", "Silent", "Broken"],
  },


  Orchestra: {
    component: OverOrchestra,
    extendedComponent: OverOrchestraAdmin,
  },
  SadWindow: {
    component: SadWindow,
    label: "Sad Window",
  },
  "Fast Forward": {
    component: FastForward,
  },

  "Why Do This": {
    component: WhyDoThis,
    extendedComponent: WhyDoThisAdmin,
    insets: {
      top: -100,
      right: -60,
      bottom: 0,
      left: -60,
    },
  },
} satisfies Record<string, ObsBlipConfig>;

export type ObsBlipName = keyof typeof OBS_BLIPS;

export function getObsVariant(config: ObsBlipConfig, variantId?: string) {
  if (!variantId) return undefined;
  const variant = config.variants?.find((entry) =>
    typeof entry === "string" ? entry === variantId : entry.variant === variantId
  );
  return typeof variant === "string" ? { variant } : variant;
}
