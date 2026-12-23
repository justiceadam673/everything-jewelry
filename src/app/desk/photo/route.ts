import { atDesk } from "@/lib/desk";
import { keepPhoto, NotAPhoto, photosReady } from "@/lib/photos";

const MOST = 4_400_000; // Vercel turns away anything over 4.5 MB before it gets here

/** Takes one photo from the desk and answers with its name in the photo store. */
export async function POST(request: Request) {
  const no = (problem: string, status: number) => Response.json({ problem }, { status });
  if (!(await atDesk())) return no("The desk has locked itself. Open the order desk in another tab, enter the passcode, then try again here.", 401);
  if (!photosReady()) return no("The photo store is not connected yet.", 503);
  const file = Buffer.from(await request.arrayBuffer());
  if (!file.length || file.length > MOST) return no("That photo is too big. Try a smaller copy.", 413);
  try {
    return Response.json({ img: await keepPhoto(file) });
  } catch (e) {
    if (e instanceof NotAPhoto) return no("That file could not be read as a photo. Try a JPG or PNG.", 415);
    console.error("Photo not kept", e);
    return no("The photo could not be saved just now. Try again in a moment.", 502);
  }
}
