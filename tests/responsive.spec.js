import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  [320, 568], [360, 740], [390, 844], [430, 932], [480, 900], [600, 960], [601, 960],
  [760, 1000], [768, 1024], [820, 1180], [861, 1000], [900, 1000], [1024, 768],
  [1120, 800], [1121, 800], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440],
  [568, 320], [667, 375], [844, 390], [932, 430], // phones held sideways
];
const isTouch = w => w <= 1024;

async function open(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForFunction(() => document.querySelectorAll('#cards .card').length && document.querySelectorAll('.pin').length && document.querySelectorAll('.rcard').length);
  await page.evaluate(() => document.fonts.ready);
}

for (const [width, height] of VIEWPORTS) {
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: isTouch(width) });
    test.beforeEach(({ page }) => open(page));

    test('nothing sticks out sideways', async ({ page }) => {
      const bad = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth, out = [];
        if (document.documentElement.scrollWidth > vw) out.push(`page scrolls to ${document.documentElement.scrollWidth}`);
        for (const e of document.querySelectorAll('body *')) {
          // the 3D canvas bleeds past its box by design; SVG internals follow their svg
          // the filters and side projects are rows you swipe on a phone
          if (e.closest('.hero-3d canvas, svg *') || e.closest('.filters *, #sideCards *') && getComputedStyle(e.closest('.filters, #sideCards')).overflowX === 'auto' || !e.checkVisibility({ visibilityProperty: true })) continue;
          const r = e.getBoundingClientRect();
          if (r.width && (r.left < -1 || r.right > vw + 1)) out.push(`${e.tagName}.${e.className} ${r.left | 0}..${r.right | 0}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
    });

    test('no text is cut off or spills out of its box', async ({ page }) => {
      const bad = await page.evaluate(() => {
        const out = [];
        for (const e of document.querySelectorAll('header *, main *, footer *')) {
          if (e.closest('svg, canvas, .more, .leg') || !e.checkVisibility({ visibilityProperty: true })) continue;
          if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
          if (parseFloat(getComputedStyle(e).fontSize) === 0) continue;
          const range = document.createRange(); range.selectNodeContents(e);
          const t = range.getBoundingClientRect();
          for (let a = e; a && a !== document.body; a = a.parentElement) {
            const box = a.getBoundingClientRect(), s = getComputedStyle(a);
            if (s.overflowX === 'auto') break; // a row you swipe: what is past its edge can be reached
            const clips = s.overflowX !== 'visible';
            if ((a === e && s.display !== 'inline') || clips) {
              if (t.right > box.right + 1.5 || t.left < box.left - 1.5) { out.push(`"${e.textContent.trim().slice(0, 40)}" in ${a.tagName}.${a.className}: text ${t.left | 0}..${t.right | 0}, box ${box.left | 0}..${box.right | 0}`); break; }
            }
          }
        }
        return out;
      });
      expect(bad).toEqual([]);
    });

    test('visible text is at least 11px', async ({ page }) => {
      const bad = await page.evaluate(() => [...document.querySelectorAll('header *, main *, footer *')]
        .filter(e => !e.closest('svg') && e.checkVisibility({ visibilityProperty: true }) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()))
        // 0 is deliberate: narrow phones hide the timeline labels, and the cards below repeat them
        .filter(e => { const s = parseFloat(getComputedStyle(e).fontSize); return s > 0 && s < 11; })
        .map(e => `${e.className} "${e.textContent.trim().slice(0, 30)}" ${getComputedStyle(e).fontSize}`));
      expect(bad).toEqual([]);
    });

    test('controls are big enough to press', async ({ page }) => {
      const bad = await page.evaluate(touch => {
        const out = [];
        for (const e of document.querySelectorAll('a, button, [role=button]')) {
          if (e.matches('.skip') || !e.checkVisibility({ visibilityProperty: true })) continue;
          const r = e.getBoundingClientRect();
          // timeline bars are as wide as the time they show, and each has a full-size card below
          const min = touch && !e.matches('.pin, .pulse, .linkish') ? 40 : 24;
          if (r.height < min - .5 || (r.width < min - .5 && !e.matches('.pulse'))) out.push(`${e.className || e.textContent.trim()} ${r.width | 0}x${r.height | 0}`);
        }
        return out;
      }, isTouch(width));
      expect(bad).toEqual([]);
    });

    test('blocks of a section do not overlap', async ({ page }) => {
      const bad = await page.evaluate(() => {
        const groups = ['main', '.nav', '.hero', '.bench-grid', '.dmm', '.scope', '#cards', '#sideCards', '.roles', '.edu', '.contact', '.pinout', '.foot .wrap', '.modes', '.side.l', '.side.r', '.hero-text'];
        const out = [];
        for (const g of groups) for (const p of document.querySelectorAll(g)) {
          const k = [...p.children].filter(c => c.checkVisibility({ visibilityProperty: true }) && !['absolute', 'fixed'].includes(getComputedStyle(c).position)).map(c => [c, c.getBoundingClientRect()]);
          for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
            const [a, b] = [k[i][1], k[j][1]];
            const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (x > 1.5 && y > 1.5) out.push(`${g}: ${k[i][0].className || k[i][0].tagName} / ${k[j][0].className || k[j][0].tagName} by ${x | 0}x${y | 0}`);
          }
        }
        return out;
      });
      expect(bad).toEqual([]);
    });

    test('every section can be reached from the navigation', async ({ page }) => {
      const menu = page.locator('#menuBtn'), links = page.locator('.links a');
      for (let i = 0; i < await links.count(); i++) {
        if (await menu.isVisible()) {
          await menu.click();
          await expect(menu).toHaveAttribute('aria-expanded', 'true');
        }
        const id = await links.nth(i).getAttribute('href');
        await links.nth(i).click();
        if (await menu.isVisible()) await expect(menu).toHaveAttribute('aria-expanded', 'false');
        // the section's heading lands on screen, below the sticky header
        await expect.poll(() => page.evaluate(s => {
          const h = document.querySelector(s + ' h2').getBoundingClientRect(), nav = document.querySelector('.nav').getBoundingClientRect();
          return h.top >= nav.bottom - 1 && h.top < innerHeight;
        }, id), { message: `${id} heading visible` }).toBe(true);
      }
    });
  });
}

test('the name is on the first screen of a phone, upright or sideways', async ({ page }) => {
  for (const [width, height] of [[360, 740], [390, 844], [430, 932], [568, 320], [667, 375], [844, 390], [932, 430]]) {
    await page.setViewportSize({ width, height });
    await open(page);
    const b = await page.locator('.hero h1').boundingBox();
    expect(b.y + b.height, `name at ${width}`).toBeLessThan(height);
  }
});

test('rotating and resizing keeps canvases sharp and undistorted', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  for (const [width, height] of [[844, 390], [390, 844], [1440, 900], [768, 1024]]) {
    await page.setViewportSize({ width, height });
    for (const sel of ['#scope', '#bg', '.hero-3d canvas']) {
      if (!await page.locator(sel).count()) continue;
      await expect.poll(() => page.evaluate(s => {
        const c = document.querySelector(s);
        return Math.abs(c.width / c.height / (c.clientWidth / c.clientHeight) - 1) < .02;
      }, sel), { message: `${sel} ratio at ${width}x${height}` }).toBe(true);
    }
  }
});

test('an open phone menu does not linger after widening to desktop', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.click('#menuBtn');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#menuBtn')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.links a').first()).toBeHidden();
});

test('tapping outside closes the phone menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.click('#menuBtn');
  await page.mouse.click(195, 800);
  await expect(page.locator('#menuBtn')).toHaveAttribute('aria-expanded', 'false');
});

test('pictures load and the page logs no errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.click('#showAll');
  for (const img of await page.locator('main img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('timeline bars show a full label wherever there is room for one', async ({ page }) => {
  await open(page);
  for (const width of [681, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.pulse')].filter(p => {
      const range = document.createRange(); range.selectNodeContents(p);
      const t = range.getBoundingClientRect(), lane = p.parentElement.getBoundingClientRect(), b = p.getBoundingClientRect();
      const cut = getComputedStyle(p).overflowX !== 'visible' && t.right > b.right + 1;
      return !t.width || cut || t.left < lane.left - 1 || t.right > lane.right + 1;
    }).map(p => p.textContent)), { message: `labels at ${width}` }).toEqual([]);
  }
});

test('no sideways overflow at any width between the breakpoints', async ({ page }) => {
  await open(page);
  for (let width = 320; width <= 1600; width += 40) {
    await page.setViewportSize({ width, height: 800 });
    const bad = await page.evaluate(() => [...document.querySelectorAll('header *, main *, footer *')]
      .filter(e => !e.closest('.hero-3d canvas, svg *') && !(e.closest('.filters *, #sideCards *') && getComputedStyle(e.closest('.filters, #sideCards')).overflowX === 'auto') && e.checkVisibility({ visibilityProperty: true }))
      .filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); }).map(e => e.tagName + '.' + e.className));
    expect(bad, `at ${width}`).toEqual([]);
  }
});

test('with normal motion, sections appear as a phone scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const s of ['#about .sheet', '#skills .pinout', '#experience .timing', '#education .edu-card', '#contact .term']) {
    await page.locator(s).scrollIntoViewIfNeeded();
    await expect(page.locator(s)).toHaveCSS('opacity', '1');
  }
});

test('sideways phones keep the hint text off the 3D board', async ({ page }) => {
  for (const [width, height] of [[568, 320], [667, 375], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await open(page);
    const [hint, board] = [await page.locator('.hint').boundingBox(), await page.locator('.hero-3d').boundingBox()];
    expect(hint.y, `hint at ${width}`).toBeGreaterThanOrEqual(board.y + board.height - 1);
  }
});

test.describe('touch', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('double tapping the MCU goes to Skills, a single tap only names it', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero-3d')).toHaveClass(/ready/);
    await expect(page.locator('.hint')).toContainText('Double tap');
    const b = await page.locator('.hero-3d').boundingBox();
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    await page.touchscreen.tap(x, y);
    await expect(page.locator('#partTip')).toContainText('Microcontroller');
    await page.waitForTimeout(600);
    expect(new URL(page.url()).hash).toBe('');
    await page.touchscreen.tap(b.x + 5, b.y + 5); // empty corner: deselect
    await expect(page.locator('#partTip')).toBeHidden();
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await expect(page).toHaveURL(/#skills$/);
    await expect(page.locator('#skills h2')).toBeInViewport();
  });

  test('the skills trace lights up group by group while scrolling, and back', async ({ page }) => {
    await open(page);
    const lit = page.locator('.pgrp.on'), all = await page.locator('.pgrp').count();
    const to = i => page.locator('.pgrp').nth(i).evaluate(g => scrollTo({ top: g.getBoundingClientRect().top + scrollY - innerHeight * .6 + 40, behavior: 'instant' }));
    await expect(lit).toHaveCount(0);
    await to(2);
    await expect(lit).toHaveCount(3);
    await to(all - 1);
    await expect(lit).toHaveCount(all);
    await to(0);
    await expect(lit).toHaveCount(1);
  });

  test('tapping a skill shows where it was used, in the same group', async ({ page }) => {
    await open(page);
    const group = page.locator('.pgrp', { hasText: 'Microcontrollers' }), pin = group.locator('.pin').first(), note = group.locator('.gnote');
    await pin.tap();
    await expect(note).toContainText('Insulin Pump Firmware');
    await expect(note).toBeInViewport();
    // matching projects are outlined; the others stay fully readable
    await expect(page.locator('#cards .card.hit').first()).toBeAttached();
    expect(await page.locator('#cards .card').evaluateAll(cs => cs.map(c => getComputedStyle(c).opacity))).not.toContain('0.38');
    await pin.tap();
    await expect(note).toBeHidden();
  });

  test('a sideways phone also shows the answer next to the tapped skill', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await open(page);
    const group = page.locator('.pgrp', { hasText: 'Interfaces' }), note = group.locator('.gnote');
    await group.locator('.pin', { hasText: 'UART' }).tap();
    await expect(note).toContainText('See');
    await expect(note).toBeInViewport();
  });
});

test.describe('shorter phone page', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const shown = page => page.locator('#cards .card:visible');

  test('projects start with two and expand, also with filters and skills', async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(11500);
    const btn = page.locator('#showAll'), total = await page.locator('#cards .card').count();
    await expect(shown(page)).toHaveCount(2);
    await btn.tap();
    await expect(shown(page)).toHaveCount(total);
    await btn.tap();
    await expect(shown(page)).toHaveCount(2);
    await expect(page.locator('#projects h2')).toBeInViewport();
    await page.locator('.filters button', { hasText: 'RTOS' }).tap();
    const rtos = await page.locator('#cards .card:not(.hide)').count();
    await expect(shown(page)).toHaveCount(rtos > 3 ? 2 : rtos);
    await page.locator('.filters button').first().tap();
    // a skill shows every matching project, not only the first two
    await page.locator('.pin', { hasText: 'STM32' }).tap();
    const hits = await page.locator('#cards .card.hit').count();
    expect(hits).toBeGreaterThan(2);
    await expect(shown(page)).toHaveCount(hits);
  });

  test('side projects swipe, and the line below follows', async ({ page }) => {
    await open(page);
    const deck = page.locator('#sideCards'), fill = () => page.locator('#deckBar i').evaluate(i => i.getBoundingClientRect().width / i.parentElement.clientWidth);
    await deck.scrollIntoViewIfNeeded();
    expect(await fill()).toBeLessThan(.5);
    await deck.evaluate(d => d.scrollTo({ left: d.scrollWidth, behavior: 'instant' }));
    await expect(deck.locator('.card').last()).toBeInViewport();
    await expect.poll(fill).toBeGreaterThan(.98);
  });

  test('side projects show one whole card at a time', async ({ page }) => {
    await open(page);
    const cards = page.locator('#sideCards .card'), next = page.locator('#deckNext'), n = await cards.count();
    const seen = () => cards.evaluateAll(cs => cs.map(c => c.getBoundingClientRect()).map((r, i) => r.right > 0 && r.left < innerWidth ? i : -1).filter(i => i >= 0));
    await next.scrollIntoViewIfNeeded();
    for (let i = 0; i < n; i++) {
      await expect.poll(seen).toEqual([i]);
      await expect(page.locator('#deckCount')).toHaveText(`${i + 1} of ${n}`);
      await expect(next).toHaveText(i < n - 1 ? 'Scroll right for more' : 'Back to the first');
      await next.tap();
    }
    await expect.poll(seen).toEqual([0]);
  });

  test('roles unfold from their button and from the timeline', async ({ page }) => {
    await open(page);
    const list = i => page.locator(`#role${i} ul`);
    await expect(list(0)).toBeVisible();
    await expect(list(1)).toBeHidden();
    await page.locator('#role1 .xp-btn').tap();
    await expect(list(1)).toBeVisible();
    await page.locator('.pulse').nth(1).tap();
    await expect(list(0)).toBeHidden();
    await expect(list(1)).toBeVisible();
  });

  test('a device set to less motion can still play the animations', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Play animations' }).tap();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
    await expect(page.locator('#runLbl')).toHaveText('RUN');
    await page.getByRole('button', { name: 'Turn them off' }).tap();
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'on');
  });
});

test('desktop shows every project, role and feature without folding', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  await expect(page.locator('#cards .card:visible')).toHaveCount(await page.locator('#cards .card').count());
  await expect(page.locator('#showAll')).toBeHidden();
  for (const x of await page.locator('.xp').all()) await expect(x).toBeVisible();
});

test('on tablets the scope fills its panel and its readout stays off the traces', async ({ page }) => {
  for (const width of [861, 900, 1024, 1120]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    const box = s => page.locator(s).boundingBox();
    const [scope, ctrl, screen, readout] = [await box('.scope'), await box('.scope-ctrl'), await box('#scope'), await box('#readout')];
    expect(scope.y + scope.height - ctrl.y - ctrl.height, `space under buttons at ${width}`).toBeLessThan(24);
    expect(readout.y, `readout at ${width}`).toBeGreaterThanOrEqual(screen.y + screen.height - 1);
    expect(screen.height, `trace height at ${width}`).toBeGreaterThan(150);
    expect(screen.height, `trace height at ${width}`).toBeLessThan(500);
  }
});
