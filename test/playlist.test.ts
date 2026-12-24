import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Playlist } from '../src/playlist.ts';
import { seeded } from './random.ts';

const TRACKS = ['a', 'b', 'c', 'd'];

test('every track plays once before any plays again, and none twice in a row', () => {
  for (let seed = 0; seed < 50; seed++) {
    const playlist = new Playlist(TRACKS, seeded(seed));
    const played = Array.from({ length: 40 }, () => playlist.next());
    for (let i = 0; i < played.length; i += TRACKS.length) {
      assert.deepEqual(played.slice(i, i + TRACKS.length).sort(), TRACKS);
    }
    played.slice(1).forEach((track, i) => { assert.notEqual(track, played[i]); });
  }
});

test('any track can be first', () => {
  const first = new Set(Array.from({ length: 50 }, (_, seed) => new Playlist(TRACKS, seeded(seed)).next()));
  assert.equal(first.size, TRACKS.length);
});

test('a single track repeats', () => {
  const playlist = new Playlist(['a'], seeded(1));
  assert.deepEqual([playlist.next(), playlist.next()], ['a', 'a']);
});
