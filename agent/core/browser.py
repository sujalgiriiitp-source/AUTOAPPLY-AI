"""
AutoApply AI — Browser Manager
Manages Playwright browser instances with pooling for production use
"""

from playwright.async_api import async_playwright, Browser, BrowserContext, Page
from typing import Optional
import asyncio


class BrowserManager:
    """Manages headless browser instances for form automation"""

    def __init__(self):
        self._playwright = None
        self._browser: Optional[Browser] = None
        self._lock = asyncio.Lock()

    async def initialize(self):
        """Initialize Playwright and launch browser"""
        if self._browser is None:
            async with self._lock:
                if self._browser is None:
                    self._playwright = await async_playwright().start()
                    self._browser = await self._playwright.chromium.launch(
                        headless=True,
                        args=[
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                            "--disable-gpu",
                            "--disable-web-security",
                            "--disable-features=IsolateOrigins,site-per-process",
                        ]
                    )
        return self._browser

    async def create_context(self) -> BrowserContext:
        """Create a new browser context (isolated session)"""
        browser = await self.initialize()
        context = await browser.new_context(
            viewport={"width": 1280, "height": 900},
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            ),
            locale="en-IN",
            timezone_id="Asia/Kolkata",
            ignore_https_errors=True,
        )
        return context

    async def open_page(self, url: str, timeout: int = 30000) -> tuple:
        """
        Open a URL in a new page and wait for it to load.
        Returns (context, page) — caller must close context when done.
        """
        context = await self.create_context()
        page = await context.new_page()

        # Block unnecessary resources for speed
        await page.route(
            "**/*.{png,jpg,jpeg,gif,svg,ico,woff,woff2,ttf,eot}",
            lambda route: route.abort()
        )

        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=timeout)
            # Give JS time to render dynamic content
            await asyncio.sleep(2)
        except Exception as e:
            # Try again with longer timeout
            try:
                await page.goto(url, wait_until="load", timeout=timeout * 2)
                await asyncio.sleep(3)
            except Exception:
                raise Exception(f"Failed to load page: {url}. Error: {str(e)}")

        return context, page

    async def get_accessibility_snapshot(self, page: Page) -> dict:
        """Get the accessibility tree of the page"""
        try:
            snapshot = await page.accessibility.snapshot()
            return snapshot or {}
        except Exception:
            return {}

    async def get_input_elements(self, page: Page) -> list:
        """Extract all visible input elements with their metadata"""
        return await page.evaluate("""() => {
            const inputs = document.querySelectorAll(
                'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),' +
                'select, textarea'
            );
            return Array.from(inputs).map((el, idx) => {
                // Find label
                let label = '';
                if (el.id) {
                    const lbl = document.querySelector('label[for="' + el.id + '"]');
                    if (lbl) label = lbl.innerText.trim();
                }
                if (!label && el.closest('label')) {
                    label = el.closest('label').innerText.trim();
                }
                if (!label) label = el.getAttribute('aria-label') || '';
                if (!label) label = el.getAttribute('placeholder') || '';
                if (!label) label = el.name || el.id || 'Field_' + idx;

                // Check visibility
                const rect = el.getBoundingClientRect();
                const isVisible = rect.width > 0 && rect.height > 0 &&
                                  window.getComputedStyle(el).display !== 'none' &&
                                  window.getComputedStyle(el).visibility !== 'hidden';

                // Get options for select
                let options = [];
                if (el.tagName === 'SELECT') {
                    options = Array.from(el.options).map(o => ({
                        value: o.value,
                        text: o.text.trim(),
                        selected: o.selected
                    }));
                }

                // Get radio/checkbox group
                let groupOptions = [];
                if (el.type === 'radio' && el.name) {
                    const radios = document.querySelectorAll('input[name="' + el.name + '"]');
                    groupOptions = Array.from(radios).map(r => {
                        const rLabel = r.closest('label')
                            ? r.closest('label').innerText.trim()
                            : r.value;
                        return { value: r.value, text: rLabel, checked: r.checked };
                    });
                }

                return {
                    index: idx,
                    tag: el.tagName.toLowerCase(),
                    type: el.type || 'text',
                    name: el.name || '',
                    id: el.id || '',
                    label: label,
                    placeholder: el.placeholder || '',
                    required: el.required || false,
                    disabled: el.disabled || false,
                    readonly: el.readOnly || false,
                    options: options,
                    groupOptions: groupOptions,
                    value: el.value || '',
                    isVisible: isVisible,
                    maxLength: el.maxLength > 0 ? el.maxLength : null,
                    pattern: el.pattern || null,
                };
            }).filter(el => el.isVisible && !el.disabled && !el.readonly);
        }""")

    async def take_screenshot(self, page: Page, full_page: bool = True) -> bytes:
        """Capture a screenshot of the page"""
        return await page.screenshot(
            full_page=full_page,
            type="jpeg",
            quality=85
        )

    async def close(self):
        """Cleanup browser resources"""
        if self._browser:
            await self._browser.close()
        if self._playwright:
            await self._playwright.stop()


# Singleton instance
browser_manager = BrowserManager()
