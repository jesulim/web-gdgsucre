import { mock } from "bun:test"

// Bun shares mocked modules between test files, so every certificate test uses this one fake db.
export const fakeDb = {
  findFirstArgs: [] as unknown[],
  findManyArgs: [] as unknown[],
  findFirstResult: undefined as unknown,
  findManyResult: [] as unknown[],
}

mock.module("@/db/client", () => ({
  db: {
    query: {
      certificates: {
        findFirst: async (args: unknown) => {
          fakeDb.findFirstArgs.push(args)
          return fakeDb.findFirstResult
        },
        findMany: async (args: unknown) => {
          fakeDb.findManyArgs.push(args)
          return fakeDb.findManyResult
        },
      },
    },
  },
}))
