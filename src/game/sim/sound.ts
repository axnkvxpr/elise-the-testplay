import type { RoomId } from "./collision";

/** The rooms of her home: the house music plays in these, and nowhere else. */
export const HOUSE_ROOMS: readonly RoomId[] = ["bedroom", "living", "washroom"];

/** True when the house music should be playing in this room. */
export function houseMusicIn(room: RoomId): boolean {
  return HOUSE_ROOMS.includes(room);
}
