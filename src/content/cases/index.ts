import type { ConceptCase } from "../work.ts";
import larisBoard from "./laris-board.ts";

/**
 * Concept projects: demos built for fictional small businesses, one per service.
 * To add one, create content/cases/<slug>.ts (see the ConceptCase type), import it
 * here and add it to the list. The order here is the order on the site.
 */
export const conceptCases: ConceptCase[] = [larisBoard];
