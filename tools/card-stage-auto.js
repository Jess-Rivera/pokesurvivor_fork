// tools/card-stage-auto.js: the choices of the leader and of a simple automatic player for the #263 card stage page,
// and the run of many maps (throwaway, never ships). The rules are in tools/card-stage.js.
// Usage: node tools/card-stage-auto.js [maps] [first seed]     (5000 maps from seed 1)
// Loads in the browser too (globalThis.CardStageAuto; load tools/card-stage.js first).
(function () {
  'use strict';

  const isNode = typeof module !== 'undefined' && !!module.exports;
  const CardStage = isNode ? require('./card-stage.js') : globalThis.CardStage;
  const DEFAULT_MAPS = 5000;
  const TURNS = [0, 1, 2, 3];

  // ---------- scores ----------
  /** What the totals of one room are worth to a side: the sum of the percents, with the sign of that side. */
  function roomScore(rooms, room, side) {
    const totals = CardStage.totalsAt(rooms, room.x, room.y);
    let score = 0;
    for (const stat of Object.keys(totals)) score += totals[stat] * CardStage.STATS[stat].playerWorth;
    return side === 'player' ? score : -score;
  }

  /** The score of the board for a side. A cleared room pays nothing more, so it does not count. */
  function boardScore(rooms, side) {
    let score = 0;
    for (const room of rooms) if (!room.cleared) score += roomScore(rooms, room, side);
    return score;
  }

  /** The option with the best score; a tie goes to the seeded source. */
  function best(options, scoreOf, random) {
    let bestScore = -Infinity;
    let bestOptions = [];
    for (const option of options) {
      const score = scoreOf(option);
      if (score > bestScore) [bestScore, bestOptions] = [score, []];
      if (score === bestScore) bestOptions.push(option);
    }
    return { option: CardStage.pickRandom(bestOptions, random), score: bestScore };
  }

  const turnsOf = (card) => (card.shape ? TURNS.slice(0, CardStage.SHAPES[card.shape].facings) : [0]);

  /** The best { x, y, turn } for a card, with the score of the board that it makes. */
  function bestPlacement(map, side, card, cells) {
    const placements = cells.flatMap((cell) => turnsOf(card).map((turn) => ({ x: cell.x, y: cell.y, turn })));
    const scoreOf = (placement) => boardScore([...map.rooms, { ...placement, card, cleared: false }], side);
    return best(placements, scoreOf, map.random);
  }

  /** The best card of a list, by its best placement. The gym card is the choice only when it is the only card. */
  function bestCard(map, side, cards, cells) {
    const others = cards.filter((card) => card.kind !== 'gym');
    if (others.length === 0) return cards[0];
    return best(others, (card) => bestPlacement(map, side, card, cells).score, map.random).option;
  }

  // ---------- choices ----------
  /** The leader's turn card: the best facing for the last footprint, or null when no turn makes the score better. */
  function chooseTurn(map, card) {
    const target = CardStage.lastFootprint(map);
    const scoreOf = (turn) =>
      boardScore(
        map.rooms.map((room) => (room === target ? { ...room, turn } : room)),
        'leader'
      );
    const { option, score } = best(turnsOf(target.card), scoreOf, map.random);
    return score > scoreOf(target.turn) ? { card, turn: option } : null;
  }

  /** Removes the card that helps the leader the most. An action card has no placement, so a room card goes first. */
  function chooseRemoval(map, cards) {
    const roomCards = cards.filter((card) => card.kind === 'room');
    if (roomCards.length === 0) return cards[0];
    return bestCard(map, 'leader', roomCards, CardStage.placementCells(map));
  }

  /** The answer of a side to one request of the card stage. The automatic player plays each removal card it can. */
  function choose(map, request) {
    switch (request.type) {
      case 'pick':
        return bestCard(map, request.side, request.cards, request.cells);
      case 'place':
        return bestPlacement(map, request.side, request.card, request.cells).option;
      case 'respond':
        return request.side === 'leader' ? chooseTurn(map, request.cards[0]) : { card: request.cards[0] };
      case 'remove':
        return chooseRemoval(map, request.cards);
      default:
        throw new Error('unknown request ' + request.type);
    }
  }

  // ---------- automatic maps ----------
  function runCardStage(map) {
    const stage = CardStage.cardStage(map);
    let step = stage.next();
    while (!step.done) step = stage.next(choose(map, step.value));
  }

  /** The next room of the automatic player: the best new room, and the gym only when no new room is left. */
  function chooseRoom(map) {
    const open = CardStage.openRooms(map);
    const newRooms = open.filter((room) => room.card.kind !== 'gym');
    if (newRooms.length === 0) return open[0];
    return best(newRooms, (room) => roomScore(map.rooms, room, 'player'), map.random).option;
  }

  function playMap(seed) {
    const map = CardStage.createMap(seed);
    while (!map.finished && !CardStage.isStuck(map)) {
      if (!map.position.cleared) CardStage.clearRoom(map);
      if (map.position.stageReady) runCardStage(map);
      else CardStage.enterRoom(map, chooseRoom(map));
    }
    return map;
  }

  const median = (values) => {
    const sorted = values.slice().sort((first, second) => first - second);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  };

  const newResults = () => ({ maps: 0, stagesToEnd: [], emptyStages: [], stagesToGym: [], causes: {}, stuckSeeds: [] });

  /** Plays `count` maps into `results`, one seed after the other. */
  function playInto(results, count, firstSeed) {
    for (let seed = firstSeed; seed < firstSeed + count; seed++) {
      const map = playMap(seed);
      results.maps++;
      if (!map.finished) {
        results.stuckSeeds.push(seed);
        continue;
      }
      const emptyCount = map.stages.filter((stage) => stage.isEmpty).length;
      results.stagesToEnd.push(map.stages.length - emptyCount);
      results.emptyStages.push(emptyCount);
      results.stagesToGym.push(map.gym.stage);
      results.causes[map.gym.cause] = (results.causes[map.gym.cause] || 0) + 1;
    }
  }

  /** "median 5, spread 1: 20, 2: 300": how many maps had each count of card stages. */
  function spreadText(counts) {
    if (counts.length === 0) return 'no maps';
    const mapsByCount = {};
    for (const count of counts) mapsByCount[count] = (mapsByCount[count] || 0) + 1;
    const spread = Object.entries(mapsByCount).map(([count, maps]) => count + ': ' + maps);
    return 'median ' + median(counts) + ' (card stages: maps) ' + spread.join(', ');
  }

  function resultsText(results) {
    const causes = Object.entries(results.causes).map(([cause, maps]) => cause + ' ' + maps);
    return [
      'Automatic run: ' + results.maps + ' maps',
      'Stuck maps: ' + results.stuckSeeds.length,
      ...(results.stuckSeeds.length ? ['Stuck seeds: ' + results.stuckSeeds.join(', ')] : []),
      'Card stages until the gym card is on the board: ' + spreadText(results.stagesToGym),
      'Card stages with a placed card until the player enters the gym: ' + spreadText(results.stagesToEnd),
      'Empty card stages (no room card to place): ' + spreadText(results.emptyStages),
      'What put the gym on the board: ' + causes.join(', '),
    ].join('\n');
  }

  const CardStageAuto = { DEFAULT_MAPS, choose, playMap, median, newResults, playInto, resultsText };
  if (!isNode) {
    globalThis.CardStageAuto = CardStageAuto;
    return;
  }
  module.exports = CardStageAuto;
  if (require.main !== module) return;
  const results = newResults();
  const startedAt = Date.now();
  playInto(results, Number(process.argv[2]) || DEFAULT_MAPS, Number(process.argv[3]) || 1);
  console.log(resultsText(results));
  console.log('Time: ' + ((Date.now() - startedAt) / 1000).toFixed(1) + ' s');
})();
