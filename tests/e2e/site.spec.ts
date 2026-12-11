import { expect, test, type Page } from "@playwright/test";

// One-page landing: the home page and the privacy policy the lead form links to.
const PAGES = ["", "/privacy"];
const ALL = ["ru", "uz"].flatMap((l) => PAGES.map((p) => `/${l}${p}`));

async function noHorizontalScroll(page: Page) {
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect(scroll, "page wider than viewport").toBeLessThanOrEqual(width);
}

test.describe("every page, every device", () => {
  for (const url of ALL) {
    test(`${url} renders without horizontal scroll`, async ({ page }) => {
      const res = await page.goto(url);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("lang", url.slice(1, 3));
      await noHorizontalScroll(page);
    });
  }
});

test.describe("SEO tags", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "SEO is device-independent"));

  for (const url of ALL) {
    test(`${url} has title, description, canonical, hreflang, OG`, async ({ page }) => {
      await page.goto(url);
      expect((await page.title()).length).toBeGreaterThan(10);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${url}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="uz"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(ld.map((j) => JSON.parse(j)["@type"])).toContain("Electrician");
    });
  }

  test("sitemap, robots, OG image", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap.match(/<url>/g)).toHaveLength(ALL.length);
    expect(sitemap).toContain('hreflang="uz"');
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain("Sitemap:");
    for (const l of ["ru", "uz"]) {
      const og = await request.get(`/${l}/opengraph-image`);
      expect(og.status()).toBe(200);
      expect(og.headers()["content-type"]).toBe("image/png");
    }
  });
});

test.describe("links and navigation", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "crawl once"));

  test("every internal link on every page resolves", async ({ page, request }) => {
    const hrefs = new Set<string>();
    for (const url of ALL) {
      await page.goto(url);
      for (const h of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) hrefs.add(h.split("#")[0]);
    }
    const broken: string[] = [];
    for (const h of hrefs) if ((await request.get(h)).status() !== 200) broken.push(h);
    expect(broken).toEqual([]);
    expect(hrefs.size).toBeGreaterThanOrEqual(4); // /ru, /uz and both privacy pages
  });

  test("root redirects by browser language, unknown pages are 404", async ({ request, browser }) => {
    const ru = await request.get("/", { maxRedirects: 0 });
    expect(ru.headers().location).toMatch(/\/ru$/);
    const uz = await request.get("/privacy", { maxRedirects: 0, headers: { "accept-language": "uz-UZ,uz;q=0.9" } });
    expect(uz.headers().location).toMatch(/\/uz\/privacy$/);
    expect((await request.get("/ru/no-such-page")).status()).toBe(404);
    expect((await request.get("/ru/services")).status()).toBe(404); // inner pages were removed
    const page = await browser.newPage();
    await page.goto("/uz/no-such-page");
    await expect(page.locator("h1")).toHaveText("Sahifa topilmadi");
    await page.close();
  });

  test("language switcher keeps the current page", async ({ page }) => {
    await page.goto("/ru/privacy");
    await page.getByRole("link", { name: "Oʻzbekcha versiya" }).click();
    await expect(page).toHaveURL(/\/uz\/privacy$/);
    await expect(page.locator("h1")).toContainText("Maxfiylik");
    await page.getByRole("link", { name: "Русская версия" }).first().click();
    await expect(page).toHaveURL(/\/ru\/privacy$/);
  });
});

test.describe("lead form", () => {
  test("shows localized validation errors", async ({ page }) => {
    await page.goto("/uz");
    await page.getByRole("button", { name: "Arizani yuborish" }).click();
    await expect(page.getByText("Ismni kiriting (2 dan 60 belgigacha)")).toBeVisible();
    await expect(page.getByText("Raqamni +998 (XX) XXX-XX-XX formatida kiriting")).toBeVisible();
    await expect(page.getByText("Maʼlumotlarni qayta ishlashga rozilik zarur")).toBeVisible();
  });

  for (const [locale, submit, success] of [
    ["ru", "Отправить заявку", "Заявка отправлена!"],
    ["uz", "Arizani yuborish", "Ariza yuborildi!"],
  ] as const) {
    test(`submits a lead (${locale})`, async ({ page }, info) => {
      // Each test is its own visitor, otherwise the 5-leads-per-hour IP limit (correctly) kicks in.
      await page.setExtraHTTPHeaders({ "x-real-ip": `198.51.100.${Math.floor(Math.random() * 250) + 1}` });
      await page.goto(`/${locale}`);
      const form = page.locator("#order form");
      await form.locator("input[autocomplete=name]").fill("E2E Test");
      const phone = form.locator("input[type=tel]");
      await phone.click();
      await phone.pressSequentially(`9${String(info.workerIndex).padStart(2, "0")}${Date.now().toString().slice(-6)}`);
      await expect(phone).toHaveValue(/^\+998 \(\d{2}\) \d{3}-\d{2}-\d{2}$/);
      await form.locator("select[name=service]").selectOption("diagnostika-elektriki");
      await form.locator("select[name=objectType]").selectOption("house");
      await form.locator("input[autocomplete=street-address]").fill("Chilonzor");
      await form.locator("textarea").fill(`E2E ${info.project.name}`);
      await form.locator("input[name=consent]").check();
      await page.waitForTimeout(2600); // anti-spam: humans need more than 2.5 s
      await form.getByRole("button", { name: submit }).click();
      await expect(page.getByRole("status")).toContainText(success);
    });
  }
});
