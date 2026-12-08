import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import { learningsShown, pinned, unpinned } from '../rules/campaign';
import { offerEntries } from './debug-console';
import { holdDesignSpace } from './design-space';
import { UNSIGNED } from './face';
import { backLeavesForMainMenu } from './main-menu';
import { resetMenu } from './menu-scene';
import { wearNavbar } from './navbar';
import { overlayOf } from './overlay-scene';
import { awayUnder, COVERED } from './pointer';
import { campaignHeld, keepCampaign } from './save-entry';
import { standLarge } from './stack';
import { createTree } from './tree';

/** The campaign screen: the navbar, and the technology tree in the room it leaves. */
export class CampaignScreen extends Phaser.Scene {
  constructor() {
    super('campaign');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);
    const { bubbles } = wearNavbar(this, 'campaign');
    backLeavesForMainMenu(this);
    const away = awayUnder(this);
    const overlay = overlayOf(this);
    const large = standLarge(overlay, CATALOGUE, UNSIGNED, (up) => {
      tree.cover(away('overlay', up));
    });
    const held = campaignHeld();
    if (held.unshown.length > 0) keepCampaign(learningsShown(held));
    const tree = createTree(this, bubbles, CATALOGUE, held, large.show, (technology, on) => {
      const campaign = campaignHeld();
      keepCampaign(on ? pinned(CATALOGUE, campaign, technology) : unpinned(campaign, technology));
    });
    offerEntries(this, { seed: undefined, veiled: undefined, unit: undefined });
    resetMenu(this, (under) => {
      tree.cover(away('menu', under));
      if (under) overlay.input.emit(COVERED);
    });
  }
}
