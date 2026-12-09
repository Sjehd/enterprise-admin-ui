#!/usr/bin/env node
// Runs the audit for the GitHub Action in action.yml. The action passes its inputs as EAUI_* environment variables,
// never inside the script, so an input cannot inject shell code; this builds the audit-cli argument list from them.
// The cookie input stays in EAUI_COOKIE and reaches the audit through --cookie-env, never on a command line.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CLI = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'enterprise-admin-ui', 'scripts', 'audit-cli.mjs');

// The action's inputs, by environment variable. Keep in step with action.yml (tests/action.test.mjs checks both ways).
export const INPUTS = {
  targets: 'EAUI_TARGETS',
  type: 'EAUI_TYPE',
  states: 'EAUI_STATES',
  checks: 'EAUI_CHECKS',
  disposable: 'EAUI_DISPOSABLE',
  require: 'EAUI_REQUIRE',
  'not-applicable': 'EAUI_NOT_APPLICABLE',
  'expect-text': 'EAUI_EXPECT_TEXT',
  cookie: 'EAUI_COOKIE',
  strict: 'EAUI_STRICT',
  args: 'EAUI_ARGS',
};

const words = (text) => (text || '').split(/\s+/).filter(Boolean);
const yes = (text) => /^true$/i.test((text || '').trim());

// The audit-cli arguments for these inputs. Targets and extra args split on spaces and new lines; every other input is
// one argument, so text with spaces stays whole.
export function actionArgs(env) {
  const get = (name) => (env[INPUTS[name]] || '').trim();
  const args = words(get('targets'));
  if (get('type')) args.push('--type', get('type'));
  for (const flag of ['states', 'checks', 'disposable', 'strict']) if (yes(get(flag))) args.push(`--${flag}`);
  for (const flag of ['require', 'not-applicable', 'expect-text']) if (get(flag)) args.push(`--${flag}`, get(flag));
  if (get('cookie')) args.push('--cookie-env', INPUTS.cookie);
  args.push(...words(get('args')));
  return args;
}

function isMain() {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isMain()) {
  const args = actionArgs(process.env);
  if (!words(process.env[INPUTS.targets]).length) {
    process.stderr.write('The targets input is empty: give the URLs or HTML files to audit.\n');
    process.exit(2);
  }
  const run = spawnSync(process.execPath, [CLI, ...args], { stdio: 'inherit' });
  process.exit(run.status ?? 2);
}
