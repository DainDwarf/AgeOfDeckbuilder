import type Phaser from 'phaser';
import type { Catalogue } from '../rules/catalogue';
import { reckonable, unitsToAct } from '../rules/chronicle';
import type { Chronicle } from '../rules/state';
import { trayNow } from './band';
import { besideWidth, createSignButton } from './chrome';
import { addText, type Box, onResize, type Stratum, UI_FONT } from './design-space';
import { css, LOOK } from './look';
import { nameOver } from './piles';
import { onHover } from './pointer';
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
};

/**
 * The count of the player's units that can still act: a button of the kit's silver over End turn
 * wearing the units' shield and the count, standing where the resource bar reads its reckoning and
 * down at none. The rest on it raises its name over it.
 */
export function createUnitsToAct(
  scene: Phaser.Scene,
  on: Stratum,
  catalogue: Catalogue,
  tooltip: Tooltip,
): UnitsToAct {
  const number = addText(scene, 0, 0, '', COUNT_STYLE).setName('units-to-act-count');
  const laid = (): Box => unitsToActOver(trayNow().endTurn, besideWidth(number));
  let box = laid();
  const button = createSignButton(
    scene,
    'silver',
    'units',
    box,
    'units-to-act',
    { live: () => false },
    number,
  );
  button.ink(LOOK.metalInk);
  on.layer.add([button.face, button.sign, number]);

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
  const read = (): void => {
    const count =
      reading && rendered !== undefined && reckonable(rendered)
        ? unitsToAct(catalogue, rendered).size
        : 0;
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
  };
}
