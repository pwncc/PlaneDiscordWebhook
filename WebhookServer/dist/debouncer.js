export class Debouncer {
    constructor(delayMs) {
        this.delayMs = delayMs;
        this.timers = new Map();
        this.pendingTask = new Map();
    }
    schedule(key, task) {
        const existing = this.timers.get(key);
        if (existing)
            clearTimeout(existing);
        this.pendingTask.set(key, task);
        const timeout = setTimeout(async () => {
            this.timers.delete(key);
            const toRun = this.pendingTask.get(key);
            this.pendingTask.delete(key);
            try {
                if (toRun)
                    await toRun();
            }
            catch (e) {
                // swallow
            }
        }, this.delayMs);
        this.timers.set(key, timeout);
    }
}
