import { test, expect } from "@playwright/test";

// Black-box E2E tests derived from specs/archive/002-hub-animated-character.md (AC-2..AC-5).
// Owner: @Test

const MASCOT = '[data-testid="hub-mascot"]';
const IDLE_SPRITE = "monster-purple.svg";
const SURPRISED_SPRITE = "monster-surprised.svg";
const REACT_MS = 900;

function attachErrorCollectors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const thirdPartyUrls = [];

  // Same approach as tests/e2e/bubble.spec.mjs: the first http(s) response sets the page origin.
  let pageOrigin = null;
  const isThirdParty = (url) => {
    if (!/^(https?:)/.test(url)) return false;
    const origin = new URL(url).origin;
    if (!pageOrigin) pageOrigin = origin;
    return origin !== pageOrigin;
  };

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("request", (req) => {
    if (isThirdParty(req.url())) thirdPartyUrls.push(req.url());
  });
  page.on("response", (res) => {
    const url = res.url();
    if (!url.startsWith("http")) return;
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${url}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (req.failure()?.errorText === "net::ERR_ABORTED") return;
    failedRequests.push(`FAILED ${url} (${req.failure()?.errorText || "unknown"})`);
  });

  return {
    assertClean() {
      expect(pageErrors, "Uncaught page errors").toEqual([]);
      expect(consoleErrors, "Console errors").toEqual([]);
      expect(failedRequests, "Failed same-origin requests").toEqual([]);
      expect(thirdPartyUrls, "Third-party network requests").toEqual([]);
    }
  };
}

// The sprite shown by the mascot: the <img> inside the button, or the mascot itself if it is an image.
function mascotImage(page) {
  return page.locator(`${MASCOT} img, img${MASCOT}`).first();
}

async function imageState(page) {
  return mascotImage(page).evaluate((img) => ({
    src: img.currentSrc || img.getAttribute("src") || "",
    naturalWidth: img.naturalWidth,
    complete: img.complete
  }));
}

async function expectMood(page, mood, sprite) {
  const mascot = page.locator(MASCOT);
  await expect(mascot).toHaveAttribute("data-mood", mood);
  await expect
    .poll(async () => {
      const s = await imageState(page);
      return s.complete && s.naturalWidth > 0 && s.src.includes(sprite);
    }, { message: `mascot image should be loaded ${sprite}` })
    .toBe(true);
}

async function expectIdle(page) {
  await expectMood(page, "idle", IDLE_SPRITE);
}

async function expectSurprised(page) {
  await expectMood(page, "surprised", SURPRISED_SPRITE);
}

// After activation: surprised now, still surprised well before 900 ms, back to idle shortly after ~900 ms.
async function expectReactionCycle(page, label) {
  const mascot = page.locator(MASCOT);
  await expectSurprised(page);
  const t0 = Date.now();
  await page.waitForTimeout(400);
  await expect(mascot, `${label}: still surprised ~400 ms after activation`).toHaveAttribute("data-mood", "surprised");
  await expect(mascot, `${label}: returns to idle after ~900 ms`).toHaveAttribute("data-mood", "idle", { timeout: REACT_MS + 1500 });
  const elapsed = Date.now() - t0 + 400;
  expect(elapsed, `${label}: returned to idle too early (${elapsed} ms)`).toBeGreaterThanOrEqual(REACT_MS - 250);
  await expectIdle(page);
}

test("AC-2: Hub mascot renders idle inside .hero-stage with monster-purple.svg, no errors, no third-party requests", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html");

  const mascot = page.locator(MASCOT);
  await expect(mascot).toBeVisible();
  await expect(page.locator(`.hero-stage ${MASCOT}`)).toHaveCount(1);
  await expect(mascot).toHaveAttribute("data-mood", "idle");
  await expect(mascot).toHaveJSProperty("tagName", "BUTTON");
  await expect(mascot).toHaveAttribute("type", "button");
  await expect(mascot).toHaveAttribute("aria-label", "Say hi to the purple bubble monster");

  await expectIdle(page);
  const img = await imageState(page);
  expect(img.src).toContain(IDLE_SPRITE);
  expect(img.naturalWidth).toBeGreaterThan(0);

  errors.assertClean();
});

for (const activation of ["click", "Enter", "Space"]) {
  test(`AC-3: ${activation} makes the mascot surprised, then it returns to idle after ~900 ms`, async ({ page }) => {
    const errors = attachErrorCollectors(page);
    await page.goto("index.html");
    const mascot = page.locator(MASCOT);
    await expectIdle(page);

    if (activation === "click") {
      await mascot.click();
    } else {
      await mascot.focus();
      await expect(mascot).toBeFocused();
      await page.keyboard.press(activation);
    }

    await expectReactionCycle(page, activation);
    errors.assertClean();
  });
}

test("AC-3: Touch tap makes the mascot surprised, then it returns to idle after ~900 ms", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  const errors = attachErrorCollectors(page);
  await page.goto("index.html");
  await expectIdle(page);
  await page.locator(MASCOT).tap();
  await expectReactionCycle(page, "touch tap");
  errors.assertClean();
  await context.close();
});

test("AC-3: Rapid repeated taps restart the reaction and never leave the mascot stuck in surprised", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  await page.goto("index.html");
  const mascot = page.locator(MASCOT);
  await expectIdle(page);

  // Five taps ~150 ms apart; the timer should restart on each tap.
  for (let i = 0; i < 5; i++) {
    await mascot.click();
    await expect(mascot).toHaveAttribute("data-mood", "surprised");
    await page.waitForTimeout(150);
  }
  // Mix in keyboard activations too.
  await mascot.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expectSurprised(page);

  // Still surprised shortly after the last activation (timer restarted, not expired from the first tap).
  await page.waitForTimeout(400);
  await expect(mascot, "rapid taps: still surprised ~400 ms after last activation").toHaveAttribute("data-mood", "surprised");

  await expect(mascot, "rapid taps: returns to idle, not stuck").toHaveAttribute("data-mood", "idle", { timeout: REACT_MS + 1500 });
  await expectIdle(page);

  // Stays idle afterwards (no stray timer flipping it back).
  await page.waitForTimeout(1200);
  await expectIdle(page);

  // Can react again after the rapid sequence.
  await mascot.click();
  await expectReactionCycle(page, "tap after rapid sequence");
  errors.assertClean();
});

test("AC-4: prefers-reduced-motion disables the continuous idle animation, but activation still swaps surprised -> idle", async ({ browser }) => {
  // Baseline: without reduced motion the idle mascot (or its image) has a continuous animation.
  const normalContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const normalPage = await normalContext.newPage();
  await normalPage.goto("index.html");
  await expectIdle(normalPage);
  const normalAnims = await animationInfo(normalPage);
  // Guard against a vacuous check: without reduced motion there is a continuous idle animation to disable.
  expect(
    normalAnims.some((a) => a.name !== "none" && a.iterations === "infinite"),
    `baseline idle animation without reduced motion: ${JSON.stringify(normalAnims)}`
  ).toBe(true);
  await normalContext.close();

  const rmContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const rmPage = await rmContext.newPage();
  const errors = attachErrorCollectors(rmPage);
  await rmPage.goto("index.html");
  const mascot = rmPage.locator(MASCOT);
  await expect(mascot).toBeVisible();
  await expectIdle(rmPage);
  expect(await rmPage.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);

  const rmAnims = await animationInfo(rmPage);
  for (const a of rmAnims) {
    expect(a.name, `reduced motion: animation on ${a.what}`).toBe("none");
  }

  // Click still swaps to surprised and back to idle.
  await mascot.click();
  await expectSurprised(rmPage);
  const reactingAnims = await animationInfo(rmPage);
  for (const a of reactingAnims) {
    expect(a.name, `reduced motion: reaction animation on ${a.what}`).toBe("none");
  }
  await expect(mascot).toHaveAttribute("data-mood", "idle", { timeout: REACT_MS + 1500 });
  await expectIdle(rmPage);

  errors.assertClean();
  await rmContext.close();
});

async function animationInfo(page) {
  return page.locator(MASCOT).evaluate((el) => {
    const out = [];
    const describe = (node, label) => {
      for (const pseudo of [null, "::before", "::after"]) {
        const cs = getComputedStyle(node, pseudo);
        if (pseudo && (cs.content === "none" || cs.content === "normal") && cs.animationName === "none") continue;
        out.push({ what: label + (pseudo || ""), name: cs.animationName, iterations: cs.animationIterationCount });
      }
    };
    describe(el, "mascot");
    el.querySelectorAll("*").forEach((child, i) => describe(child, `child${i}:${child.tagName.toLowerCase()}`));
    return out;
  });
}

for (const vp of [
  { width: 1440, height: 900, name: "desktop" },
  { width: 1024, height: 768, name: "tablet" },
  { width: 390, height: 844, name: "mobile" }
]) {
  test(`AC-5: ${vp.name} ${vp.width}x${vp.height}: mascot in viewport, no horizontal overflow, Play CTA unobstructed and navigates to game.html`, async ({ page }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("index.html");

    const mascot = page.locator(MASCOT);
    await expect(mascot).toBeVisible();
    await expectIdle(page);

    const box = await mascot.boundingBox();
    expect(box, "mascot bounding box").not.toBeNull();
    expect(box.x, "mascot left edge in viewport").toBeGreaterThanOrEqual(0);
    expect(box.y, "mascot top edge in viewport").toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, "mascot right edge in viewport").toBeLessThanOrEqual(vp.width);
    expect(box.y + box.height, "mascot bottom edge in viewport").toBeLessThanOrEqual(vp.height);

    const overflow = await page.evaluate(() => ({
      docScroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      inner: window.innerWidth
    }));
    expect(overflow.docScroll, "document scrollWidth <= innerWidth").toBeLessThanOrEqual(overflow.inner);
    expect(overflow.bodyScroll, "body scrollWidth <= innerWidth").toBeLessThanOrEqual(overflow.inner);

    // Play CTA visible and not covered by the mascot: the topmost element at several points of the CTA
    // belongs to the CTA, and the two boxes do not overlap.
    const play = page.locator("#playButton");
    await expect(play).toBeVisible();
    await play.scrollIntoViewIfNeeded();
    const playBox = await play.boundingBox();
    const mascotBox = await mascot.boundingBox();
    const overlap =
      mascotBox.x < playBox.x + playBox.width &&
      mascotBox.x + mascotBox.width > playBox.x &&
      mascotBox.y < playBox.y + playBox.height &&
      mascotBox.y + mascotBox.height > playBox.y;
    expect(overlap, "mascot box overlaps Play CTA box").toBe(false);

    const covered = await page.evaluate(() => {
      const btn = document.querySelector("#playButton");
      const r = btn.getBoundingClientRect();
      const pts = [
        [0.5, 0.5],
        [0.15, 0.5],
        [0.85, 0.5],
        [0.5, 0.2],
        [0.5, 0.8]
      ];
      return pts
        .map(([fx, fy]) => {
          const el = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
          return el && (el === btn || btn.contains(el)) ? null : `${fx},${fy}: ${el ? el.tagName + (el.id ? "#" + el.id : "") + "." + el.className : "none"}`;
        })
        .filter(Boolean);
    });
    expect(covered, "points on the Play CTA covered by another element").toEqual([]);

    await play.click();
    await page.waitForURL(/game\.html/);
    expect(page.url()).toContain("game.html");
    errors.assertClean();
  });
}
