/* ============ missions.js — daily and weekly mission templates ============
 * Each day 3 dailies appear and each week 2 weeklies (Spain time), with
 * goals and drawn types. They are completed by playing and the prize is claimed in
 * the Missions screen. The logic is in systems/progress.js.
 * Rewards pay coins only: where a mission paid gacha tickets (retired, #133) it pays G.Drops.ticketCoins() on top.
 *
 *   ev      event that advances it (see G.Progress.event)
 *   match   (data, param) -> does this event count?
 *   value   data -> how much it is worth; with mode 'max' it keeps the greater, with
 *           'add' (default) adds up (1 if there is no value)
 *   param   'type': draws a Pokemon type for the mission
 */
G.MissionDefs = (() => {
  // the type's English name from its id ('fire' -> 'Fire')
  const typeName = (type) => type.charAt(0).toUpperCase() + type.slice(1);
  const minutes = (data) => Math.floor(data.time / 60);

  const daily = [
    {
      id: 'kill',
      ev: 'kill',
      goals: [300, 500, 800],
      reward: { coins: 150 + G.Drops.ticketCoins(2) },
      text: (goal) => `Defeat ${goal} Pokémon`,
    },
    {
      id: 'killType',
      ev: 'kill',
      param: 'type',
      goals: [30, 50, 80],
      reward: { coins: 200 + G.Drops.ticketCoins(2) },
      match: (data, type) => data.types.includes(type),
      text: (goal, type) => `Defeat ${goal} ${typeName(type)}-type Pokémon`,
    },
    {
      id: 'survive',
      ev: 'runEnd',
      mode: 'max',
      value: minutes,
      goals: [5, 7, 9],
      reward: { coins: 200 + G.Drops.ticketCoins(3) },
      text: (goal) => `Survive ${goal} minutes in a run`,
    },
    {
      id: 'level',
      ev: 'runEnd',
      mode: 'max',
      value: (data) => data.level,
      goals: [8, 12, 15],
      reward: { coins: 200 + G.Drops.ticketCoins(2) },
      text: (goal) => `Reach level ${goal} in a run`,
    },
    {
      id: 'boss',
      ev: 'kill',
      match: (data) => data.boss,
      goals: [1, 2],
      reward: { coins: 250 + G.Drops.ticketCoins(3) },
      text: (goal) => (goal === 1 ? 'Defeat a boss' : `Defeat ${goal} bosses`),
    },
    {
      id: 'chest',
      ev: 'chest',
      goals: [1, 2],
      reward: { coins: 200 + G.Drops.ticketCoins(2) },
      text: (goal) => (goal === 1 ? 'Open a locked chest' : `Open ${goal} locked chests`),
    },
    {
      id: 'coins',
      ev: 'runEnd',
      value: (data) => data.coins,
      goals: [100, 200, 300],
      reward: { coins: 150 + G.Drops.ticketCoins(2) },
      text: (goal) => `Collect ${goal} coins in your runs`,
    },
    {
      id: 'playType',
      ev: 'runEnd',
      param: 'type',
      mode: 'max',
      value: minutes,
      goals: [3],
      reward: { coins: 200 + G.Drops.ticketCoins(3) },
      match: (data, type) => data.types.includes(type),
      text: (goal, type) => `Survive ${goal} minutes with a ${typeName(type)}-type Pokémon`,
    },
    {
      id: 'item',
      ev: 'item',
      goals: [1],
      reward: { coins: 150 + G.Drops.ticketCoins(2) },
      text: () => 'Find a held item',
    },
  ];

  const weekly = [
    {
      id: 'wkill',
      ev: 'kill',
      goals: [4000, 6000],
      reward: { coins: 800 + G.Drops.ticketCoins(0, 1) },
      text: (goal) => `Defeat ${goal.toLocaleString('en')} Pokémon`,
    },
    {
      id: 'wboss',
      ev: 'kill',
      match: (data) => data.boss,
      goals: [4, 6],
      reward: { coins: 900 + G.Drops.ticketCoins(0, 1) },
      text: (goal) => `Defeat ${goal} bosses`,
    },
    {
      id: 'wsurvive',
      ev: 'runEnd',
      mode: 'max',
      value: minutes,
      goals: [12, 15],
      reward: { coins: 1000 + G.Drops.ticketCoins(0, 1) },
      text: (goal) => `Survive ${goal} minutes in a run`,
    },
    {
      id: 'wdaily',
      ev: 'missionDone',
      match: (data) => data.daily,
      goals: [8, 12],
      reward: { coins: 800 + G.Drops.ticketCoins(0, 1) },
      text: (goal) => `Complete ${goal} daily missions`,
    },
  ];

  const BY = {};
  for (const mission of daily.concat(weekly)) BY[mission.id] = mission;

  return { daily, weekly, BY };
})();
