import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { runReviewReply } from './review/reply.mjs';

export * from './review/reply.mjs';

const isDirectRun =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  let event = {};
  if (eventPath && fs.existsSync(eventPath)) {
    event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  }
  await runReviewReply({
    eventName: process.env.GITHUB_EVENT_NAME,
    event,
    env: process.env,
  });
}
