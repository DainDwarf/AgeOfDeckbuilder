import type Phaser from 'phaser';
import type { Catalogue } from '../rules/catalogue';
import { reckonable, unitsToAct } from '../rules/chronicle';
import type { Chronicle } from '../rules/state';
import type { Unit } from '../rules/units';
import { trayNow } from './band';
import { besideWidth, createSignButton } from './chrome';
import { addText, type Box, onResize, type Stratum, UI_FONT } from './design-space';
import { css, LOOK } from './look';
import { nameOver } from './piles';
import { onClick, onHover } from './pointer';
import { text } from './text';
import type { Tooltip } from './tooltip';
import { unitsToActOver } from './tray-layout';

const COUNT_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '16px',
  fontStyle: 'bold',
  color: css(LOOK.metalInk),
};

export type UnitsToAct = {
  render(chronicle: Chronicle): void;
  /** Whether the count reads the chronicle it renders, or stands down. */
  live(on: boolean): void;
  /** Whether city mode is on: the count stands down while it is, whatever it reads. */
  cityMode(on: boolean): void;
  /**
   * The unit counted next after the unit of that number, in the order the units entered the map:
   * the first after the last, and where no number is handed; nothing while the count stands down.
   */
  next(after: number | undefined): Unit | undefined;
  /** Whether the object is the button: it reacts to every left click on it itself. */
  owns(object: Phaser.GameObjects.GameObject): boolean;
};

/**
 * The count of the player's units that can still act: a button of the kit's silver over End turn
 * wearing the units' shield and the count, standing where the bar reckons out of city mode and down
 * at none; the rest on it raises its name over it, and a left click on it is `pressed`.
 */
export function createUnitsToAct(
  scene: Phaser.Scene,
  on: Stratum,
  catalogue: Catalogue,
  tooltip: Tooltip,
  pressed: () => void,
): UnitsToAct {
  const number = addText(scene, 0, 0, '', COUNT_STYLE).setName('units-to-act-count');
  const laid = (): Box => unitsToActOver(trayNow().endTurn, besideWidth(number));
  let box = laid();
  const button = createSignButton(scene, 'silver', 'units', box, 'units-to-act', {}, number);
  button.ink(LOOK.metalInk);
  on.layer.add([button.face, button.sign, number]);
  onClick(button.face, pressed);

  const name = (): void => {
    nameOver(tooltip, button.face, text('button.units-to-act'), box);
  };
  const hover = onHover(button.face, name, () => {
    tooltip.hide();
  });

  /** The button laid over End turn as wide as its count asks, a name standing under the pointer laid again with it. */
  const lay = (): void => {
    const was = box;
    box = laid();
    button.place(box);
    if (!hover.hovered || (box.x === was.x && box.y === was.y)) return;
    tooltip.hide();
    name();
  };
  onResize(scene, lay);

  let rendered: Chronicle | undefined;
  let reading = true;
  let city = false;

  /** The units counted, by number; none while the count stands down. */
  const counted = (): Unit[] => {
    if (!reading || city || rendered === undefined || !reckonable(rendered)) return [];
    const acting = unitsToAct(catalogue, rendered);
    return rendered.units
      .filter(({ id }) => acting.has(id))
      .sort((one, other) => one.id - other.id);
  };

  const read = (): void => {
    const count = counted().length;
    for (const object of [button.face, button.sign, number]) object.setVisible(count > 0);
    if (count === 0) return;
    number.setText(String(count));
    lay();
  };

  return {
    render(chronicle: Chronicle): void {
      rendered = chronicle;
      read();
    },
    live(on: boolean): void {
      reading = on;
      read();
    },
    cityMode(on: boolean): void {
      city = on;
      read();
    },
    next(after: number | undefined): Unit | undefined {
      const units = counted();
      return units.find(({ id }) => after !== undefined && id > after) ?? units[0];
    },
    owns(object: Phaser.GameObjects.GameObject): boolean {
      return object === button.face;
    },
  };
}
