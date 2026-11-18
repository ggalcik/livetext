import OBSWebSocket from "obs-websocket-js";

let client: OBSWebSocket | undefined;
let connecting: Promise<OBSWebSocket> | undefined;
let pending: Promise<unknown> = Promise.resolve();

async function getClient() {
    if (client) return client;
    if (connecting) return connecting;
    connecting = (async () => {
        const connection = new OBSWebSocket();
        await connection.connect(
            import.meta.env.VITE_OBS_WEBSOCKET_URL ?? "ws://127.0.0.1:4455",
            import.meta.env.VITE_OBS_WEBSOCKET_PASSWORD,
        );
        connection.once("ConnectionClosed", () => {
            if (client === connection) client = undefined;
        });
        client = connection;
        return connection;
    })();
    try {
        return await connecting;
    } finally {
        connecting = undefined;
    }
}

type SceneItem = { sourceName: string; sceneItemId: number; isGroup?: boolean };
type LocatedItem = SceneItem & { parent: string };
type VisibilitySnapshot = (LocatedItem & { originalVisible: boolean })[];

/** Save both sources before changing either; retain exact scene item locations for restoration. */
export function startAreaCapture(): Promise<{ restore: () => Promise<void>; error: unknown }> {
    const operation = pending.then(async () => {
        const obs = await getClient();
        const { currentProgramSceneName } = await obs.call("GetCurrentProgramScene");
        const names = new Set(["livetext capture", "livetext overlay"]);
        const matches = await findItems(obs, currentProgramSceneName, names);
        const items = matches.filter(item => item.parent === "Basic");
        for (const name of names) {
            if (!items.some(item => item.sourceName === name)) throw new Error(`OBS source not found: Basic / ${name}`);
        }
        const snapshot: VisibilitySnapshot = await Promise.all(items.map(async item => ({
            ...item,
            originalVisible: (await obs.call("GetSceneItemEnabled", {
                sceneName: item.parent,
                sceneItemId: item.sceneItemId,
            })).sceneItemEnabled,
        })));
        const restore = () => {
            const restoration = pending.then(async () => {
                const connection = await getClient();
                for (const item of snapshot) {
                    await connection.call("SetSceneItemEnabled", {
                        sceneName: item.parent,
                        sceneItemId: item.sceneItemId,
                        sceneItemEnabled: item.originalVisible,
                    });
                }
            });
            pending = restoration.catch(() => undefined);
            return restoration;
        };
        // Return the restoration handle even if a write fails, so the user can retry restoring.
        let error: unknown;
        try {
            for (const item of [...snapshot].sort((a, b) => Number(a.sourceName === "livetext capture") - Number(b.sourceName === "livetext capture"))) {
                await obs.call("SetSceneItemEnabled", {
                    sceneName: item.parent,
                    sceneItemId: item.sceneItemId,
                    sceneItemEnabled: item.sourceName === "livetext capture",
                });
            }
        } catch (cause) {
            error = cause;
        }
        return { restore, error };
    });
    pending = operation.catch(() => undefined);
    return operation;
}

async function findItems(
    obs: OBSWebSocket,
    parent: string,
    names: Set<string>,
    isGroup = false,
): Promise<LocatedItem[]> {
    const { sceneItems } = await obs.call(
        isGroup ? "GetGroupSceneItemList" : "GetSceneItemList",
        { sceneName: parent },
    );
    const items = sceneItems as SceneItem[];
    const matches = items.filter(item => names.has(item.sourceName))
        .map(item => ({ ...item, parent }));
    for (const item of items) {
        if (item.isGroup) matches.push(...await findItems(obs, item.sourceName, names, true));
    }
    return matches;
}

/** Sets named sources/groups in the current program scene, including sources inside groups.
 * Include a group name explicitly to change the group's own visibility as well.
 * Calls run in order so a quick hide/show cannot finish with the source hidden.
 * Rejects on OBS errors or missing names; callers decide how to report failures.
 * Supply groupName to target only direct children of that group.
 */
export function setCurrentSceneSourcesVisible(
    sourceNames: readonly string[],
    visible: boolean,
    groupName?: string,
): Promise<void> {
    const names = new Set(sourceNames);
    const operation = pending.then(async () => {
        if (!names.size) return;
        const obs = await getClient();
        const { currentProgramSceneName } = await obs.call("GetCurrentProgramScene");
        const matches = await findItems(obs, currentProgramSceneName, names);
        const items = groupName === undefined ? matches : matches.filter(item => item.parent === groupName);
        const missing = [...names].filter(name => !items.some(item => item.sourceName === name));
        if (missing.length) throw new Error(`OBS sources not found in ${currentProgramSceneName}${groupName ? ` / ${groupName}` : ""}: ${missing.join(", ")}`);
        await Promise.all(items.map(item => obs.call("SetSceneItemEnabled", {
            sceneName: item.parent,
            sceneItemId: item.sceneItemId,
            sceneItemEnabled: visible,
        })));
    });
    pending = operation.catch(() => undefined);
    return operation;
}

/** Controls the main LiveText capture inside Basic without changing the group itself. */
export function setLivetextCaptureVisible(visible: boolean): Promise<void> {
    return setCurrentSceneSourcesVisible(["livetext capture"], visible, "Basic");
}

/** Temporarily reveal the capture and hide overlays, restoring their original visibility.
 * Queue restoration immediately, even if cleanup happens before OBS responds.
 */
export function temporarilyShowLivetextCapture(): () => void {
    return temporarilySetLivetextVisibility(true, true);
}

/** Hide the Basic capture until cleanup, then restore its previous visibility. */
export function temporarilyHideLivetextCapture(): () => void {
    return temporarilySetLivetextVisibility(false, false);
}

function temporarilySetLivetextVisibility(captureVisible: boolean, hideOverlays: boolean): () => void {
    let changedItems: (LocatedItem & { originalVisible: boolean })[] = [];
    const operation = pending.then(async () => {
        const obs = await getClient();
        const { currentProgramSceneName } = await obs.call("GetCurrentProgramScene");
        const matches = await findItems(obs, currentProgramSceneName, new Set(
            hideOverlays ? ["livetext capture", "livetext overlay"] : ["livetext capture"],
        ));
        const items = matches.filter(item => item.parent === "Basic");
        if (!items.some(item => item.sourceName === "livetext capture")) {
            throw new Error("OBS source not found: Basic / livetext capture");
        }
        for (const item of items) {
            const { sceneItemEnabled } = await obs.call("GetSceneItemEnabled", {
                sceneName: item.parent,
                sceneItemId: item.sceneItemId,
            });
            const visible = item.sourceName === "livetext capture" && captureVisible;
            if (sceneItemEnabled !== visible) {
                changedItems.push({ ...item, originalVisible: sceneItemEnabled });
                await obs.call("SetSceneItemEnabled", {
                    sceneName: item.parent,
                    sceneItemId: item.sceneItemId,
                    sceneItemEnabled: visible,
                });
            }
        }
    });
    pending = operation.catch(error => console.warn("Could not set OBS visibility for blip:", error));
    let released = false;
    return () => {
        if (released) return;
        released = true;
        const restoration = pending.then(async () => {
            if (!changedItems.length) return;
            const obs = await getClient();
            for (const item of changedItems) {
                await obs.call("SetSceneItemEnabled", {
                    sceneName: item.parent,
                    sceneItemId: item.sceneItemId,
                    sceneItemEnabled: item.originalVisible,
                });
            }
            changedItems = [];
        });
        pending = restoration.catch(error => console.warn("Could not restore OBS visibility after blip:", error));
    };
}
