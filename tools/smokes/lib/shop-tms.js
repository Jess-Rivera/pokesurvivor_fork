// tools/smokes/lib/shop-tms.js: steps the Main Menu Shop's TMs tab tests share (#149f, #213).
'use strict';
const { openShopTab, SHOP } = require('./shop.js');
const { setTeam } = require('./team-menu.js');
const { waitUntil } = require('./setup.js');

const TMS = Object.freeze({
  team: [1, 4, 7, 25, 133, 39], // a full team of six, of several types (Grass, Fire, Water, Electric, Normal, Fairy)
});

/** Gives the save a full team (also in the Pokebox), then opens the TMs tab with coins to spend. */
async function openTms(page) {
  await setTeam(page, TMS.team);
  await openShopTab(page, 'tms', SHOP.rich);
  await waitUntil(page, () => !!document.querySelector('.shop-tms-box-grid .shop-tms-face-cell'));
}

/** The chosen Pokemon, its TMs by standing, and the cards drawn. */
function readTms(page) {
  return page.evaluate(() => {
    const save = G.DB.save,
      uid = (document.querySelector('.shop-tms-face-cell.is-chosen') || { dataset: {} }).dataset.uid;
    return {
      uid,
      coins: save.coins,
      learned: uid ? G.TMs.learned(save, uid) : [],
      all: G.TMs.list(),
      usable: uid ? G.TMs.list().filter((moveId) => G.TMs.standing(save, uid, moveId) !== 'cannot') : [],
      buyable: uid ? G.TMs.list().filter((moveId) => G.TMs.standing(save, uid, moveId) === 'buy') : [],
      cards: [...document.querySelectorAll('#shop-tms .shop-card')].map((card) => ({
        id: card.dataset.item,
        label: card.querySelector('button').textContent.trim(),
        dimmed: card.classList.contains('is-dimmed'),
      })),
    };
  });
}

/** Chooses the first Pokebox portrait whose copy has a TM left to buy; returns its uid. */
async function chooseBuyer(page) {
  const uid = await page.evaluate(() => {
    const save = G.DB.save,
      cell = [...document.querySelectorAll('.shop-tms-box-grid .shop-tms-face-cell')].find((element) =>
        G.TMs.list().some((moveId) => G.TMs.standing(save, element.dataset.uid, moveId) === 'buy')
      );
    return cell && cell.dataset.uid;
  });
  await page.click('.shop-tms-box-grid .shop-tms-face-cell[data-uid="' + uid + '"]');
  await waitUntil(
    page,
    (chosen) => !!document.querySelector('.shop-tms-face-cell.is-chosen[data-uid="' + chosen + '"]'),
    uid
  );
  return uid;
}

const tmButton = (moveId) => '#shop-tms .shop-card[data-item="' + moveId + '"] button';

module.exports = { TMS, openTms, readTms, chooseBuyer, tmButton };
