#!/usr/bin/env node
// PreToolUse hook (Edit, Write): the first time in a session an edit touches a path covered by a rule in rules.js,
// the rule's short reminder is added to the assistant's context. Rules marked gate also block the first edit until the
// rule's skill (gateSkill, default coding-principles) has been loaded this session (the gate cannot see a plan
// written in chat; it catches the skip at the first edit). The transcript is always the lead session's, so a subagent passes the gate once the lead loaded
// the skill (the lead's plan applied it). Exit 2 blocks, exit 0 allows; any unexpected error fails open.
const { readInput, relativePath, logEvent, firstTimeThisSession, addContext, blockWith, skillWasLoaded } = require('./lib');
const { matchRules } = require('./rules');

try {
  const input = readInput();
  const rel = relativePath(input, input.tool_input && input.tool_input.file_path);
  const matched = rel ? matchRules(rel) : [];
  if (matched.length) {
    const gateSkills = matched.filter((rule) => rule.gate).map((rule) => rule.gateSkill || 'coding-principles');
    for (const skill of new Set(gateSkills)) {
      if (skillWasLoaded(input.transcript_path, skill)) continue;
      logEvent('inject-rules', 'BLOCKED', rel + ' (' + skill + ' not loaded)');
      blockWith(
        'BLOCKED: load the ' +
          skill +
          ' skill (Skill tool) and check the plan and this change against it before editing ' +
          rel +
          '. Then repeat the edit. If the plan did not apply it, revise the plan first.',
      );
    }
    // A subagent starts without the lead's context, so it gets its own first-edit reminders.
    const reminderScope = input.agent_id ? input.session_id + '_' + input.agent_id : input.session_id;
    const fresh = matched.filter((rule) => firstTimeThisSession(reminderScope, 'rule-' + rule.id));
    if (fresh.length) {
      logEvent('inject-rules', 'fired', fresh.map((rule) => rule.id).join(',') + ' <- ' + rel);
      addContext('PreToolUse', fresh.map((rule) => rule.text).join('\n'));
    }
  }
} catch (error) {
  // fail open
}
process.exit(0);
