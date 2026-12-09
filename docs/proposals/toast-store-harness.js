// #209 toasts, the store (G.Lib.ToastStore): offline tests (Node only, no Preact, a fake clock).
// Usage from the repo root:  node docs/proposals/toast-store-harness.js .
// Under test: js/ui/lib/behavior/toast-store.js. Plan: docs/AI Outputs/Issue-209/209 - Toasts Build Plan.md, Part A.
// Rulings: 2026-12-03-209-toasts-replicate-base-ui, 2026-12-04-209-no-swipe-pause-holds-toasts,
// 2026-12-04-209-anchored-refusals-keep-caller-time. One small named test per rule (decision
// 2026-12-01-213-smoke-tests-four-rules). Relations only (decision 2026-12-02-213-the-retune-test): every time and the
// limit are read from the store's own RULES; the one hard number is a made-up caller time that matches neither default.
// The mutation runner (toast-store-mutate.js) points TS_STORE at altered copies; every mutation must make this fail.
const fs = require('fs'),
  vm = require('vm');
const root = process.argv[2] || '.';
const storePath = process.env.TS_STORE || root + '/js/ui/lib/behavior/toast-store.js';
global.window = global;
global.G = { Lib: {} };
try {
  vm.runInThisContext(fs.readFileSync(storePath, 'utf8'), { filename: 'toast-store.js' });
} catch (error) {
  console.log('FAIL load toast-store.js: ' + error.message);
  process.exit(1);
}
const Store = G.Lib.ToastStore;
if (!Store || !Store.RULES || typeof Store.createToastStore !== 'function') {
  console.log('FAIL G.Lib.ToastStore has no RULES or createToastStore');
  process.exit(1);
}
const RULES = Store.RULES;
const CALLER_MS = 777; // a made-up caller time, neither default

// ---------- helpers ----------
/** A clock the test moves by hand: timers fire in time order as advance() passes them. */
function fakeClock() {
  let time = 0,
    nextHandle = 1;
  const timers = new Map();
  const nextDue = (end) => {
    let due = null;
    for (const [handle, timer] of timers) {
      if (timer.at <= end && (!due || timer.at < due.at)) due = { handle, ...timer };
    }
    return due;
  };
  return {
    now: () => time,
    setTimeout: (run, ms) => {
      timers.set(nextHandle, { at: time + ms, run });
      return nextHandle++;
    },
    clearTimeout: (handle) => timers.delete(handle),
    advance(ms) {
      const end = time + ms;
      for (let due = nextDue(end); due; due = nextDue(end)) {
        timers.delete(due.handle);
        time = due.at;
        due.run();
      }
      time = end;
    },
  };
}
/** A store on a fresh fake clock, counting its change callbacks. */
function freshStore() {
  const clock = fakeClock(),
    counter = { changes: 0 };
  const store = Store.createToastStore(clock, () => counter.changes++);
  return { clock, store, counter };
}
const isOpen = (store, id) => store.toasts().some((toast) => toast.id === id && !toast.ending);
const toastOf = (store, id) => store.toasts().find((toast) => toast.id === id && !toast.ending);
/** Adds count stacked toasts, oldest first, and returns their ids. */
const addStacked = (store, count) =>
  Array.from({ length: count }, (unused, index) => store.add({ id: 'stacked' + index, text: 'stacked ' + index }));
const addRefusal = (store, options = {}) =>
  store.add({ id: 'refusal', text: 'Unable to Afford', anchored: true, anchorPresent: true, ...options });
/** True when the toast is still open 1 ms before ms from now, and closed at it. */
function closesAfter(clock, store, id, ms) {
  clock.advance(ms - 1);
  const openJustBefore = isOpen(store, id);
  clock.advance(1);
  return openJustBefore && !isOpen(store, id);
}
const expect = (passed, message) => {
  if (!passed) throw new Error(message);
};

// ---------- the stack's limit (Base UI's applyLimited) ----------
function pastTheLimitEveryToastIsKept() {
  const { store } = freshStore();
  addStacked(store, RULES.limit + 1);
  expect(store.toasts().length === RULES.limit + 1, 'kept: ' + store.toasts().length);
}
function theNewestComesFirst() {
  const { store } = freshStore();
  const ids = addStacked(store, 2);
  expect(store.toasts()[0].id === ids[1], 'first: ' + store.toasts()[0].id);
}
function onePastTheLimitMarksOnlyTheOldest() {
  const { store } = freshStore();
  const ids = addStacked(store, RULES.limit + 1);
  const limited = store.toasts().filter((toast) => toast.limited);
  expect(limited.length === 1 && limited[0].id === ids[0], 'limited: ' + limited.map((toast) => toast.id));
}
function aClosingToastLetsTheLimitedOneBack() {
  const { store } = freshStore();
  const ids = addStacked(store, RULES.limit + 1);
  store.close(ids[ids.length - 1]);
  expect(!toastOf(store, ids[0]).limited, 'the oldest is still limited');
}
function anchoredToastsAreOutsideTheLimit() {
  const { store } = freshStore();
  addStacked(store, RULES.limit);
  addRefusal(store);
  expect(store.toasts().every((toast) => !toast.limited), 'a toast is limited');
}

// ---------- the same id again (Base UI's upsert) ----------
function theSameIdUpdatesOneToast() {
  const { store } = freshStore();
  store.add({ id: 'again', text: 'first' });
  store.add({ id: 'again', text: 'second' });
  const again = store.toasts().filter((toast) => toast.id === 'again');
  expect(again.length === 1 && again[0].text === 'second', 'toasts with the id: ' + again.length);
}
function anUpdateKeepsItsPlace() {
  const { store } = freshStore();
  store.add({ id: 'again', text: 'first' });
  store.add({ id: 'later', text: 'later' });
  store.add({ id: 'again', text: 'second' });
  expect(store.toasts()[0].id === 'later', 'first: ' + store.toasts()[0].id);
}
function anUpdateRestartsTheTimer() {
  const { store, clock } = freshStore();
  store.add({ id: 'again', text: 'first' });
  clock.advance(RULES.stackedMs / 2);
  store.add({ id: 'again', text: 'second' });
  expect(closesAfter(clock, store, 'again', RULES.stackedMs), 'not a full time after the update');
}

// ---------- the times ----------
function aStackedToastGetsTheStackedTime() {
  const { store, clock } = freshStore();
  store.add({ id: 'news', text: 'news' });
  expect(closesAfter(clock, store, 'news', RULES.stackedMs), 'not at the stacked time');
}
function anAnchoredToastGetsTheAnchoredTime() {
  const { store, clock } = freshStore();
  addRefusal(store);
  expect(closesAfter(clock, store, 'refusal', RULES.anchoredMs), 'not at the anchored time');
}
function aCallersTimeWinsOnAStackedToast() {
  const { store, clock } = freshStore();
  store.add({ id: 'news', text: 'news', timeout: CALLER_MS });
  expect(closesAfter(clock, store, 'news', CALLER_MS), "not at the caller's time");
}
function aCallersTimeWinsOnAnAnchoredToast() {
  const { store, clock } = freshStore();
  addRefusal(store, { timeout: CALLER_MS });
  expect(closesAfter(clock, store, 'refusal', CALLER_MS), "not at the caller's time");
}
function aZeroTimeStaysUntilClosed() {
  const { store, clock } = freshStore();
  store.add({ id: 'stays', text: 'stays', timeout: 0 });
  clock.advance(RULES.stackedMs * 10);
  expect(isOpen(store, 'stays'), 'it closed on its own');
}

// ---------- the stack's pause (hover, focus, a background window) ----------
function theStacksPauseKeepsTheTimeLeft() {
  const { store, clock } = freshStore();
  store.add({ id: 'news', text: 'news' });
  const before = RULES.stackedMs / 4;
  clock.advance(before);
  store.pauseStack(true);
  clock.advance(RULES.stackedMs * 3);
  store.pauseStack(false);
  expect(closesAfter(clock, store, 'news', RULES.stackedMs - before), 'not at the time left');
}
function theStacksPauseDoesNotHoldAnAnchoredToast() {
  const { store, clock } = freshStore();
  addRefusal(store);
  store.pauseStack(true);
  clock.advance(RULES.anchoredMs);
  expect(!isOpen(store, 'refusal'), 'the refusal was held');
}

// ---------- the run's hold (pause menu, level-up draft, choice screens) ----------
function theHoldKeepsTheTimeLeft() {
  const { store, clock } = freshStore();
  store.add({ id: 'held', text: 'held' });
  const before = RULES.stackedMs / 4;
  clock.advance(before);
  store.holdRun(true);
  clock.advance(RULES.stackedMs * 3);
  store.holdRun(false);
  expect(closesAfter(clock, store, 'held', RULES.stackedMs - before), 'not at the time left');
}
function aToastRaisedDuringTheHoldRuns() {
  const { store, clock } = freshStore();
  store.holdRun(true);
  store.add({ id: 'during', text: 'raised while stopped' });
  expect(closesAfter(clock, store, 'during', RULES.stackedMs), 'it was held');
}
function releasingTheHoldLeavesAHoverPause() {
  const { store, clock } = freshStore();
  store.add({ id: 'both', text: 'hovered and held' });
  store.pauseStack(true);
  store.holdRun(true);
  store.holdRun(false);
  clock.advance(RULES.stackedMs * 3);
  expect(isOpen(store, 'both'), 'releasing the hold resumed it');
}
function leavingAHoverLeavesTheHold() {
  const { store, clock } = freshStore();
  store.add({ id: 'both', text: 'held and hovered' });
  store.holdRun(true);
  store.pauseStack(true);
  store.pauseStack(false);
  clock.advance(RULES.stackedMs * 3);
  expect(isOpen(store, 'both'), 'leaving the hover resumed it');
}

// ---------- limited toasts and gone anchors ----------
function aLimitedToastsTimerRunsOn() {
  const { store, clock } = freshStore();
  const oldest = addStacked(store, RULES.limit + 1)[0];
  const startedLimited = toastOf(store, oldest).limited;
  clock.advance(RULES.stackedMs);
  expect(startedLimited && !isOpen(store, oldest), 'limited first: ' + startedLimited);
}
function aGoneAnchorSendsTheRefusalToTheStack() {
  const { store } = freshStore();
  addRefusal(store, { anchorPresent: false });
  addStacked(store, RULES.limit);
  const refusal = toastOf(store, 'refusal');
  expect(!refusal.anchored && refusal.limited, 'anchored ' + refusal.anchored + ', limited ' + refusal.limited);
}
function aGoneAnchorKeepsTheAnchoredTime() {
  const { store, clock } = freshStore();
  addRefusal(store, { anchorPresent: false });
  expect(closesAfter(clock, store, 'refusal', RULES.anchoredMs), 'not at the anchored time');
}

// ---------- add, close, remove ----------
function addWithNoIdGivesEachToastItsOwn() {
  const { store } = freshStore();
  const first = store.add({ text: 'no id' }),
    second = store.add({ text: 'no id' });
  expect(typeof first === 'string' && first !== second, 'ids: ' + first + ', ' + second);
}
function closeMarksItEnding() {
  const { store } = freshStore();
  store.add({ id: 'news', text: 'news' });
  store.close('news');
  const closed = store.toasts().find((toast) => toast.id === 'news');
  expect(closed && closed.ending, 'not kept as ending');
}
function removeDropsOnlyTheEndingToast() {
  const { store } = freshStore();
  store.add({ id: 'news', text: 'first' });
  store.close('news');
  store.add({ id: 'news', text: 'again' });
  store.remove('news');
  const withId = store.toasts().filter((toast) => toast.id === 'news');
  expect(withId.length === 1 && !withId[0].ending, 'left: ' + withId.length);
}
function everyChangeCallsBack() {
  const { store, counter } = freshStore();
  store.add({ id: 'news', text: 'news' });
  const afterAdd = counter.changes;
  store.close('news');
  expect(afterAdd > 0 && counter.changes > afterAdd, 'callbacks: ' + counter.changes);
}

// ---------- run ----------
const TESTS = [
  pastTheLimitEveryToastIsKept,
  theNewestComesFirst,
  onePastTheLimitMarksOnlyTheOldest,
  aClosingToastLetsTheLimitedOneBack,
  anchoredToastsAreOutsideTheLimit,
  theSameIdUpdatesOneToast,
  anUpdateKeepsItsPlace,
  anUpdateRestartsTheTimer,
  aStackedToastGetsTheStackedTime,
  anAnchoredToastGetsTheAnchoredTime,
  aCallersTimeWinsOnAStackedToast,
  aCallersTimeWinsOnAnAnchoredToast,
  aZeroTimeStaysUntilClosed,
  theStacksPauseKeepsTheTimeLeft,
  theStacksPauseDoesNotHoldAnAnchoredToast,
  theHoldKeepsTheTimeLeft,
  aToastRaisedDuringTheHoldRuns,
  releasingTheHoldLeavesAHoverPause,
  leavingAHoverLeavesTheHold,
  aLimitedToastsTimerRunsOn,
  aGoneAnchorSendsTheRefusalToTheStack,
  aGoneAnchorKeepsTheAnchoredTime,
  addWithNoIdGivesEachToastItsOwn,
  closeMarksItEnding,
  removeDropsOnlyTheEndingToast,
  everyChangeCallsBack,
];
/** Runs one test; a failed expect or any throw prints its name. */
function runTest(test) {
  try {
    test();
    return true;
  } catch (error) {
    console.log('FAIL ' + test.name + ': ' + error.message);
    return false;
  }
}
const passed = TESTS.filter(runTest).length;
const failed = TESTS.length - passed;
console.log((failed ? 'FAIL ' : '') + 'toast-store harness: ' + passed + '/' + TESTS.length + ' tests passed');
process.exit(failed ? 1 : 0);
