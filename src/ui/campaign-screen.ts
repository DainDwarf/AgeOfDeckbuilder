import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import { learningsShown, pinned, unpinned } from '../rules/campaign';
import { standBrowse } from './browse';
import { offerEntries } from './debug-console';
import { holdDesignSpace } from './design-space';
import { backLeavesForMainMenu } from './main-menu';
import { resetMenu } from './menu-scene';
import { wearNavbar } from './navbar';
import { overlayOf } from './overlay-scene';
import { awayUnder, COVERED } from './pointer';
import { campaignHeld, keepCampaign } from './save-entry';
import { layingUnderNavbar } from './stack';
import { createTree } from './tree';
import { campaignTutorialShown, tutorIfUnseen } from './tutorial';

/** The campaign screen: the navbar, and the technology tree in the room it leaves. */
export class CampaignScreen extends Phaser.Scene {
  constructor() {
    super('campaign');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);
    const worn = wearNavbar(this, 'campaign');
    backLeavesForMainMenu(this);
    const away = awayUnder(this);
    const overlay = overlayOf(this);
    /** Whether either scrim stands over the screen, and whether its tutorial waits for both to go. */
    let covered = false;
    let due = false;
    const tutorIfDue = (): void => {
      if (!due || covered) return;
      due = false;
      tutorIfUnseen(tutor, 'campaign', () => campaignTutorialShown(tree.tutorialThings()));
    };
    const covering = (now: boolean): void => {
      covered = now;
      tree.cover(now);
      tutorIfDue();
    };
    const { large, tutor } = standBrowse(overlay, CATALOGUE, (up) => {
      covering(away('overlay', up));
    });
    const held = campaignHeld();
    if (held.unshown.length > 0) keepCampaign(learningsShown(held));
    const { inspecting } = layingUnderNavbar(this, CATALOGUE, worn, large);
    const tree = createTree(this, worn.bubbles, CATALOGUE, held, inspecting, (technology, on) => {
      const campaign = campaignHeld();
      keepCampaign(on ? pinned(CATALOGUE, campaign, technology) : unpinned(campaign, technology));
    });
    offerEntries(this, { seed: undefined, veiled: undefined, unit: undefined });
    resetMenu(this, (under) => {
      covering(away('menu', under));
      if (under) overlay.input.emit(COVERED);
    });
    tree.played(() => {
      due = true;
      tutorIfDue();
    });
  }
}
