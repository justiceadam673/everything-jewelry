import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Facts } from "@/components/Facts";
import { Gem } from "@/components/Gem";
import { Guide } from "@/components/Guide";
import { FloorLink } from "@/components/Lift";
import { Pic } from "@/components/Pic";
import { Shelf } from "@/components/Shelf";
import { Stage } from "@/components/Stage";
import { catalogue } from "@/lib/catalogue";
import { floorOf, floors } from "@/lib/floors";
import { onFloor } from "@/lib/pieces";
import { listed, trail } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => floors.map((f) => ({ id: f.id }));

export async function generateMetadata({ params }: PageProps<"/floor/[id]">): Promise<Metadata> {
  const floor = floorOf((await params).id);
  if (!floor) return {};
  const shelves = floor.shelves.map((s) => s.name.toLowerCase()).join(", ");
  return { ...listed(`/floor/${floor.id}`), title: `${floor.name} for women and men`, description: `${floor.line} On this floor: ${shelves}.` };
}

export default async function FloorPage({ params }: PageProps<"/floor/[id]">) {
  const floor = floorOf((await params).id);
  if (!floor) notFound();
  const pieces = onFloor(await catalogue(), floor.id);
  const near = [floors[floor.level], floors[floor.level - 2]].filter(Boolean);
  return (
    <div className="floor" data-floor={floor.id} style={{ "--wall": floor.wall, "--deep": floor.deep, "--stone": floor.stone, "--glow": floor.glow, "--on": floor.ink } as CSSProperties}>
      <Facts data={trail(["Everything Jewelry", "/"], [floor.name, `/floor/${floor.id}`])} />
      <Stage floor={floor} className="floor-stage">
        <Gem floor={floor} live />
        <div className="floor-title band">
          <h1>{floor.name}</h1>
          <p>{floor.line}</p>
        </div>
        <div className="plinth">
          <Pic img={floor.star} alt="" sizes="(max-width: 900px) 80vw, 560px" eager />
        </div>
        <span className="floor-number" aria-hidden="true">
          {floor.level}
        </span>
      </Stage>
      <div className="shelves">
        {floor.shelves.map((s) => (
          <Shelf key={s.id} title={s.name} pieces={pieces.filter((p) => p.shelf === s.id)} href={`/catalogue?floor=${floor.id}&shelf=${s.id}`} />
        ))}
        {!pieces.length && <p className="shelves-empty band">New pieces are on their way to this floor.</p>}
      </div>
      <Guide floor={floor.id} />
      <nav className="next-floors" aria-label="Other floors">
        {near.map((f) => (
          <FloorLink key={f.id} id={f.id} style={{ "--wall": f.wall, "--deep": f.deep, "--on": f.ink } as CSSProperties}>
            <Gem floor={f} live />
            <span>
              {f.level > floor.level ? "Up to" : "Down to"}
              <strong>{f.name}</strong>
            </span>
          </FloorLink>
        ))}
      </nav>
    </div>
  );
}
