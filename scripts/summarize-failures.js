#!/usr/bin/env node
/**
 * Reads test-results/junit.xml and writes test-results/failed-tests.txt for the
 * Jenkins Slack alerts:
 *   line 1:  "<failed> <total>"
 *   rest:    "- <spec> > <test name>: <first line of the error>"  (max 10)
 *
 * Runs on CodeBuild (Node is there) so the Jenkins agent doesn't need python3
 * and never has to parse XML. Playwright's junit reporter records timeouts and
 * other thrown errors as <error>, not <failure>, so both count as failed.
 */
const fs = require('fs');
const path = require('path');

const IN = path.join('test-results', 'junit.xml');
const OUT = path.join('test-results', 'failed-tests.txt');
const MAX = 10;

const decode = s =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&amp;/g, '&');

function summarize(xml) {
  const cases = [...xml.matchAll(/<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g)];
  const failed = [];
  for (const [, attrs, , body = ''] of cases) {
    const m = body.match(/<(failure|error)\b([^>]*)>/);
    if (!m) continue;
    const name = decode((attrs.match(/\bname="([^"]*)"/) || [])[1] || '');
    const spec = decode((attrs.match(/\bclassname="([^"]*)"/) || [])[1] || '');
    const message = decode((m[2].match(/\bmessage="([^"]*)"/) || [])[1] || m[1]);
    const reason = message
      .replace(/\x1b\[[0-9;]*m/g, '')
      .split('\n')
      .map(l => l.trim())
      .find(Boolean) || m[1];
    failed.push(`- ${spec} > ${name}: ${reason.slice(0, 160)}`);
  }
  const lines = [`${failed.length} ${cases.length}`, ...failed.slice(0, MAX)];
  if (failed.length > MAX) lines.push(`...and ${failed.length - MAX} more`);
  return lines.join('\n') + '\n';
}

if (require.main === module) {
  if (!fs.existsSync(IN)) {
    console.error(`${IN} not found; skipping failure summary`);
    process.exit(0);
  }
  const out = summarize(fs.readFileSync(IN, 'utf8'));
  fs.writeFileSync(OUT, out);
  process.stdout.write(out);
}

module.exports = { summarize };
