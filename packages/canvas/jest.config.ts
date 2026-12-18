import type { Config } from "@jest/types";

const config: Config.InitialOptions = {
  transform: {
    "\\.[jt]sx?$": ["babel-jest", { rootMode: "upward" }],
  },
  moduleNameMapper: {
    "@lololabs/easyblocks-core/_internals":
      "@lololabs/easyblocks-core/dist/cjs/_internals.cjs",
  },
};

export default config;
