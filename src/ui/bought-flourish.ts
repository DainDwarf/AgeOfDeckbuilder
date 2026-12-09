import Phaser from 'phaser';
import { BOUGHT_LENGTH, boughtAt } from './bought-shape';
import { CARD_HEIGHT } from './card-face';
import { CARD_WIDTH } from './card-frames';
import type { LaidStack, PricedStack } from './collection-stack';
import type { Stratum } from './design-space';
import { drawParticles } from './flourish';
import { goldLight } from './learned-flourish';
import { droppedWithScene } from './map-fade';
import { ROW_GLINT_STARS } from './row-flourish';

/** How many pixels of the texture a card's own shape is lit from make a unit. */
const SHAPE_PIXELS = 2;

/** A stack a copy was bought onto, and what its panel lays lights in, over every stack it holds. */
export type BoughtOn = PricedStack & { readonly lights: Phaser.GameObjects.Container };

/** The copies bought on a screen, each shown on its stack. */
export type BoughtFlourishes = {
  /** The copy just bought stamped onto its stack as the buy laid it and its shape lit, its waiting price reacting again as it ends. */
  play(on: BoughtOn): void;
  /** Every copy playing taken down at once, every price reacting. */
  end(): void;
};

/**
 * The shape of a stack's top card as it now shows, drawn whole under the key handed, which the caller
 * lets go: an image of it filled in influence's gold and added as light, standing where the top card
 * stands in the stack's room, hidden.
 */
function shapeLit(scene: Phaser.Scene, stack: LaidStack, key: string): Phaser.GameObjects.Image {
  const face = stack.copyTop().root;
  const box = face.getBounds();
  face.setScale(SHAPE_PIXELS).setPosition(-box.x * SHAPE_PIXELS, -box.y * SHAPE_PIXELS);
  const texture = scene.textures.addDynamicTexture(
    key,
    Math.ceil(box.width * SHAPE_PIXELS),
    Math.ceil(box.height * SHAPE_PIXELS),
  );
  if (texture === null) throw new Error(`a texture stands under ${key} already`);
  droppedWithScene(scene, key);
  texture.draw(face).render();
  face.destroy();
  return goldLight(scene, key)
    .setPosition(stack.top.root.x + box.x, stack.top.root.y + box.y)
    .setOrigin(0, 0)
    .setScale(1 / SHAPE_PIXELS)
    .setTintMode(Phaser.TintModes.FILL);
}

/**
 * The copies bought on the scene, at the wall clock's pace on its own tweens, the copy in the air
 * standing on the stratum handed; `settled` is told as each has played, its price reacting again.
 */
export function boughtFlourishes(
  scene: Phaser.Scene,
  on: Stratum,
  settled: () => void,
): BoughtFlourishes {
  const playing = new Set<{ readonly tween: Phaser.Tweens.Tween; readonly down: () => void }>();

  return {
    play({ stack, price, lights }) {
      const { id, root, top } = stack;
      const landing = stack.copyTop();
      landing.root.setPosition(0, CARD_HEIGHT / 2);
      let copy: Phaser.GameObjects.Container | undefined = scene.add
        .container(0, 0, [landing.root])
        .setName(`bought-copy-${id}`);
      on.layer.add(copy);
      const key = `bought-shape-${id}`;
      const shape = shapeLit(scene, stack, key);
      const glints = ROW_GLINT_STARS.map((star) => goldLight(scene, star));
      const lit = scene.add.container(0, 0, [shape, ...glints]).setName(`bought-flourish-${id}`);
      lights.add(lit);
      const standing = new Phaser.GameObjects.Components.TransformMatrix();
      const above = new Phaser.GameObjects.Components.TransformMatrix();

      const draw = (since: number): void => {
        const at = boughtAt(since, { width: CARD_WIDTH, height: CARD_HEIGHT });
        lit.setPosition(root.x, root.y);
        shape.setAlpha(at.light).setVisible(at.light > 0);
        drawParticles(glints, { x: 0, y: 0 }, at.glints);
        if (copy === undefined) return;
        if (at.copy === undefined) {
          copy.destroy();
          copy = undefined;
          return;
        }
        top.root.getWorldTransformMatrix(standing, above);
        copy
          .setPosition(standing.tx, standing.ty - CARD_HEIGHT / 2)
          .setScale(at.copy.scale)
          .setAlpha(at.copy.strength);
      };
      const down = (): void => {
        copy?.destroy();
        lit.destroy();
        scene.textures.remove(key);
        price.wait(false);
        playing.delete(flourish);
      };
      draw(0);
      const tween = scene.tweens.addCounter({
        from: 0,
        to: BOUGHT_LENGTH,
        duration: BOUGHT_LENGTH,
        onUpdate: (counter) => {
          draw(counter.getValue() ?? BOUGHT_LENGTH);
        },
        onComplete: () => {
          down();
          settled();
        },
      });
      const flourish = { tween, down };
      playing.add(flourish);
    },
    end() {
      for (const { tween, down } of playing) {
        tween.stop();
        down();
      }
    },
  };
}
