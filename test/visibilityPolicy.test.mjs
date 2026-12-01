import assert from 'node:assert/strict';
import test from 'node:test';
import {
  needsRestart,
  resolveWindowChrome,
  shouldHideWindowChrome,
} from '../electron/visibilityPolicy.js';

test('window chrome hiding follows Undetectable mode directly', () => {
  assert.equal(shouldHideWindowChrome({ undetectable: true }), true);
  assert.equal(shouldHideWindowChrome({ undetectable: false }), false);
  assert.equal(shouldHideWindowChrome({}), false);
});

test('window chrome stays visible when the tray is unavailable', () => {
  assert.equal(shouldHideWindowChrome({ undetectable: true, trayAvailable: false }), false);
  assert.equal(shouldHideWindowChrome({ undetectable: false, trayAvailable: false }), false);
});

test('window chrome uses a tool window only on Windows', () => {
  assert.deepEqual(resolveWindowChrome({ platform: 'win32', hideFromSystem: true }), {
    skipTaskbar: true,
    type: 'toolbar',
  });
  assert.deepEqual(resolveWindowChrome({ platform: 'darwin', hideFromSystem: true }), {
    skipTaskbar: true,
    type: undefined,
  });
});

test('window chrome stays default when hiding is off', () => {
  assert.deepEqual(resolveWindowChrome({ platform: 'win32', hideFromSystem: false }), {
    skipTaskbar: false,
    type: undefined,
  });
});

test('restart is only required when a launch-time setting changed', () => {
  const applied = {
    appliedHiddenChrome: true,
    hiddenChrome: true,
    appliedHardwareAcceleration: true,
    hardwareAcceleration: true,
  };

  assert.equal(needsRestart(applied), false);
  assert.equal(needsRestart({ ...applied, hiddenChrome: false }), true);
  assert.equal(needsRestart({ ...applied, hardwareAcceleration: false }), true);
  assert.equal(needsRestart({ ...applied, hiddenChrome: false, hardwareAcceleration: false }), true);
  assert.equal(needsRestart({}), false);
});
