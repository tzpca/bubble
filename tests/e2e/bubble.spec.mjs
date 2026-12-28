import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

function attachErrorCollectors(page, allowAudioAbort = false) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const thirdPartyUrls = [];
  let pageOrigin = null;

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      if (allowAudioAbort && msg.text().includes("ERR_FAILED")) return;
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("response", (res) => {
    const url = res.url();
    if (!url.startsWith("http")) return;
    const u = new URL(url);
    if (!pageOrigin) pageOrigin = u.origin;
    if (u.origin !== pageOrigin) {
      thirdPartyUrls.push(url);
    }
    if (res.status() >= 400) {
      if (allowAudioAbort && url.includes("assets/audio/")) return;
      failedRequests.push(`${res.status()} ${url}`);
    }
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (req.failure()?.errorText === "net::ERR_ABORTED") return;
    if (allowAudioAbort && url.includes("assets/audio/")) return;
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

async function stubSpeech(page) {
  await page.addInitScript(() => {
    window.__spoken = [];
    window.__cancelled = 0;
    const synth = {
      getVoices: () => [{ lang: "en-US", name: "Test English" }],
      cancel: () => {
        window.__cancelled += 1;
      },
      speak: (utt) => {
        window.__spoken.push(utt.text);
        if (typeof utt.onend === "function") {
          setTimeout(() => utt.onend(), 10);
        }
      }
    };
    Object.defineProperty(window, "speechSynthesis", {
      value: synth,
      configurable: true
    });
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
        this.lang = "en-US";
        this.rate = 1;
        this.pitch = 1;
      }
    };
  });
}

test("Step 1 & 2 & 3: Hub load, self-hosted fonts, default Ages 5-6 whole words, interactions (AC-1..AC-9, AC-40, AC-44)", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html");

  // Logo & title
  await expect(page.locator(".brand-logo img")).toBeVisible();
  await expect(page.locator(".brand-logo img")).toHaveAttribute("src", "assets/img/project-bubble-logo.svg");

  // Default Ages 5-6 active, whole words CAT, SUN, DOG (AC-4)
  await expect(page.locator('.age-btn[data-age="5-6"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#heroBadgeText")).toContainText("First Words");
  await expect(page.locator("#heroBadgeText")).toContainText("5–6");
  await expect(page.locator("#bubble-content-0")).toContainText("CAT");
  await expect(page.locator("#bubble-content-1")).toContainText("SUN");
  await expect(page.locator("#bubble-content-2")).toContainText("DOG");

  // Age 1-2 and 3-4 preview + coming soon (AC-5)
  await page.click('.age-btn[data-age="3-4"]');
  await expect(page.locator("#bubble-content-0")).toContainText("A");
  await expect(page.locator("#playButton")).toHaveClass(/is-coming-soon/);
  await page.click("#playButton");
  await expect(page.locator("#playToast")).toContainText("coming soon");
  expect(page.url()).toContain("index.html");

  await page.click('.age-btn[data-age="1-2"]');
  await expect(page.locator("#heroBadgeText")).toContainText("Soon");

  await page.click('.age-btn[data-age="5-6"]');
  await expect(page.locator("#playButton")).not.toHaveClass(/is-coming-soon/);
  await expect(page.locator("#playButton")).toHaveAttribute("href", "game.html");

  // Upcoming "Soon" cards wiggle & toast without navigating (AC-7)
  const soonCard = page.locator('.soon-card[data-game="Feed the Critter"]');
  await soonCard.click();
  await expect(soonCard).toHaveClass(/wiggle/);
  await expect(page.locator("#playToast")).toContainText("Feed the Critter — Coming soon!");
  expect(page.url()).toContain("index.html");

  // Sound toggle persists across reload (AC-8)
  const soundBtn = page.locator("#soundToggle");
  await expect(soundBtn).toHaveAttribute("aria-pressed", "true");
  await soundBtn.click();
  await expect(soundBtn).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#soundLabel")).toHaveText("Sound Off");
  await page.reload();
  await expect(page.locator("#soundToggle")).toHaveAttribute("aria-pressed", "false");
  // Restore sound on
  await page.click("#soundToggle");
  await expect(page.locator("#soundToggle")).toHaveAttribute("aria-pressed", "true");

  // Customize button opens dialog and saves settings for next game start (AC-9)
  await page.click("#customizeButton");
  await expect(page.locator("#configDialog")).toBeVisible();
  await page.click('button[data-group="theme"][data-value="scare-monsters"]');
  await page.click("#configDoneBtn");
  await expect(page.locator("#configDialog")).toBeHidden();

  // PLAY navigates to game.html with saved settings (AC-6, AC-9)
  await page.click("#playButton");
  await page.waitForURL(/game.html/);
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-theme-id", "scare-monsters");
  errors.assertClean();
});

test("Step 4: Settings matrix, defaults, persistence, reset, URL overrides, Randomize 20x, Theme Random (AC-10..AC-15)", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  await page.goto("game.html");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // AC-11 defaults
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-theme-id", "pop-bubbles");
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-bg-id", "sunlit-meadow");
  await expect(page.locator(".game-element")).toHaveCount(5);
  await expect(page.locator(".hud-progress-text")).toHaveText("0 / 8");

  // Open settings panel & check all controls exist (AC-10)
  await page.click("#settingsBtn");
  await expect(page.locator("#configDialog")).toBeVisible();
  await expect(page.locator('button[data-group="theme"]')).toHaveCount(4);
  await expect(page.locator('button[data-group="background"]')).toHaveCount(7);
  await expect(page.locator('button[data-group="speed"]')).toHaveCount(3);
  await expect(page.locator('button[data-group="deck"]')).toHaveCount(6);
  await expect(page.locator('button[data-group="promptMode"]')).toHaveCount(3);
  await expect(page.locator('button[data-group="roundLength"]')).toHaveCount(4);

  // Persist & Reset (AC-12)
  await page.click('button[data-group="deck"][data-value="colors"]');
  await page.click("#countPlusBtn");
  await page.click("#configDoneBtn");
  await page.reload();
  await expect(page.locator(".game-element")).toHaveCount(6);

  const storedRaw = await page.evaluate(() => localStorage.getItem("bubble.settings.v1"));
  expect(storedRaw).toBeTruthy();
  const stored = JSON.parse(storedRaw);
  expect(stored.deck).toBe("colors");
  expect(stored.count).toBe(6);

  await page.click("#settingsBtn");
  await page.click("#resetDefaultsBtn");
  await page.click("#configDoneBtn");
  await expect(page.locator(".game-element")).toHaveCount(5);
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-theme-id", "pop-bubbles");

  // Randomize 20x produces varied values (AC-14)
  await page.click("#settingsBtn");
  const seen = { theme: new Set(), bg: new Set(), speed: new Set(), count: new Set(), deck: new Set(), round: new Set() };
  for (let i = 0; i < 20; i++) {
    await page.click("#randomizeBtn");
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem("bubble.settings.v1")));
    seen.theme.add(s.theme);
    seen.bg.add(s.background);
    seen.speed.add(s.speed);
    seen.count.add(s.count);
    seen.deck.add(s.deck);
    seen.round.add(String(s.roundLength));
  }
  expect(seen.theme.size).toBeGreaterThan(1);
  expect(seen.bg.size).toBeGreaterThan(1);
  expect(seen.speed.size).toBeGreaterThan(1);
  expect(seen.count.size).toBeGreaterThan(1);
  expect(seen.deck.size).toBeGreaterThan(1);
  expect(seen.round.size).toBeGreaterThan(1);
  await page.click("#resetDefaultsBtn");
  await page.click("#configDoneBtn");

  // URL overrides (AC-13)
  await page.goto("game.html?theme=scare-monsters&deck=colors&count=7&bg=starry-space&speed=fast&round=5&seed=11");
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-theme-id", "scare-monsters");
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-bg-id", "starry-space");
  await expect(page.locator(".game-element")).toHaveCount(7);
  await expect(page.locator(".hud-progress-text")).toHaveText("0 / 5");

  // Theme = Random across seeds picks >= 2 themes (AC-15)
  const randomThemes = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    await page.goto(`game.html?theme=random&seed=${seed}`);
    const tid = await page.locator("#gameRoot").getAttribute("data-theme-id");
    randomThemes.add(tid);
  }
  expect(randomThemes.size).toBeGreaterThanOrEqual(2);
  errors.assertClean();
});

test("Step 5 & 6: Distinct themes, motion patterns, hit effects, SFX keys, backgrounds (AC-16..AC-21)", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  const expected = [
    { id: "pop-bubbles", defaultBg: "sunlit-meadow", sfx: "hit-bubble", fxPart: "pop-burst" },
    { id: "squish-mosquitos", defaultBg: "twilight-pond", sfx: "hit-mosquito", fxPart: "splat" },
    { id: "scare-monsters", defaultBg: "cozy-castle", sfx: "hit-monster", fxPart: "poof-cloud" }
  ];

  const fxSeen = new Set();
  const sfxSeen = new Set();

  for (const cfg of expected) {
    await page.goto(`game.html?theme=${cfg.id}&bg=theme&seed=42`);
    await expect(page.locator("#gameRoot")).toHaveAttribute("data-theme-id", cfg.id);
    await expect(page.locator("#gameRoot")).toHaveAttribute("data-bg-id", cfg.defaultBg);

    // Sample motion over 600ms (AC-17)
    const before = await page.locator(".game-element").first().boundingBox();
    await page.waitForTimeout(600);
    const after = await page.locator(".game-element").first().boundingBox();
    expect(before && after).toBeTruthy();
    const moved = Math.hypot(after.x - before.x, after.y - before.y);
    expect(moved).toBeGreaterThan(2);

    // Correct tap -> hit effect, SFX key, star awarded, target changes (AC-18, AC-19)
    const prevTarget = await page.locator("#promptBanner").getAttribute("data-target-word");
    const targetBtn = page.locator(`.game-element[aria-label="${prevTarget}"]`).first();
    await targetBtn.click({ force: true });

    const fxNode = page.locator(".hit-effect-node").first();
    await expect(fxNode).toBeVisible();
    const sfxKey = await fxNode.getAttribute("data-sfx");
    const fxSrc = await fxNode.getAttribute("data-fx");
    expect(sfxKey).toBe(cfg.sfx);
    expect(fxSrc).toContain(cfg.fxPart);
    sfxSeen.add(sfxKey);
    fxSeen.add(fxSrc);

    await expect(page.locator(".hud-progress")).toHaveAttribute("data-stars", "1");
    const nextTarget = await page.locator("#promptBanner").getAttribute("data-target-word");
    expect(nextTarget).not.toBe(prevTarget);
  }

  expect(sfxSeen.size).toBe(3);
  expect(fxSeen.size).toBe(3);

  // Cross-pairing backgrounds (AC-21)
  await page.goto("game.html?theme=pop-bubbles&bg=starry-space");
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-bg-id", "starry-space");
  await page.goto("game.html?theme=scare-monsters&bg=underwater-ocean");
  await expect(page.locator("#gameRoot")).toHaveAttribute("data-bg-id", "underwater-ocean");

  const randBgs = new Set();
  for (let seed = 1; seed <= 10; seed++) {
    await page.goto(`game.html?theme=pop-bubbles&bg=random&seed=${seed}`);
    randBgs.add(await page.locator("#gameRoot").getAttribute("data-bg-id"));
  }
  expect(randBgs.size).toBeGreaterThanOrEqual(2);
  errors.assertClean();
});

test("Step 7: Speed monotonic Slow < Medium < Fast & exact element counts 3, 5, 10 (AC-22, AC-23)", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  const speeds = {};
  for (const sp of ["slow", "medium", "fast"]) {
    await page.goto(`game.html?theme=pop-bubbles&speed=${sp}&count=5&seed=100`);
    await page.waitForTimeout(120);
    const p1 = await page.locator(".game-element").first().boundingBox();
    await page.waitForTimeout(700);
    const p2 = await page.locator(".game-element").first().boundingBox();
    speeds[sp] = Math.abs(p1.y - p2.y);
  }
  expect(speeds.slow).toBeLessThan(speeds.medium);
  expect(speeds.medium).toBeLessThan(speeds.fast);

  for (const c of [3, 5, 10]) {
    await page.goto(`game.html?count=${c}&seed=5`);
    await expect(page.locator(".game-element")).toHaveCount(c);
  }
  errors.assertClean();
});

test("Step 8 & 9: Decks, prompt modes, speech synthesis, wrong tap wobble/hint, fairness (AC-24..AC-30)", async ({ page }) => {
  await stubSpeech(page);
  const errors = attachErrorCollectors(page);

  // Check decks & 3-6 uppercase whole words (AC-24)
  for (const deckId of ["cvc", "sight", "animals", "colors", "nature", "mixed"]) {
    await page.goto(`game.html?deck=${deckId}&count=6&seed=9`);
    const words = await page.locator(".game-element").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
    expect(words.length).toBe(6);
    for (const w of words) {
      expect(w).toMatch(/^[A-Z]{3,6}$/);
    }
  }

  // Show + Speak (AC-25) & Replay (AC-28)
  await page.goto("game.html?prompt=show-speak&voice=1&seed=12");
  const target1 = await page.locator("#promptBanner").getAttribute("data-target-word");
  await expect(page.locator(".prompt-word")).toHaveText(target1);
  let spoken = await page.evaluate(() => window.__spoken.slice());
  expect(spoken.length).toBeGreaterThanOrEqual(1);
  expect(spoken[0].toLowerCase()).toBe(target1.toLowerCase());

  await page.click("#replayBtn");
  spoken = await page.evaluate(() => window.__spoken.slice());
  expect(spoken.length).toBeGreaterThanOrEqual(2);

  // Speak Only (AC-26)
  await page.goto("game.html?prompt=speak-only&voice=1&seed=12");
  await expect(page.locator(".prompt-word")).toHaveText("Listen!");
  spoken = await page.evaluate(() => window.__spoken.slice());
  expect(spoken.length).toBeGreaterThanOrEqual(1);

  // Show Only (AC-27) — does not auto-speak, replay still speaks
  await page.goto("game.html?prompt=show-only&voice=1&seed=12");
  const target3 = await page.locator("#promptBanner").getAttribute("data-target-word");
  await expect(page.locator(".prompt-word")).toHaveText(target3);
  spoken = await page.evaluate(() => window.__spoken.slice());
  expect(spoken.length).toBe(0);
  await page.click("#replayBtn");
  spoken = await page.evaluate(() => window.__spoken.slice());
  expect(spoken.length).toBe(1);

  // Wrong tap: stars unchanged, wobble class, hint spoken (AC-29)
  await page.goto("game.html?prompt=show-speak&voice=1&count=5&seed=21");
  const curTarget = await page.locator("#promptBanner").getAttribute("data-target-word");
  const wrongEl = page.locator(`.game-element:not([aria-label="${curTarget}"])`).first();
  const wrongWord = await wrongEl.getAttribute("aria-label");
  await wrongEl.click({ force: true });
  await expect(page.locator(".hud-progress")).toHaveAttribute("data-stars", "0");
  await expect(wrongEl).toHaveClass(/is-wrong/);
  await page.waitForTimeout(100);
  spoken = await page.evaluate(() => window.__spoken.slice());
  expect(spoken.some((s) => s.toLowerCase().includes(wrongWord.toLowerCase()) && s.toLowerCase().includes(curTarget.toLowerCase()))).toBe(true);

  // Fairness: target word present over polling interval (AC-30)
  for (const themeId of ["pop-bubbles", "squish-mosquitos", "scare-monsters"]) {
    await page.goto(`game.html?theme=${themeId}&count=3&seed=77`);
    await expect(page.locator("#promptBanner")).toHaveAttribute("data-target-word", /^[A-Z]{3,6}$/);
    for (let i = 0; i < 8; i++) {
      const t = await page.locator("#promptBanner").getAttribute("data-target-word");
      const count = await page.locator(`.game-element[aria-label="${t}"]`).count();
      expect(count).toBeGreaterThanOrEqual(1);
      await page.waitForTimeout(250);
    }
  }
  errors.assertClean();
});

test("Step 10, 11, 12, 13: Legibility >=96px, rounds & celebration, Endless, audio fallback, Pause, reduced motion (AC-31..AC-38)", async ({ browser }) => {
  // Touch context for AC-37
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    reducedMotion: "no-preference"
  });
  const page = await context.newPage();
  const errors = attachErrorCollectors(page, true);

  // Block one audio file to verify synth fallback produces zero errors (AC-35)
  await page.route("**/assets/audio/sfx-bubble-pop.mp3", (route) => route.abort());

  // Complete a 5-match round on Colors deck (6-letter words) & check hit boxes >= 96px (AC-31, AC-32)
  await page.goto("game.html?theme=pop-bubbles&deck=colors&round=5&count=5&seed=31");
  const boxes = await page.locator(".game-element").evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { w: r.width, h: r.height };
    })
  );
  for (const b of boxes) {
    expect(b.w).toBeGreaterThanOrEqual(96);
    expect(b.h).toBeGreaterThanOrEqual(96);
  }

  for (let m = 0; m < 5; m++) {
    const t = await page.locator("#promptBanner").getAttribute("data-target-word");
    await page.locator(`.game-element[aria-label="${t}"]`).first().tap({ force: true });
    await page.waitForTimeout(120);
  }

  await expect(page.locator("#celebrationOverlay")).toBeVisible();
  await expect(page.locator("#celebrationHeading")).toHaveText("Great job!");

  // Randomize Theme switches to a different theme (AC-33)
  await page.click("#randomizeThemeBtn");
  await expect(page.locator("#celebrationOverlay")).toBeHidden();
  const newTheme = await page.locator("#gameRoot").getAttribute("data-theme-id");
  expect(newTheme).not.toBe("pop-bubbles");

  // Pause stops motion, Keep Playing resumes (AC-36)
  await page.click("#pauseBtn");
  await expect(page.locator("#pauseOverlay")).toBeVisible();
  const paused1 = await page.locator(".game-element").first().boundingBox();
  await page.waitForTimeout(350);
  const paused2 = await page.locator(".game-element").first().boundingBox();
  expect(Math.hypot(paused2.x - paused1.x, paused2.y - paused1.y)).toBeLessThan(0.5);
  await page.click("#keepPlayingBtn");
  await expect(page.locator("#pauseOverlay")).toBeHidden();

  // Endless mode shows Finish button -> Celebration (AC-32)
  await page.goto("game.html?round=endless&seed=4");
  await expect(page.locator("#finishBtn")).toBeVisible();
  await page.click("#finishBtn");
  await expect(page.locator("#celebrationOverlay")).toBeVisible();
  await page.click("#celebrationHomeLink");
  await page.waitForURL(/index.html/);

  errors.assertClean();
  await context.close();

  // Reduced motion check (AC-38)
  const rmContext = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    reducedMotion: "reduce"
  });
  const rmPage = await rmContext.newPage();
  const rmErrors = attachErrorCollectors(rmPage);
  await rmPage.goto("index.html");
  const animName = await rmPage.locator(".ambient-bubble").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(animName).toBe("none");
  await rmPage.goto("game.html?theme=pop-bubbles&speed=medium&seed=100");
  await expect(rmPage.locator(".game-element")).toHaveCount(5);
  rmErrors.assertClean();
  await rmContext.close();
});

test("Step 14: Responsive zero horizontal overflow across all 5 viewports on hub & game (AC-39)", async ({ page }) => {
  const errors = attachErrorCollectors(page);
  const viewports = [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 844, height: 390 }
  ];

  for (const vp of viewports) {
    await page.setViewportSize(vp);
    await page.goto("index.html");
    const hubOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hubOverflow, `Hub horizontal overflow at ${vp.width}x${vp.height}`).toBe(false);

    await page.goto("game.html?seed=5");
    const gameOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(gameOverflow, `Game horizontal overflow at ${vp.width}x${vp.height}`).toBe(false);
    await expect(page.locator("#promptBanner")).toBeVisible();
  }
  errors.assertClean();
});

test("Step 15: Static safety, noindex, .nojekyll, relative paths, CREDITS.md, data-driven engine (AC-41..AC-43)", async () => {
  const root = process.cwd();
  expect(fs.existsSync(path.join(root, ".nojekyll"))).toBe(true);
  expect(fs.existsSync(path.join(root, "CREDITS.md"))).toBe(true);

  const forbidden = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
  for (const f of ["index.html", "game.html", "js/hub.js"]) {
    const text = fs.readFileSync(path.join(root, f), "utf8");
    expect(forbidden.test(text), `Forbidden sink in ${f}`).toBe(false);
  }
  for (const f of ["index.html", "game.html"]) {
    const text = fs.readFileSync(path.join(root, f), "utf8");
    expect(text).toContain('content="noindex, nofollow"');
  }
  // Engine modules do not hard-code theme IDs (AC-43)
  const engineDir = path.join(root, "js/engine");
  for (const name of fs.readdirSync(engineDir)) {
    const full = path.join(engineDir, name);
    if (!fs.statSync(full).isFile()) continue;
    const text = fs.readFileSync(full, "utf8");
    expect(text).not.toContain("pop-bubbles");
    expect(text).not.toContain("squish-mosquitos");
    expect(text).not.toContain("scare-monsters");
  }
});
