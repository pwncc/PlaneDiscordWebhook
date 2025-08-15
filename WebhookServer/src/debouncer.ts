type Task = () => Promise<void> | void;

export class Debouncer {
  private timers = new Map<string, NodeJS.Timeout>();
  private pendingTask = new Map<string, Task>();

  constructor(private delayMs: number) {}

  schedule(key: string, task: Task) {
    const existing = this.timers.get(key);
    if (existing) clearTimeout(existing);
    this.pendingTask.set(key, task);
    const timeout = setTimeout(async () => {
      this.timers.delete(key);
      const toRun = this.pendingTask.get(key);
      this.pendingTask.delete(key);
      try {
        if (toRun) await toRun();
      } catch (e) {
        // swallow
      }
    }, this.delayMs);
    this.timers.set(key, timeout);
  }
}



