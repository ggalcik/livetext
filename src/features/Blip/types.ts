import { z } from 'zod';

export const blipTypes = [
    'Why Angry', 'Why Do This', 'Holy Honkers', 'Orchestra', 'Snail', 'Goalpost', 
    'Mamma Mia', 'The More You Know',
     'Egregore', 'Fav names', 'Hello', 'Analogy'
] as const;

export const blipTypeSchema = z.enum(blipTypes);
export type IBlipType = z.infer<typeof blipTypeSchema>;

export const BlipDataSchema = z.object({
    showBlip: blipTypeSchema.optional(),
    showBlipVariant: z.string().optional(),
    showBlipSelection: z.number().optional(),
    deactivateRequestId: z.number().optional(),
});
export type BlipData = z.infer<typeof BlipDataSchema>;

export const RheasonSchema = z.object({
    person: z.string(),
    saying: z.string(),
});
export type Rheason = z.infer<typeof RheasonSchema>;

export const WhySoAngryBlipSchema = z.object({
    active: RheasonSchema.optional(),
    used: z.array(RheasonSchema),
});
export type WhySoAngryBlip = z.infer<typeof WhySoAngryBlipSchema>;

export const NamesBlipSchema = z.object({
    names: z.string(),
    currentDate: z.string(),
    history: z.record(z.string(), z.string()).optional(),
});
export type NamesBlip = z.infer<typeof NamesBlipSchema>;

export const NamesDisplaySchema = NamesBlipSchema.pick({ names: true, currentDate: true }).extend({
    historical: z.boolean(),
});
export type NamesDisplayData = z.infer<typeof NamesDisplaySchema>;


export const HelloBlipSchema = z.object({
    todayDate: z.string(),
    allNames: z.array(z.string()),
    selectedNames: z.array(z.string()),
    waveRequestId: z.number().optional(),
    waveActive: z.boolean().optional(),
    hellos: z.array(z.string()).optional(),
    history: z.record(z.string(), z.array(z.string())).optional(),
});
export type HelloBlip = z.infer<typeof HelloBlipSchema>;


export type BlipProps = {
    endBlip: () => void,
    source?: "OBS",
    obsAction?: string,
    obsActionRequestId?: number,
    deactivateRequestId?: number,
    variant?: string,
    selection?: number,
    opts?: Record<string, string|boolean>,
};

type BlipOpts = Record<string, string | boolean>;

export type BlipConfig = {
    component: React.ComponentType<BlipProps>;
    extendedComponent?: React.ComponentType;
    variantExtendedComponents?: Record<string, React.ComponentType>;
    opts: BlipOpts;
    variants?: BlipVariant[];
    handlesDeactivate?: boolean;
};

export type BlipVariant =
    | string
    | {
        variant: string;
        opts?: BlipOpts;
    };

export type BlipEntry =
    | React.ComponentType<BlipProps>
    | BlipConfig;
