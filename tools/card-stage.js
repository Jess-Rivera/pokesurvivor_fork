// tools/card-stage.js: the rules of one map of room cards, for the #263 test page (throwaway, never ships).
// Rules: docs/issue-files/issue-130/130-room-cards.md. Cards and numbers are placeholders from
// docs/issue-files/issue-263/263-card-stage-test-page-plan.md. No page code and no choices live here: a card stage is a
// generator that yields one request at a time, and the caller sends back the answer (the page for the player,
// tools/card-stage-auto.js for the leader and for the automatic player).
//   { type: 'pick', side, cards, cells, blind }  -> a card          (put it on the stack, or in the blind pile)
//   { type: 'place', side, card, cells }         -> { x, y, turn }  (turn: 0 to 3 quarter turns, clockwise)
//   { type: 'respond', side, cards }             -> null to pass, or { card, turn } (turn: the 'turnLast' card only)
//   { type: 'remove', side, cards }              -> a card of the leader's hand
// Seeded: one seed always gives the same shuffles. Loads in the browser (globalThis.CardStage) and in Node (require).
(function () {
  'use strict';

  const HAND_SIZE = 3;
  const MAX_PLACEMENTS = 3; // doors one card stage can fill
  const POINTS_PER_LEVEL = 100; // Spawn Level points for +1 monster level
  const SIDES = Object.freeze(['player', 'leader']);
  // Each step to a neighbor; y grows up, as on the grid of the doc
  const SIDE_STEPS = Object.freeze([
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]);

  // The adjacency cells of each footprint before a turn, and how many facings differ
  const SHAPES = Object.freeze({
    plus: { label: 'Plus', facings: 1, cells: SIDE_STEPS },
    corner: {
      label: 'Corner',
      facings: 4,
      cells: [
        [-1, 1],
        [0, 1],
        [-1, 0],
      ],
    },
    c: {
      label: 'C',
      facings: 4,
      cells: [
        [0, 1],
        [1, 1],
        [1, 0],
        [1, -1],
        [0, -1],
      ],
    },
    x: {
      label: 'X',
      facings: 1,
      cells: [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ],
    },
  });

  // playerWorth: the score points of +1% for the player (0.5% HP loss each second counts as 10 points)
  const STATS = Object.freeze({
    xp: { label: 'XP', playerWorth: 1 },
    silver: { label: 'Silver', playerWorth: 1 },
    pokecoin: { label: 'PokeCoin', playerWorth: 1 },
    moveSpeed: { label: 'move speed', playerWorth: 1 },
    dodge: { label: 'dodge distance', playerWorth: 1 },
    attack: { label: 'Attack', playerWorth: 1 },
    speed: { label: 'Speed', playerWorth: 1 },
    spawns: { label: 'spawns', playerWorth: -1 },
    hpPerSecond: { label: 'HP/sec', playerWorth: 20 },
  });

  // ---------- the placeholder decks ----------
  const percent = (stat, value) => ({ stat, value });
  const building = (name) => ({ building: name });
  const relief = (points) => ({ relief: points }); // takes points off the worst negative total of a room
  const roomCard = (main, adjacency, shape, points) => ({ kind: 'room', main, adjacency, shape, points });
  const actionCard = (action) => ({ kind: 'action', action, points: 0 });
  const twice = (card) => [card, card];

  const DECKS = Object.freeze({
    player: [
      roomCard(percent('xp', 5), percent('silver', 5), 'plus', 5),
      roomCard(percent('silver', 5), percent('xp', 5), 'corner', 5),
      roomCard(percent('pokecoin', 5), percent('pokecoin', 5), 'x', 5),
      roomCard(percent('moveSpeed', 5), percent('dodge', 5), 'c', 5),
      roomCard(percent('attack', 10), percent('xp', 5), 'corner', 20),
      roomCard(percent('speed', 10), relief(10), 'plus', 20),
      roomCard(building('PokeCenter'), percent('moveSpeed', 5), 'plus', 60),
      roomCard(building('Move Trainer'), percent('dodge', 5), 'x', 60),
      actionCard('handRemoval'),
      ...twice(actionCard('topRemoval')),
    ],
    leader: [
      ...twice(roomCard(percent('spawns', 10), percent('xp', -15), 'plus', 5)),
      ...twice(roomCard(percent('spawns', 10), percent('silver', -10), 'corner', 5)),
      ...twice(roomCard(percent('xp', -15), percent('spawns', 10), 'c', 5)),
      ...twice(roomCard(percent('hpPerSecond', -0.5), percent('hpPerSecond', -0.5), 'x', 20)),
      { kind: 'gym', points: 0 },
      ...Array(3).fill(actionCard('turnLast')),
    ],
  });

  // ---------- small helpers ----------
  /** A seeded 0 to 1 source (mulberry32, as in tools/map-graph.js). */
  function seededSource(seed) {
    let state = seed >>> 0;
    return () => {
      let mixed = (state = (state + 0x6d2b79f5) >>> 0);
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }

  const pickRandom = (list, random) => list[Math.floor(random() * list.length)];

  function shuffled(list, random) {
    const result = list.slice();
    for (let last = result.length - 1; last > 0; last--) {
      const other = Math.floor(random() * (last + 1));
      [result[last], result[other]] = [result[other], result[last]];
    }
    return result;
  }

  const otherSide = (side) => (side === 'player' ? 'leader' : 'player');
  const cellKey = (x, y) => x + ',' + y;
  const goesOnDoor = (card) => card.kind !== 'action';
  const isSafe = (room) => !!(room.card && room.card.main && room.card.main.building);

  // ---------- the grid ----------
  const roomAt = (map, x, y) => map.roomByCell.get(cellKey(x, y));

  const cellsBeside = (cell) => SIDE_STEPS.map(([stepX, stepY]) => ({ x: cell.x + stepX, y: cell.y + stepY }));

  /** The empty cells beside a room: its open doors. */
  const openDoors = (map, room) => cellsBeside(room).filter((cell) => !roomAt(map, cell.x, cell.y));

  /** Every empty cell beside any room (the pocket reach). */
  function pocketReach(map) {
    const cells = new Map();
    for (const room of map.rooms) for (const cell of openDoors(map, room)) cells.set(cellKey(cell.x, cell.y), cell);
    return [...cells.values()];
  }

  /** Where a card can go now: an open door of the current room, or the pocket reach when it has none. */
  function placementCells(map) {
    const doors = openDoors(map, map.position);
    return doors.length > 0 ? doors : pocketReach(map);
  }

  /** The adjacency cells of a card on (x, y) after `turn` quarter turns clockwise. The gym card has none. */
  function footprintCells(card, x, y, turn) {
    if (!card.shape) return [];
    return SHAPES[card.shape].cells.map(([offsetX, offsetY]) => {
      let [turnedX, turnedY] = [offsetX, offsetY];
      for (let quarter = 0; quarter < turn; quarter++) [turnedX, turnedY] = [turnedY, -turnedX];
      return { x: x + turnedX, y: y + turnedY };
    });
  }

  /** The effects that the placed cards put on one cell. */
  function effectsOn(rooms, x, y) {
    const effects = [];
    for (const room of rooms) {
      if (!room.card || !room.card.shape) continue;
      if (room.x === x && room.y === y) effects.push(room.card.main);
      else if (footprintCells(room.card, room.x, room.y, room.turn).some((cell) => cell.x === x && cell.y === y))
        effects.push(room.card.adjacency);
    }
    return effects;
  }

  /** Relief takes points off the negative total that costs the player the most. It never lifts a total above 0. */
  function applyRelief(totals, points) {
    const worth = (stat) => totals[stat] * STATS[stat].playerWorth;
    const negatives = Object.keys(totals).filter((stat) => totals[stat] < 0);
    if (negatives.length === 0) return;
    const worst = negatives.reduce((lowest, stat) => (worth(stat) < worth(lowest) ? stat : lowest));
    totals[worst] = Math.min(0, totals[worst] + points / STATS[worst].playerWorth);
  }

  /** The modifier totals of one cell, { stat: percent }, zeros left out. `rooms` can hold a card that is only tried. */
  function totalsAt(rooms, x, y) {
    const effects = effectsOn(rooms, x, y);
    const totals = {};
    for (const effect of effects) if (effect.stat) totals[effect.stat] = (totals[effect.stat] || 0) + effect.value;
    for (const effect of effects) if (effect.relief) applyRelief(totals, effect.relief);
    for (const stat of Object.keys(totals)) if (totals[stat] === 0) delete totals[stat];
    return totals;
  }

  // ---------- the map ----------
  /** Moves a gym card in the first hand to a random place in the rest of the draw pile (Jess 2026-12-27). */
  function keepGymOutOfFirstHand(draw, random) {
    const gymIndex = draw.findIndex((card) => card.kind === 'gym');
    if (gymIndex < 0 || gymIndex >= HAND_SIZE) return;
    const [gymCard] = draw.splice(gymIndex, 1);
    const placesAfterHand = draw.length - HAND_SIZE + 1;
    draw.splice(HAND_SIZE + Math.floor(random() * placesAfterHand), 0, gymCard);
  }

  function newSide(side, random) {
    const cards = DECKS[side].map((card, index) => ({ ...card, id: side + '-' + index, owner: side }));
    const draw = shuffled(cards, random);
    keepGymOutOfFirstHand(draw, random);
    return { draw, hand: [], discard: [], buried: [] };
  }

  /** A new map: the player stands in Start, and Start is not cleared. */
  function createMap(seed) {
    const random = seededSource(seed);
    const start = { x: 0, y: 0, card: null, turn: 0, cleared: false, stageReady: false };
    const map = {
      seed,
      random,
      rooms: [start], // in the order of placement
      roomByCell: new Map([[cellKey(0, 0), start]]),
      position: start,
      player: newSide('player', random),
      leader: newSide('leader', random),
      stack: null, // the picked card that is not on a door yet
      slotsLeft: 0, // doors that the current card stage can still fill
      spawnPoints: 0,
      escalation: 0,
      gym: null, // { room, cause, stage } after the gym card is on the board
      stages: [], // { number, openDoors, isEmpty } of each card stage (isEmpty: no card went on a door)
      finished: false,
      log: [],
    };
    for (const side of SIDES) drawHand(map, side);
    return map;
  }

  function shuffleDiscardIn(map, side) {
    const piles = map[side];
    piles.draw = shuffled(piles.discard, map.random);
    piles.discard = [];
  }

  /** Draws up to 3 cards. An empty draw pile takes the discard pile first (the doc's rule for top removal). After a
   *  short draw, the discard pile becomes the next draw pile. */
  function drawHand(map, side) {
    const piles = map[side];
    if (piles.draw.length === 0) shuffleDiscardIn(map, side);
    const isShort = piles.draw.length < HAND_SIZE;
    piles.hand = piles.draw.splice(0, HAND_SIZE);
    if (isShort) shuffleDiscardIn(map, side);
  }

  function takeFromHand(map, side, card) {
    const index = map[side].hand.indexOf(card);
    if (index < 0) throw new Error('card ' + (card && card.id) + ' is not in the hand of the ' + side);
    map[side].hand.splice(index, 1);
  }

  const cardsLeft = (map, side) => map[side].draw.length + map[side].hand.length + map[side].discard.length;

  /** The rooms the player can go into for the first time. A room that is not cleared keeps its doors locked. When the
   *  two sides have no cards, only the gym is left. */
  function openRooms(map) {
    if (map.finished || !map.position.cleared) return [];
    const reachable = map.rooms.filter(
      (room) =>
        !room.cleared && cellsBeside(room).some((cell) => (roomAt(map, cell.x, cell.y) || { cleared: false }).cleared)
    );
    const noCards = SIDES.every((side) => cardsLeft(map, side) === 0);
    if (noCards && map.gym && reachable.includes(map.gym.room)) return [map.gym.room];
    return reachable;
  }

  /** Moves the player: a cleared room is a free walk, an open room is a first visit, and the gym ends the map. */
  function enterRoom(map, room) {
    if (!room.cleared && !openRooms(map).includes(room)) throw new Error('the room is not open');
    map.position = room;
    if (room.cleared) return;
    if (map.gym && room === map.gym.room) map.finished = true;
    else if (isSafe(room)) clearRoom(map); // no fight and no locked doors; the card stage waits for the prompt
  }

  function clearRoom(map) {
    map.position.cleared = true;
    map.position.stageReady = true;
  }

  /** True when the gym is not on the board and the player has no room to enter and no card stage to start. */
  const isStuck = (map) =>
    !map.gym && map.position.cleared && openRooms(map).length === 0 && !map.rooms.some((room) => room.stageReady);

  const monsterLevels = (map) => Math.floor(map.spawnPoints / POINTS_PER_LEVEL);

  // ---------- the card stage ----------
  /** The placed footprint that a turn card acts on: the last one on the board. */
  const lastFootprint = (map) => map.rooms.filter((room) => room.card && room.card.shape).pop();

  function* placeCard(map, side, card, cells, cause) {
    const answer = yield { type: 'place', side, card, cells };
    if (!cells.some((cell) => cell.x === answer.x && cell.y === answer.y)) throw new Error('the cell is not open');
    const room = { x: answer.x, y: answer.y, card, turn: answer.turn, cleared: false, stageReady: false };
    map.rooms.push(room);
    map.roomByCell.set(cellKey(room.x, room.y), room);
    map.spawnPoints += card.points;
    map.slotsLeft--;
    if (card.kind === 'gym') map.gym = { room, cause, stage: map.stages.length };
    map.log.push(sideName(side) + ' put ' + cardName(card) + ' on (' + room.x + ', ' + room.y + ')');
  }

  /** A removed card is out of play for the map. A removed gym card plays at once, and the player places it. */
  function* removeLeaderCard(map, card, cause) {
    if (card.kind === 'gym') {
      map.log.push('The removal shows the gym card. It plays at once.');
      yield* placeCard(map, 'player', card, placementCells(map), cause);
      return;
    }
    map.leader.buried.push(card);
    map.log.push('Removed from the leader: ' + cardName(card));
  }

  const ACTIONS = Object.freeze({
    handRemoval: {
      label: 'Hand removal',
      text: 'See the leader hand and remove 1 card.',
      canPlay: (map) => map.leader.hand.length > 0,
      *play(map) {
        const hand = map.leader.hand;
        const card = yield { type: 'remove', side: 'player', cards: hand.slice() };
        takeFromHand(map, 'leader', card);
        yield* removeLeaderCard(map, card, 'hand removal');
      },
    },
    topRemoval: {
      label: 'Top removal',
      text: 'Remove the top card of the leader draw pile.',
      canPlay: (map) => map.leader.draw.length + map.leader.discard.length > 0,
      *play(map) {
        if (map.leader.draw.length === 0) shuffleDiscardIn(map, 'leader');
        yield* removeLeaderCard(map, map.leader.draw.shift(), 'top removal');
      },
    },
    turnLast: {
      label: 'Turn',
      text: 'Turn the last placed footprint.',
      canPlay(map) {
        const room = lastFootprint(map);
        return !!room && SHAPES[room.card.shape].facings > 1;
      },
      // eslint-disable-next-line require-yield -- each action is a generator, and this one asks nothing more
      *play(map, answer) {
        lastFootprint(map).turn = answer.turn;
      },
    },
  });

  /** One response at most, and a response gets no response. A side with nothing to play gets no request. */
  function* responseWindow(map, side) {
    const cards = map[side].hand.filter((card) => card.kind === 'action' && ACTIONS[card.action].canPlay(map));
    if (cards.length === 0) return;
    const answer = yield { type: 'respond', side, cards };
    if (!answer) return;
    takeFromHand(map, side, answer.card);
    map.spawnPoints += answer.card.points;
    map.log.push(sideName(side) + ' played ' + cardName(answer.card));
    yield* ACTIONS[answer.card.action].play(map, answer);
    map[side].buried.push(answer.card);
  }

  /** Asks a side for a room card and takes it from the hand. Null when the hand has none. */
  function* pickRoomCard(map, side, blind) {
    const cards = map[side].hand.filter(goesOnDoor);
    if (cards.length === 0) return null;
    const card = yield { type: 'pick', side, cards, cells: placementCells(map), blind };
    takeFromHand(map, side, card);
    return card;
  }

  /** Steps 2 and 3: pick, response, place, response. With no room card, the door stays closed. */
  function* sideTurn(map, side) {
    const card = yield* pickRoomCard(map, side, false);
    if (!card) {
      map.slotsLeft--;
      map.log.push(sideName(side) + ' has no room card. The door stays closed.');
      return;
    }
    map.stack = { side, card };
    yield* responseWindow(map, otherSide(side));
    yield* placeCard(map, side, card, placementCells(map), 'the only room card in the leader hand');
    map.stack = null;
    yield* responseWindow(map, otherSide(side));
  }

  /** Step 4: each side picks a card, and a shuffle selects the one that goes on the door. No response windows. */
  function* blindDraw(map, isPocket) {
    const picks = [];
    for (const side of SIDES) {
      const card = yield* pickRoomCard(map, side, true);
      if (card) picks.push({ side, card });
    }
    if (picks.length === 0) return;
    const winner = pickRandom(picks, map.random);
    for (const { side, card } of picks) if (card !== winner.card) map[side].discard.push(card);
    if (picks.length > 1) map.log.push('The blind draw selects ' + cardName(winner.card));
    map.stack = winner;
    const cells = placementCells(map);
    yield* placeCard(map, winner.side, winner.card, isPocket ? [pickRandom(cells, map.random)] : cells, 'blind draw');
    map.stack = null;
  }

  /** The card stage of the current room, as a generator of requests (see the top of the file). */
  function* cardStage(map) {
    const doorCount = openDoors(map, map.position).length;
    const isPocket = doorCount === 0;
    map.position.stageReady = false;
    if (map.gym) map.escalation++;
    map.slotsLeft = isPocket ? MAX_PLACEMENTS : Math.min(MAX_PLACEMENTS, doorCount);
    const stage = { number: map.stages.length + 1, openDoors: doorCount, isEmpty: false };
    const roomsBefore = map.rooms.length;
    map.stages.push(stage);

    if (doorCount === 1) {
      const side = pickRandom(SIDES, map.random);
      map.log.push('One open door. The coin flip selects the ' + side + '.');
      yield* sideTurn(map, side);
    } else {
      yield* sideTurn(map, 'player');
      if (map.slotsLeft > 0) yield* sideTurn(map, 'leader');
      if (map.slotsLeft > 0) yield* blindDraw(map, isPocket);
    }
    stage.isEmpty = map.rooms.length === roomsBefore;
    for (const side of SIDES) {
      map[side].discard.push(...map[side].hand);
      drawHand(map, side);
    }
  }

  // ---------- the words for the page, the log and the report ----------
  const sideName = (side) => (side === 'player' ? 'Player' : 'Leader');
  const percentText = (stat, value) => (value > 0 ? '+' : '') + value + '% ' + STATS[stat].label;

  function effectText(effect) {
    if (effect.building) return effect.building;
    if (effect.relief) return 'Worst negative total: ' + effect.relief + ' points smaller';
    return percentText(effect.stat, effect.value);
  }

  /** A room card has the name of its main effect. */
  function cardName(card) {
    if (card.kind === 'gym') return 'Gym';
    return card.kind === 'action' ? ACTIONS[card.action].label : effectText(card.main);
  }

  const totalsText = (totals) => Object.keys(totals).map((stat) => percentText(stat, totals[stat]));

  const CardStage = {
    SHAPES,
    STATS,
    ACTIONS,
    createMap,
    roomAt,
    openDoors,
    placementCells,
    footprintCells,
    totalsAt,
    lastFootprint,
    openRooms,
    enterRoom,
    clearRoom,
    isSafe,
    isStuck,
    monsterLevels,
    cardStage,
    pickRandom,
    effectText,
    cardName,
    totalsText,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = CardStage;
  else globalThis.CardStage = CardStage;
})();
