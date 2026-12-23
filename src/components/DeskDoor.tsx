"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions";

export function DeskDoor() {
  const [problem, enter, pending] = useActionState(signIn, "");
  return (
    <form action={enter} className="find band">
      <div className="box">
        <label htmlFor="passcode">Passcode</label>
        <input id="passcode" name="passcode" type="password" autoComplete="current-password" required />
      </div>
      <button type="submit" className="button" disabled={pending}>
        Open the desk
      </button>
      <p className="need" role="alert">
        {problem}
      </p>
    </form>
  );
}
