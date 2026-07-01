"""
AutoApply AI — Form Filler
Uses Playwright to fill form fields based on matched profile data
"""

import asyncio
from datetime import datetime
from typing import Optional
from playwright.async_api import Page


class FormFiller:
    """Fills web forms using Playwright based on LLM-matched field mappings"""

    # Highlight style for filled fields
    HIGHLIGHT_STYLE = """
        el.style.border = '2px solid #00E5A0';
        el.style.backgroundColor = 'rgba(0, 229, 160, 0.08)';
        el.style.boxShadow = '0 0 8px rgba(0, 229, 160, 0.3)';
        el.style.transition = 'all 0.3s ease';
    """

    async def fill_form(
        self,
        page: Page,
        mappings: list,
        input_elements: list,
        human_delay: float = 0.25
    ) -> dict:
        """
        Fill form fields using Playwright actions.
        Returns dict of filled_fields and failed_fields.
        """
        filled = []
        failed = []

        for mapping in mappings:
            confidence = mapping.get("confidence", 0)
            if confidence < 0.6:
                failed.append({
                    "label": mapping.get("field_label", ""),
                    "reason": f"Low confidence ({confidence})",
                })
                continue

            try:
                success = await self._fill_single_field(
                    page=page,
                    mapping=mapping,
                    input_elements=input_elements,
                )

                if success:
                    filled.append({
                        "label": mapping.get("field_label", ""),
                        "value": mapping.get("value", ""),
                        "confidence": confidence,
                        "profile_key": mapping.get("profile_key", ""),
                    })
                else:
                    failed.append({
                        "label": mapping.get("field_label", ""),
                        "reason": "Could not locate element",
                    })

                # Human-like delay between fields
                await asyncio.sleep(human_delay)

            except Exception as e:
                failed.append({
                    "label": mapping.get("field_label", ""),
                    "reason": str(e)[:100],
                })

        return {"filled": filled, "failed": failed}

    async def _fill_single_field(
        self,
        page: Page,
        mapping: dict,
        input_elements: list,
    ) -> bool:
        """Fill a single form field"""
        value = str(mapping.get("value", ""))
        field_type = mapping.get("field_type", "text")
        field_index = mapping.get("field_index", -1)
        selector = mapping.get("field_selector", "")

        # Find the element using multiple strategies
        el = await self._find_element(page, mapping, input_elements, field_index)
        if not el:
            return False

        # Verify element exists and is visible
        if await el.count() == 0:
            return False

        try:
            is_visible = await el.is_visible()
            if not is_visible:
                return False
        except Exception:
            pass

        # Fill based on type
        try:
            if field_type == "select":
                await self._fill_select(el, value)
            elif field_type == "checkbox":
                await self._fill_checkbox(el, value)
            elif field_type == "radio":
                await self._fill_radio(page, mapping, value)
            elif field_type == "date":
                await self._fill_date(el, value)
            elif field_type == "file":
                return False  # Cannot auto-fill file uploads
            else:
                await self._fill_text(el, value)

            # Highlight the filled field
            try:
                await el.evaluate(f"el => {{ {self.HIGHLIGHT_STYLE} }}")
            except Exception:
                pass

            return True

        except Exception as e:
            print(f"Fill error for '{mapping.get('field_label', '')}': {e}")
            return False

    async def _find_element(self, page, mapping, input_elements, field_index):
        """Find form element using multiple strategies"""
        selector = mapping.get("field_selector", "")
        label = mapping.get("field_label", "")

        # Strategy 1: By selector from LLM
        if selector:
            try:
                el = page.locator(selector).first
                if await el.count() > 0:
                    return el
            except Exception:
                pass

        # Strategy 2: By input element index
        if 0 <= field_index < len(input_elements):
            inp = input_elements[field_index]
            if inp.get("id"):
                try:
                    el = page.locator(f'#{inp["id"]}').first
                    if await el.count() > 0:
                        return el
                except Exception:
                    pass
            if inp.get("name"):
                try:
                    el = page.locator(f'[name="{inp["name"]}"]').first
                    if await el.count() > 0:
                        return el
                except Exception:
                    pass

        # Strategy 3: By label text
        if label:
            try:
                el = page.get_by_label(label, exact=False).first
                if await el.count() > 0:
                    return el
            except Exception:
                pass

        # Strategy 4: By placeholder
        if label:
            try:
                el = page.get_by_placeholder(label, exact=False).first
                if await el.count() > 0:
                    return el
            except Exception:
                pass

        return None

    async def _fill_text(self, el, value: str):
        """Fill a text input field with human-like typing"""
        await el.click()
        await el.fill("")  # Clear first
        await asyncio.sleep(0.1)
        await el.fill(value)
        # Trigger events for React/Angular forms
        await el.dispatch_event("input")
        await el.dispatch_event("change")
        await el.dispatch_event("blur")

    async def _fill_select(self, el, value: str):
        """Fill a select dropdown"""
        # Try by label text first
        try:
            await el.select_option(label=value)
            return
        except Exception:
            pass

        # Try by value
        try:
            await el.select_option(value=value)
            return
        except Exception:
            pass

        # Try partial text match
        try:
            options = await el.evaluate("""el => {
                return Array.from(el.options).map(o => ({
                    value: o.value, text: o.text.trim()
                }));
            }""")
            value_lower = value.lower()
            for opt in options:
                if value_lower in opt["text"].lower() or opt["text"].lower() in value_lower:
                    await el.select_option(value=opt["value"])
                    return
        except Exception:
            pass

    async def _fill_checkbox(self, el, value: str):
        """Fill a checkbox"""
        should_check = value.lower() in ["true", "yes", "1", "on", "checked"]
        is_checked = await el.is_checked()
        if should_check and not is_checked:
            await el.check()
        elif not should_check and is_checked:
            await el.uncheck()

    async def _fill_radio(self, page, mapping: dict, value: str):
        """Fill a radio button group"""
        # Try to find radio by label
        try:
            radio = page.get_by_label(value, exact=False).first
            if await radio.count() > 0:
                await radio.click()
                return
        except Exception:
            pass

        # Try by value attribute
        name = mapping.get("field_selector", "").replace("[name=", "").replace('"]', '').replace('"', '')
        if name:
            try:
                radio = page.locator(f'input[name="{name}"][value="{value}"]').first
                if await radio.count() > 0:
                    await radio.click()
                    return
            except Exception:
                pass

    async def _fill_date(self, el, value: str):
        """Fill a date field, converting format if needed"""
        iso_date = self._parse_date_to_iso(value)
        await el.fill(iso_date)
        await el.dispatch_event("change")

    def _parse_date_to_iso(self, date_str: str) -> str:
        """Convert various date formats to YYYY-MM-DD for HTML date inputs"""
        formats = [
            "%d/%m/%Y", "%d-%m-%Y", "%Y-%m-%d",
            "%d %B %Y", "%B %d, %Y", "%d/%m/%y",
            "%d %b %Y", "%Y/%m/%d",
        ]
        for fmt in formats:
            try:
                return datetime.strptime(date_str.strip(), fmt).strftime("%Y-%m-%d")
            except ValueError:
                pass
        return date_str


# Singleton
filler = FormFiller()
