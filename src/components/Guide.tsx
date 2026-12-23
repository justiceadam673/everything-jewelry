import type { FloorId } from "@/lib/floors";
import { guides } from "@/lib/guides";

/** Buying advice under the shelves of a floor. */
export function Guide({ floor }: { floor: FloorId }) {
  return (
    <section className="guide band">
      <h2>Before you choose</h2>
      <div>
        {guides[floor].map(([question, answer]) => (
          <div key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
