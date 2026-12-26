import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('completed tasks survive collapse, overview navigation, and duplicate model IDs', async () => {
  const dom = new JSDOM('<div id="root"></div>');
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { Dashboard } = await server.ssrLoadModule('/src/components/Dashboard.tsx');
    const task = title => ({
      taskId: 'duplicate', title, description: 'Practice', estimatedMinutes: 20,
      resourceType: 'practice', priority: 'medium',
    });
    const plan = {
      subject: 'Testing', timeframeDays: 2, currentLevel: 'Beginner', overallGoal: 'Practice',
      weeklyMilestones: [], tips: [], generatedAt: '2026-01-01T00:00:00Z',
      dailyPlans: [1, 2].map(day => ({
        day, date: '', theme: `Topic ${day}`, dailyGoal: 'Practice',
        totalEstimatedMinutes: 40, tasks: [task(`Exercise ${day}A`), task(`Exercise ${day}B`)],
      })),
    };
    await act(async () => root.render(React.createElement(Dashboard, { plan, onReset() {} })));

    const checkbox = title => document.querySelector(`[role="checkbox"][aria-label="${title}"]`);
    const click = async element => {
      assert.ok(element);
      await act(async () => element.click());
    };
    const button = text => [...document.querySelectorAll('button')].find(el => el.textContent.trim() === text);
    const checked = title => checkbox(title)?.getAttribute('aria-checked');

    await click(checkbox('Exercise 1A'));
    assert.equal(checked('Exercise 1A'), 'true');
    assert.equal(checked('Exercise 1B'), 'false');
    await click(button('Collapse'));
    assert.equal(checkbox('Exercise 1A'), null);
    await click(button('Expand All'));
    assert.equal(checked('Exercise 1A'), 'true');
    assert.equal(checked('Exercise 2A'), 'false');
    await click(button('📊 Overview'));
    await click(button('📋 Timeline'));
    assert.equal(checked('Exercise 1A'), 'true');
    assert.equal(checked('Exercise 1B'), 'false');
    await act(async () => checkbox('Exercise 1A').dispatchEvent(new window.KeyboardEvent('keydown', {
      key: ' ', bubbles: true, cancelable: true,
    })));
    assert.equal(checked('Exercise 1A'), 'false');
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
