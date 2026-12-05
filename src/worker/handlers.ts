import type { Handler } from "./queue";

/** Pipeline steps register here as they are built. `ping` and `explode` exist to test the worker. */
export const handlers: Record<string, Handler> = {
  ping: async () => {},
  explode: async () => {
    throw new Error("This test job always fails.");
  },
};
