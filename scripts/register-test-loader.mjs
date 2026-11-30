// Registers scripts/test-loader.mjs for `npm test`.
import { register } from "node:module";

register(new URL("./test-loader.mjs", import.meta.url));
