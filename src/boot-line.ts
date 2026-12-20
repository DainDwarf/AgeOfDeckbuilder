import { DESIGN_HEIGHT, DESIGN_WIDTH } from './ui/design-space';
import { css, LOOK } from './ui/look';

// Phaser cannot draw this: the game that would is what the boot is fetching (DOGMAS.md, Stack).
const line = document.createElement('div');
// Positioned, it stands over the canvas Phaser appends after it.
Object.assign(line.style, {
  position: 'fixed',
  left: '0',
  bottom: '0',
  width: '0',
  height: `min(calc(100vw * 32 / ${DESIGN_WIDTH}), calc(100vh * 32 / ${DESIGN_HEIGHT}))`,
  background: css(LOOK.bootLine),
  pointerEvents: 'none',
});
document.body.append(line);

/** How strongly the line stands, out of one. */
let strength = 1;

/**
 * The line along the window's bottom edge while the game boots: what it reads, the share of the
 * window's width it stands across, out of one; its strength, as a fade carries it; and its leaving
 * the page.
 */
export const BOOT_LINE = {
  reads(share: number): void {
    line.style.width = `${100 * share}%`;
  },
  get alpha(): number {
    return strength;
  },
  set alpha(to: number) {
    strength = to;
    line.style.opacity = String(to);
  },
  gone(): void {
    line.remove();
  },
};
