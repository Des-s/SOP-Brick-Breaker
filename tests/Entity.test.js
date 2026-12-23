/**
 * Tests for the Entity base class.
 * Owner: Nora Asiedu Boateng
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Entity } from '../src/entities/Entity.js';

test('Entity: starts active and update does nothing', () => {
  const entity = new Entity(5, 6);
  entity.update(1);
  assert.deepEqual([entity.x, entity.y, entity.active], [5, 6, true]);
});

test('Entity: draw must be overridden', () => {
  assert.throws(() => new Entity(0, 0).draw({}), /must implement draw/);
});
