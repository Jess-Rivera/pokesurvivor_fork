// tools/map-graph.js: the room graph generator of the #130 map lab, v1 (never ships).
// A map is a graph of rooms joined by links; a room has no location (docs/AI Outputs/Issue-130/130 - Game Direction and
// Maps.md, talk 2). v1 lays the optimal path as a chain of optimalPathLength nodes, Start and Gym included, so Start
// and Gym have one link each (G1, G2). Then it grows branches: each one leaves a room, adds rooms one at a time, and at
// each step mostly rejoins the graph (a loop) or else grows, until the length cap ends it as a dead end. A branch can
// leave or rejoin any room but Start and Gym, so loops grow on loops. Locks, keys and the other G rules come later.
// Seeded (mulberry32): one seed always rebuilds the same map. Loads in the browser (tools/map-graph.html reads it as
// globalThis.MapGraph) and in Node (require).
(function () {
  'use strict';

  // The page's starting values; the page can change each one.
  const TUNE = Object.freeze({
    optimalPathLength: 8, // nodes on the optimal path, Start and Gym included
    branchCount: 6, // branches grown off the graph
    rejoinChance: 0.6, // the chance at each branch step to link back into the graph and stop (a loop)
    branchLengthCap: 4, // rooms one branch can add before it stops as a dead end
  });
  const MIN_PATH_LENGTH = 2; // Start and Gym

  /** A seeded 0 to 1 source (mulberry32). */
  function seededSource(seed) {
    let state = seed >>> 0;
    return () => {
      let mixed = (state = (state + 0x6d2b79f5) >>> 0);
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }

  const pick = (list, random) => list[Math.floor(random() * list.length)];

  /** Adds a room and returns its id. kind: 'start', 'gym' or 'room'. */
  function addRoom(graph, kind, optimal) {
    const id = graph.rooms.length;
    graph.rooms.push({ id, kind, optimal });
    graph.neighbours.push(new Set());
    return id;
  }

  function addLink(graph, from, to, optimal) {
    graph.links.push({ from, to, optimal });
    graph.neighbours[from].add(to);
    graph.neighbours[to].add(from);
  }

  /** The optimal path: Start (id 0), the rooms between, then Gym (id optimalPathLength - 1). */
  function layChain(graph, optimalPathLength) {
    let previous = addRoom(graph, 'start', true);
    for (let step = 1; step < optimalPathLength; step++) {
      const room = addRoom(graph, step === optimalPathLength - 1 ? 'gym' : 'room', true);
      addLink(graph, previous, room, true);
      previous = room;
    }
  }

  /** The ids of every room but Start and Gym (G2: those two keep one link each). */
  const openRooms = (graph) => graph.rooms.filter((room) => room.kind === 'room').map((room) => room.id);

  /** The open rooms that `roomId` can rejoin: not itself and not one it already links to. */
  const rejoinTargets = (graph, roomId) =>
    openRooms(graph).filter((id) => id !== roomId && !graph.neighbours[roomId].has(id));

  /** One branch off `origin`. It adds a room, then at each step rejoins the graph (a loop) or adds one more room,
   *  until the length cap stops it. Returns { origin, rooms, target }: target is the rejoined room, or null for a
   *  dead end. */
  function growBranch(graph, origin, settings, random) {
    const rooms = [addRoom(graph, 'room', false)];
    addLink(graph, origin, rooms[0], false);
    for (;;) {
      const current = rooms[rooms.length - 1];
      const targets = rejoinTargets(graph, current);
      if (targets.length > 0 && random() < settings.rejoinChance) {
        const target = pick(targets, random);
        addLink(graph, current, target, false);
        return { origin, rooms, target };
      }
      if (rooms.length >= settings.branchLengthCap) return { origin, rooms, target: null };
      const next = addRoom(graph, 'room', false);
      addLink(graph, current, next, false);
      rooms.push(next);
    }
  }

  /** The map for `seed`; a setting left out takes its TUNE value.
   *  Returns { rooms, links, neighbours, branches, startId, gymId, optimalPathLength }; branches in the order
   *  they grew (the page draws them in that order). */
  function generate(seed, options = {}) {
    const settings = { ...TUNE, ...options };
    const optimalPathLength = Math.max(MIN_PATH_LENGTH, Math.floor(settings.optimalPathLength));
    const random = seededSource(seed);
    const graph = { rooms: [], links: [], neighbours: [], branches: [] };
    layChain(graph, optimalPathLength);
    for (let branch = 0; branch < settings.branchCount; branch++) {
      const origins = openRooms(graph);
      if (origins.length === 0) break; // N = 2: Start and Gym only
      graph.branches.push(growBranch(graph, pick(origins, random), settings, random));
    }
    return { ...graph, startId: 0, gymId: optimalPathLength - 1, optimalPathLength };
  }

  /** Links from `fromId` to every room (breadth-first). */
  function distancesFrom(graph, fromId) {
    const distance = graph.rooms.map(() => Infinity);
    distance[fromId] = 0;
    const queue = [fromId];
    for (let head = 0; head < queue.length; head++) {
      const room = queue[head];
      for (const next of graph.neighbours[room]) {
        if (distance[next] !== Infinity) continue;
        distance[next] = distance[room] + 1;
        queue.push(next);
      }
    }
    return distance;
  }

  /** The page's stats line. linksPerRoom is the average links at a room (2 x links / rooms), the G13 measure.
   *  shortcutLinks counts the branch links that a Start to Gym route shorter than the optimal path can use. */
  function stats(graph) {
    const fromStart = distancesFrom(graph, graph.startId);
    const fromGym = distancesFrom(graph, graph.gymId);
    const optimalLinks = graph.optimalPathLength - 1;
    const shortestVia = (link) =>
      Math.min(fromStart[link.from] + 1 + fromGym[link.to], fromStart[link.to] + 1 + fromGym[link.from]);
    return {
      rooms: graph.rooms.length,
      links: graph.links.length,
      loops: graph.links.length - graph.rooms.length + 1, // the graph is connected
      linksPerRoom: (2 * graph.links.length) / graph.rooms.length,
      shortestRouteNodes: fromStart[graph.gymId] + 1,
      shortcutLinks: graph.links.filter((link) => !link.optimal && shortestVia(link) < optimalLinks).length,
      branches: graph.branches.length,
      rejoins: graph.branches.filter((branch) => branch.target !== null).length,
      deadEnds: graph.branches.filter((branch) => branch.target === null).length,
    };
  }

  const MapGraph = { TUNE, generate, stats };
  if (typeof module !== 'undefined' && module.exports) module.exports = MapGraph;
  else globalThis.MapGraph = MapGraph;
})();
