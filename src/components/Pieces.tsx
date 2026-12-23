"use client";

import { createContext, use, type ReactNode } from "react";
import type { Piece } from "@/lib/pieces";

const PiecesContext = createContext<Piece[]>([]);

/** Everything on the shelves, for the bag, the search and the catalogue. */
export const usePieces = () => use(PiecesContext);
/** Samples are marked one by one once they share the shelves with real pieces. */
export const useSampleMark = (piece: Piece) => !!piece.sample && use(PiecesContext).some((p) => !p.sample);
export const PiecesProvider = ({ pieces, children }: { pieces: Piece[]; children: ReactNode }) => <PiecesContext value={pieces}>{children}</PiecesContext>;
