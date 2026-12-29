import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gameForHref, gameRegistry, sportGameDecks} from '../src/mocks/games';
import {gameSportFor} from '../src/mocks/games/sport-decks';
import {gameCoverPath, allGamesInFeedOrder} from '../src/features/games/home-catalog';
import {isBundledGame} from '../src/features/games/shared/bundled-game-config';

test('Holdover is a playable isolated Archery game alongside Longbow', () => {
  assert.deepEqual(sportGameDecks.archery, ['longbow', 'holdover']);
  assert.equal(gameSportFor('holdover'), 'archery');
  assert.equal(gameForHref('/play/holdover')?.game, 'holdover');
  assert.ok(isBundledGame('holdover'));
  assert.ok(allGamesInFeedOrder().includes('holdover'));
  assert.equal(gameRegistry.holdover.requiresDeck, undefined);
  assert.equal(gameCoverPath('holdover'), '/assets/games/covers/launch-2026-11-06/holdover.webp');
});

// Source integrity and offline bundle validation live with the game in statoz-games.
test('the Web preview corresponds to the Holdover launch and matches the media catalogue', () => {
  const root = 'public/assets/games/home/gameplay/';
  const clip = JSON.parse(fs.readFileSync(root + 'holdover.json', 'utf8'));
  const catalogue = JSON.parse(fs.readFileSync(root + 'PROVENANCE.json', 'utf8'));
  assert.deepEqual(clip, catalogue.assets.find((item: {gameId:string}) => item.gameId === 'holdover'));
  assert.equal(new URL(clip.source, 'http://localhost').pathname, gameRegistry.holdover.href);
  assert.equal(clip.file, 'holdover.mp4');
  const bytes = fs.readFileSync(root + clip.file);
  assert.equal(clip.bytes, bytes.length);
  assert.equal(clip.sha256, createHash('sha256').update(bytes).digest('hex'));
  assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
});

