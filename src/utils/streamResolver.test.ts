import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateProgressPercent,
  clampNumber,
  formatDurationSeconds,
  formatRuntimeMinutes,
} from './formatters';
import {
  buildProxiedStreamUrl,
  detectStreamKind,
  resolvePlaybackStream,
} from './streamResolver';

test('formatDurationSeconds formats mm:ss and hh:mm:ss cleanly', () => {
  assert.equal(formatDurationSeconds(0), '0:00');
  assert.equal(formatDurationSeconds(65), '1:05');
  assert.equal(formatDurationSeconds(3661), '1:01:01');
  assert.equal(formatDurationSeconds(-10), '0:00');
});

test('formatRuntimeMinutes formats runtime labels accurately', () => {
  assert.equal(formatRuntimeMinutes(138), '2h 18m');
  assert.equal(formatRuntimeMinutes(120), '2h');
  assert.equal(formatRuntimeMinutes(48), '48m');
});

test('calculateProgressPercent clamps between 0 and 100', () => {
  assert.equal(calculateProgressPercent(50, 100), 50);
  assert.equal(calculateProgressPercent(150, 100), 100);
  assert.equal(calculateProgressPercent(-5, 100), 0);
  assert.equal(calculateProgressPercent(10, 0), 0);
});

test('clampNumber constrains numeric bounds', () => {
  assert.equal(clampNumber(1.5, 0, 1), 1);
  assert.equal(clampNumber(-0.5, 0, 1), 0);
  assert.equal(clampNumber(0.4, 0, 1), 0.4);
});

test('detectStreamKind identifies HLS, MP4, and embeds', () => {
  assert.equal(detectStreamKind('https://cdn.example.com/live/master.m3u8'), 'hls');
  assert.equal(detectStreamKind('https://cdn.example.com/movie.mp4'), 'mp4');
  assert.equal(detectStreamKind('https://www.youtube.com/embed/abc'), 'embed');
});

test('resolvePlaybackStream selects primary HLS, relay proxy, or backup MP4', () => {
  const hlsUrl = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  const mp4Url = 'https://cdn.example.com/film.mp4';

  const primary = resolvePlaybackStream({
    primaryUrl: hlsUrl,
    fallbackMp4Url: mp4Url,
    serverId: 'srv-primary-hls',
  });
  assert.equal(primary.kind, 'hls');
  assert.equal(primary.proxied, false);
  assert.equal(primary.url, hlsUrl);

  const proxied = resolvePlaybackStream({
    primaryUrl: hlsUrl,
    fallbackMp4Url: mp4Url,
    serverId: 'srv-proxy-relay',
  });
  assert.equal(proxied.proxied, true);
  assert.equal(proxied.url, buildProxiedStreamUrl(hlsUrl));

  const backup = resolvePlaybackStream({
    primaryUrl: hlsUrl,
    fallbackMp4Url: mp4Url,
    serverId: 'srv-mp4-direct',
  });
  assert.equal(backup.kind, 'mp4');
  assert.equal(backup.url, mp4Url);
});
