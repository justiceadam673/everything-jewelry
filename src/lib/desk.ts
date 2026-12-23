import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { sameText } from "./orders";

const NAME = "desk";
const HOURS = 12;
const sign = (until: string) => createHmac("sha256", process.env.DESK_PASSCODE!).update(`desk ${until}`).digest("hex");

export async function atDesk() {
  if (!process.env.DESK_PASSCODE) return false;
  const [until = "", mark = ""] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  return Number(until) > Date.now() && sameText(mark, sign(until));
}
export async function openDesk(passcode: string) {
  if (!process.env.DESK_PASSCODE || !sameText(passcode, process.env.DESK_PASSCODE)) return false;
  const until = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(NAME, `${until}.${sign(until)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/desk", maxAge: HOURS * 3600 });
  return true;
}
export const closeDesk = async () => (await cookies()).delete({ name: NAME, path: "/desk" });
