// Mutation check for entity model slice 3 (Node only; not a harness, so tools/check.js does not run it).
// Usage from the repo root:  node docs/proposals/player-entity-mutate.js
// Each mutation breaks one file in one deliberate way, writes the copy to a temp folder, and runs player-entity-harness.js against
// it (PE3_PLAYER, PE3_SIMPASS). The harness must fail every time; a miss is a gap.
// #213: the harness's text checks are cut, so the mutants only they caught are gone: the update moving the body itself, gainXp or a
// foes() method on the base, G.Player naming the base, isPlayer no longer set, shakeStep and takeSlotInput reading the keyboard or
// pressing twice, the dropped cycle keys, team.js swap reads, the game.js menu keys, the NEED entry and the status.js isPlayer rule.
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const ENV = {
  'js/entities/player.js': 'PE3_PLAYER',
  'js/entities/player-sim-pass.js': 'PE3_SIMPASS',
};
const P = 'js/entities/player.js',
  SP = 'js/entities/player-sim-pass.js';
const M = [
  // the split leaks
  ['the base reads the keyboard again', P, '    let [ax, ay] = this.controller.axis(); // slice 3', '    let [ax, ay] = G.Input.axis(); // slice 3'], // #43: the Body's acceptHeading
  ['the dodge ignores the controller', P, '    if (this.controller.dodge()) {', "    if (G.Input.action('dodge')) {"], // #43 retarget
  ['the SimPass is skipped', P, '    const speed = S.move(this, heading, dt);', '    const speed = this.spd;'],
  ['HumanPlayer stops extending the base', P, 'G.HumanPlayer = class HumanPlayer extends G.PlayerEntity {', 'G.HumanPlayer = class HumanPlayer extends class { constructor(...a) { return new G.PlayerEntity(...a); } } {'],
  ['the camera kick moves to the base', P, '  onHurtFeel() {}\n', '  onHurtFeel() {\n    G.Camera.kick(0.28);\n  }\n'],
  ['the hurt sound moves to the base', P, '  onHurtFeel() {}\n', "  onHurtFeel() {\n    G.Audio.sfx('hurt');\n  }\n"],
  ['a benched human makes the hurt feel', P, '    if (!this.benched) {\n      // a benched Pokemon taking DoT is silent', '    this.onHurtFeel();\n    if (!this.benched) {\n      // a benched Pokemon taking DoT is silent'],
  ['hurt never calls the hook', P, "this.onHurtFeel(); // the human's", "// the human's"],
  ['the base aims at the enemy list', P, '  aimTargets() {\n    return [];\n  }', '  aimTargets() {\n    return G.EnemyMgr.all();\n  }'],
  ['aiming ignores aimTargets()', SP, '    const all = e.aimTargets();', '    const all = G.EnemyMgr.all();'], // #43: the SimPass's aim
  ['the base falls back to rocks', P, '  aimFallback() {\n    return null;\n  }', '  aimFallback() {\n    return G.World.nearestBreakable(this.x, this.y, 200);\n  }'],
  ['the human has no default keyboard', P, 'G.HumanPlayer.prototype.controller = G.HumanPlayer.KEYBOARD;\n', ''],
  ['the base defaults to the keyboard', P, 'G.PlayerEntity.prototype.controller = G.PlayerEntity.IDLE;', "G.PlayerEntity.prototype.controller = { axis: () => G.Input.axis(), dodge: () => G.Input.action('dodge') };"],
  ['XP is set in the base', P, '    this.level = 1;\n    this.rerolls = 0;', '    this.level = 1;\n    this.xp = 0;\n    this.rerolls = 0;'],
  ['coins are set in the base', P, '    this.regenFlat = perks.regen || 0;\n', '    this.regenFlat = perks.regen || 0;\n    this.coins = 0;\n'],
  ['the human sync drops the XP target', P, '    super.syncLevel(level);\n    this.xpNext = HumanPlayer.xpFor(level);', '    super.syncLevel(level);'],
  ['the human sync skips the base', P, '    super.syncLevel(level);\n', ''],
  ['the human magnet ignores its perk', P, 'this.magnet = 120 * (perks.magnetMul || 1);', 'this.magnet = 120;'],
  // the keyboard controller
  ['cycle previous goes forward', P, "if (G.Input.action('cycle_prev')) out.push(-1);", "if (G.Input.action('cycle_prev')) out.push(1);"],
  ['one attack key per frame only', P, "for (let i = 0; i < 4; i++) if (G.Input.action('attack_' + (i + 1))) out.push(i);", "for (let i = 0; i < 4; i++) if (G.Input.action('attack_' + (i + 1))) return [i];"],
  ['the highest swap key wins', P, "for (let n = 0; n < 6; n++) if (G.Input.action('swap_' + (n + 1))) return n;", "for (let n = 5; n >= 0; n--) if (G.Input.action('swap_' + (n + 1))) return n;"],
  ['swap previous wins over next', P, "swapDir: () => (G.Input.action('swap_next') ? 1 : G.Input.action('swap_prev') ? -1 : 0),", "swapDir: () => (G.Input.action('swap_prev') ? -1 : G.Input.action('swap_next') ? 1 : 0),"],
  ['Shake off reads the dodge key', P, "shake: () => G.Input.action('shake_off'),", "shake: () => G.Input.action('dodge'),"],
];

require('../../tools/mutate-runner.js')({
  label: 'player-entity-mutate',
  root,
  harnesses: ['docs/proposals/player-entity-harness.js'],
  mutants: M.map(([name, file, a, b]) => ({ name, file, edits: [[a, b]], env: { [ENV[file]]: '<out>' } })),
});
