import { arcade } from "./arcade.js";
import { clinic } from "./clinic.js";
import { memory } from "./memory.js";
import { park } from "./park.js";

/** The world each project lives in, by the id of its stop. */
export const worlds = { redis: memory, quality: clinic, pupzy: park, sahsah: arcade };
