import type { Config } from "@jest/types";

const config: Config.InitialOptions = {
  setupFiles: ["./jest.setup.ts"],
  transform: {
    "\\.[jt]sx?$": ["babel-jest", { rootMode: "upward" }],
  },
};

export default config;
