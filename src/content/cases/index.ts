import type { ConceptCase } from "../work.ts";
import adfaCafe from "./adfa-cafe.ts";
import adfaCall from "./adfa-call.ts";
import adfaKos from "./adfa-kos.ts";
import adfaSaos from "./adfa-saos.ts";
import arkaMotorGallery from "./arka-motor-gallery.ts";
import dulangLaras from "./dulang-laras.ts";
import dwaraProperti from "./dwara-properti.ts";
import garisBarber from "./garis-barber.ts";
import kafilahZamrud from "./kafilah-zamrud.ts";
import ketukPos from "./ketuk-pos.ts";
import larisBoard from "./laris-board.ts";
import notarisWiradipta from "./notaris-wiradipta.ts";
import opsAutopilot from "./ops-autopilot.ts";
import pindaiNota from "./pindai-nota.ts";
import sahutReview from "./sahut-review.ts";
import sanggaWastu from "./sangga-wastu.ts";
import sekarJanji from "./sekar-janji.ts";
import sela from "./sela-coffee.ts";
import sigapWa from "./sigap-wa.ts";
import takar from "./takar.ts";
import tepiKala from "./tepi-kala.ts";
import tutur from "./tutur.ts";
import telusur from "./telusur.ts";
import tepatShift from "./tepat-shift.ts";
import tilikTransfer from "./tilik-transfer.ts";
import timbang from "./timbang.ts";

/**
 * Concept projects: demos built for fictional businesses, one per service.
 * To add one, create content/cases/<slug>.ts (see the ConceptCase type), import it
 * here and add it to the list. The order here is the order on the site.
 */
export const conceptCases: ConceptCase[] = [sanggaWastu, adfaCafe, adfaKos, dwaraProperti, sekarJanji, arkaMotorGallery, kafilahZamrud, adfaSaos, notarisWiradipta, sela, dulangLaras, garisBarber, adfaCall, tepiKala, sigapWa, telusur, timbang, larisBoard, takar, opsAutopilot, tilikTransfer, pindaiNota, sahutReview, ketukPos, tepatShift, tutur];
