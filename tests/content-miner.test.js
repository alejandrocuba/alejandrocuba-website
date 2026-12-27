import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';

import { extractDescriptionExcerpt } from '../scripts/content-miner/articles.miner.js';
import { processPodcastEpisode } from '../scripts/content-miner/podcast.miner.js';
import {
  cleanHtmlEntities,
  formatDate,
  isEnglishContent,
  isValidYouTubeVideoId,
  stripHtml
} from '../scripts/content-miner/utils.js';

describe('content-miner utils', () => {
  it('validates YouTube video IDs strictly', () => {
    assert.equal(isValidYouTubeVideoId('grgTvT3VF2Q'), true);
    assert.equal(isValidYouTubeVideoId('aB_12-cD345'), true);
    assert.equal(isValidYouTubeVideoId('short'), false);
    assert.equal(isValidYouTubeVideoId('too-long-video-id'), false);
    assert.equal(isValidYouTubeVideoId('../../etc/passwd'), false);
    assert.equal(isValidYouTubeVideoId('<script>123'), false);
    assert.equal(isValidYouTubeVideoId(''), false);
  });

  it('cleans HTML entities and strips tags', () => {
    assert.equal(
      cleanHtmlEntities('Angular &amp; Signals &quot;v20&quot;'),
      'Angular & Signals "v20"'
    );
    assert.equal(stripHtml('<p>Hello <strong>world</strong> !</p>'), 'Hello world!');
  });

  it('formats UTC dates consistently', () => {
    const result = formatDate(new Date('2026-12-26T12:00:00Z'));
    assert.deepEqual(result, { date: '2026-12-26', dateFormatted: 'Dec 26, 2026' });
  });

  it('distinguishes English from Spanish content', () => {
    assert.equal(
      isEnglishContent(
        'Modern Angular Architecture',
        'A guide for building fast web apps with signals'
      ),
      true
    );
    assert.equal(
      isEnglishContent(
        'Arquitectura Moderna en Angular',
        'Una guía para construir aplicaciones con señales y rendimiento en la web'
      ),
      false
    );
  });
});

describe('extractDescriptionExcerpt', () => {
  it('prefers h4 subtitle when present', () => {
    const html = '<h4>How signals simplify state</h4><p>First paragraph here.</p>';
    assert.equal(extractDescriptionExcerpt(html, ''), 'How signals simplify state.');
  });

  it('falls back to truncated first paragraph', () => {
    const longText = `<p>${'word '.repeat(50)}end.</p>`;
    const excerpt = extractDescriptionExcerpt(longText, '');
    assert.ok(excerpt.endsWith('...'));
    assert.ok(excerpt.length <= 180);
  });
});

describe('processPodcastEpisode', () => {
  const originalFetch = globalThis.fetch;
  let tempDir = null;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      tempDir = null;
    }
  });

  it('preserves links.website and safely escapes special characters in podcast.pug', async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'podcast-miner-'));
    const dataDir = path.join(tempDir, 'sources/html/_data');
    const imgDir = path.join(tempDir, 'public/assets/images/podcast');
    fs.mkdirSync(dataDir, { recursive: true });
    fs.mkdirSync(imgDir, { recursive: true });

    // Pre-create expected responsive images so sharp resize is skipped in unit test
    fs.writeFileSync(path.join(imgDir, 'ep99.webp'), 'stub');
    fs.writeFileSync(path.join(imgDir, 'ep99-720w.webp'), 'stub');
    fs.writeFileSync(path.join(imgDir, 'ep99-480w.webp'), 'stub');

    const xmlFeed = `<?xml version="1.0" encoding="UTF-8"?>
      <feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
        <entry>
          <yt:videoId>dQw4w9WgXcQ</yt:videoId>
          <title>Signals &quot;Deep Dive&quot;\nLine Two - Angularidades #99</title>
        </entry>
      </feed>`;

    globalThis.fetch = async () => new Response(xmlFeed, { status: 200 });

    const result = await processPodcastEpisode({ rootDir: tempDir });
    assert.equal(result.hasChanges, true);

    const written = fs.readFileSync(path.join(dataDir, 'podcast.pug'), 'utf8');
    assert.match(written, /website:\s*"https:\/\/angularidades\.com"/);
    assert.match(written, /videoId:\s*"dQw4w9WgXcQ"/);
    assert.doesNotMatch(written, /"\nLine Two/);
  });

  it('rejects invalid YouTube videoId values', async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'podcast-miner-invalid-'));
    fs.mkdirSync(path.join(tempDir, 'sources/html/_data'), { recursive: true });

    const xmlFeed = `<?xml version="1.0" encoding="UTF-8"?>
      <feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
        <entry>
          <yt:videoId>../../evil</yt:videoId>
          <title>Angularidades #100</title>
        </entry>
      </feed>`;

    globalThis.fetch = async () => new Response(xmlFeed, { status: 200 });

    await assert.rejects(
      () => processPodcastEpisode({ rootDir: tempDir }),
      /Invalid YouTube videoId/
    );
  });
});
