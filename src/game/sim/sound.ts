import type { RoomId } from "./collision";

/** The music tracks: one for her home, one for the store. */
export type MusicId = "house" | "store";

/** The rooms of her home: the house music plays in these. */
export const HOUSE_ROOMS: readonly RoomId[] = ["bedroom", "living", "washroom"];

/** The music that plays in this room. */
export function musicIn(room: RoomId): MusicId {
  return HOUSE_ROOMS.includes(room) ? "house" : "store";
}
