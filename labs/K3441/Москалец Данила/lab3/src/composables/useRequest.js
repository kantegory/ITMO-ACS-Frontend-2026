import { onScopeDispose, ref, shallowRef } from "vue";

export function useRequest() {
    const pending = ref(false);
    const error = shallowRef(null);
    let active;

    async function run(send) {
        active?.abort();
        const controller = new AbortController();
        active = controller;
        pending.value = true;
        error.value = null;

        try {
            const result = await send(controller.signal);
            if (active === controller) return result;
        } catch (cause) {
            if (active === controller) error.value = cause;
        } finally {
            if (active === controller) {
                pending.value = false;
                active = null;
            }
        }
    }

    onScopeDispose(() => {
        active?.abort();
        active = null;
    });

    return { pending, error, run };
}
