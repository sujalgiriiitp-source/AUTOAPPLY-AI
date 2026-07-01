"""
AutoApply AI — DOM Analyzer
Extracts and analyzes form fields from page DOM using LLM
"""

import json
import re
import os
from typing import Optional

import anthropic
import openai

from prompts.field_detection import get_field_detection_prompt


class DOMAnalyzer:
    """Analyzes web page DOM to identify form fields using LLM"""

    def __init__(self):
        self.anthropic_key = os.getenv("ANTHROPIC_API_KEY", "")
        self.openai_key = os.getenv("OPENAI_API_KEY", "")

        if self.anthropic_key:
            self.anthropic_client = anthropic.Anthropic(api_key=self.anthropic_key)
        else:
            self.anthropic_client = None

        if self.openai_key:
            self.openai_client = openai.OpenAI(api_key=self.openai_key)
        else:
            self.openai_client = None

    async def analyze_fields(
        self,
        accessibility_tree: dict,
        input_elements: list
    ) -> dict:
        """
        Use LLM to analyze form fields from accessibility tree + input data.
        Falls back from Claude → GPT-4o → rule-based extraction.
        """
        tree_str = json.dumps(accessibility_tree, ensure_ascii=False, default=str)
        inputs_str = json.dumps(input_elements, ensure_ascii=False, default=str)

        prompt = get_field_detection_prompt(tree_str, inputs_str)

        # Try Claude first
        if self.anthropic_client:
            try:
                return await self._analyze_with_claude(prompt)
            except Exception as e:
                print(f"Claude analysis failed: {e}")

        # Fallback to GPT-4o
        if self.openai_client:
            try:
                return await self._analyze_with_openai(prompt)
            except Exception as e:
                print(f"OpenAI analysis failed: {e}")

        # Final fallback: rule-based extraction from input elements
        return self._rule_based_extraction(input_elements)

    async def _analyze_with_claude(self, prompt: dict) -> dict:
        """Analyze fields using Claude API"""
        response = self.anthropic_client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=3000,
            system=prompt["system"],
            messages=[{"role": "user", "content": prompt["user"]}]
        )

        raw_text = response.content[0].text
        return self._parse_json_response(raw_text)

    async def _analyze_with_openai(self, prompt: dict) -> dict:
        """Analyze fields using OpenAI GPT-4o"""
        response = self.openai_client.chat.completions.create(
            model="gpt-4o",
            max_tokens=3000,
            messages=[
                {"role": "system", "content": prompt["system"]},
                {"role": "user", "content": prompt["user"]}
            ],
            response_format={"type": "json_object"}
        )

        raw_text = response.choices[0].message.content
        return self._parse_json_response(raw_text)

    def _rule_based_extraction(self, input_elements: list) -> dict:
        """Fallback: extract fields directly from DOM input elements"""
        fields = []
        for el in input_elements:
            # Normalize type: DOM gives "select-one" for <select>, but we need "select"
            tag = el.get("tag", "input")
            if tag == "select":
                field_type = "select"
            elif tag == "textarea":
                field_type = "textarea"
            else:
                field_type = el.get("type", "text")

            fields.append({
                "index": el.get("index", 0),
                "selector": f'#{el["id"]}' if el.get("id") else
                            f'[name="{el["name"]}"]' if el.get("name") else
                            f'{el["tag"]}:nth-of-type({el["index"] + 1})',
                "label": el.get("label", f"Field {el.get('index', 0)}"),
                "type": field_type,
                "required": el.get("required", False),
                "options": [o.get("text", o.get("value", "")) for o in el.get("options", [])],
                "current_value": el.get("value", ""),
                "group": self._guess_group(el.get("label", ""), el.get("name", "")),
            })

        return {
            "page_title": "Unknown",
            "form_purpose": "unknown",
            "total_fields": len(fields),
            "fields": fields,
        }

    def _guess_group(self, label: str, name: str) -> str:
        """Guess the field group from label/name"""
        text = (label + " " + name).lower()
        if any(w in text for w in ["name", "dob", "gender", "category", "religion", "नाम", "जन्म"]):
            return "personal"
        if any(w in text for w in ["address", "state", "district", "pin", "पता", "जिला"]):
            return "address"
        if any(w in text for w in ["school", "college", "university", "marks", "percentage", "विद्यालय"]):
            return "education"
        if any(w in text for w in ["bank", "ifsc", "account", "बैंक"]):
            return "bank"
        if any(w in text for w in ["upload", "photo", "document", "file", "certificate"]):
            return "documents"
        return "other"

    def _parse_json_response(self, raw_text: str) -> dict:
        """Extract JSON from LLM response, handling markdown code blocks"""
        # Try direct parse
        try:
            return json.loads(raw_text)
        except json.JSONDecodeError:
            pass

        # Try extracting from code block
        code_match = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', raw_text, re.DOTALL)
        if code_match:
            try:
                return json.loads(code_match.group(1))
            except json.JSONDecodeError:
                pass

        # Try finding JSON object
        json_match = re.search(r'\{.*\}', raw_text, re.DOTALL)
        if json_match:
            try:
                return json.loads(json_match.group())
            except json.JSONDecodeError:
                pass

        raise ValueError(f"Could not parse LLM response as JSON: {raw_text[:200]}")


# Singleton
analyzer = DOMAnalyzer()
