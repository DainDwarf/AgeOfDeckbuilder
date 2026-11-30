import { type Catalogue, technologyOf } from '../rules/catalogue';
import { technologyArtOf } from './art-box';
import { ART_SHEET_KEY, artFrameOf, ICON_SHARE } from './art-sheet';
import { FRONTS } from './card-frames';
import { type ArtPicture, buildingFace, cardFaceAtStart, type Face } from './face';
import type { Made, Sheet } from './sheet';

/** The key of the sheet every medallion's picture is painted into, cut round. */
export const MEDALLION_SHEET_KEY = 'medallions';

/** How many pixels across a picture of the medallions sheet is painted. */
export const MEDALLION_PIXELS = 256;

/**
 * What a technology's medallion pictures: the face of the first card it unlocks, the city's card of
 * the city's building it unlocks where it unlocks no card, or a picture of its own, by its file.
 */
export type MedallionPicture =
  | { readonly kind: 'face'; readonly face: Face }
  | { readonly kind: 'own'; readonly file: string };

/** What a technology's medallion pictures; a technology with nothing to picture is refused. */
export function medallionPictureOf(catalogue: Catalogue, technology: string): MedallionPicture {
  const { unlocks } = technologyOf(catalogue, technology);
  const [card] = Object.keys(unlocks.cards);
  if (card !== undefined) {
    return { kind: 'face', face: cardFaceAtStart(catalogue, card, undefined) };
  }
  if (unlocks.city !== undefined) {
    return { kind: 'face', face: buildingFace(catalogue, unlocks.city.building) };
  }
  const file = technologyArtOf(technology);
  if (file === undefined) throw new Error(`the technology ${technology} has nothing to picture`);
  return { kind: 'own', file };
}

/** The picture a face holds; a face holding none is refused. */
function artOf(face: Face): ArtPicture {
  if (face.art === undefined) throw new Error(`the face of ${face.id} holds no picture`);
  return face.art;
}

/** The frame of the medallions sheet a picture stands in. */
export function medallionFrameOf(picture: MedallionPicture): string {
  switch (picture.kind) {
    case 'face': {
      const art = artOf(picture.face);
      return `round-${artFrameOf(art, art.window)}`;
    }
    case 'own':
      return `round-${picture.file}`;
  }
}

/** How wide a share of its window's narrower measure the square a round is cut from stands. */
const CUT_SHARE = 0.9;

/**
 * A picture painted round: a face's art, a square cut about its window's middle; or a picture of its
 * own on nothing, as large as a lone icon stands in a window.
 */
function roundMade(picture: MedallionPicture): Made {
  const side = MEDALLION_PIXELS;
  return {
    frame: medallionFrameOf(picture),
    width: side,
    height: side,
    paint: (context, paintingIn) => {
      context.beginPath();
      context.arc(side / 2, side / 2, side / 2, 0, 2 * Math.PI);
      context.clip();
      switch (picture.kind) {
        case 'face': {
          const art = artOf(picture.face);
          const { window, glass } = FRONTS[art.window];
          const from = paintingIn(ART_SHEET_KEY, artFrameOf(art, art.window));
          const cut = CUT_SHARE * Math.min(window.width, window.height);
          const x = from.x + window.x + window.width / 2 - glass.x - cut / 2;
          const y = from.y + window.y + window.height / 2 - glass.y - cut / 2;
          context.drawImage(from.canvas, x, y, cut, cut, 0, 0, side, side);
          return;
        }
        case 'own': {
          const from = paintingIn(MEDALLION_SHEET_KEY, picture.file);
          const scale = (ICON_SHARE * side) / Math.max(from.width, from.height);
          const width = from.width * scale;
          const height = from.height * scale;
          context.drawImage(
            from.canvas,
            from.x,
            from.y,
            from.width,
            from.height,
            (side - width) / 2,
            (side - height) / 2,
            width,
            height,
          );
          return;
        }
      }
      const unlisted: never = picture;
      throw new Error(`no medallion pictures ${JSON.stringify(unlisted)}`);
    },
  };
}

/** The sheet every technology's medallion picture is painted into, after the art sheet. */
export function medallionSheet(catalogue: Catalogue): Sheet {
  const pictures = new Map<string, MedallionPicture>();
  for (const technology of Object.keys(catalogue.technologies)) {
    const picture = medallionPictureOf(catalogue, technology);
    pictures.set(medallionFrameOf(picture), picture);
  }
  const painted = [...pictures.values()];
  return {
    key: MEDALLION_SHEET_KEY,
    files: [
      ...new Set(painted.flatMap((picture) => (picture.kind === 'own' ? [picture.file] : []))),
    ],
    made: painted.map(roundMade),
    side: 2048,
    rowGap: 8,
    columnGap: 8,
  };
}
