"""
AutoApply AI — Profile Matcher
Matches detected form fields to user profile using LLM + semantic matching
"""

import json
import re
import os
from typing import Optional

import anthropic
import openai

from prompts.profile_matching import get_profile_matching_prompt
from field_variants import find_profile_key


class ProfileMatcher:
    """Matches form fields to user profile data using LLM + variants map"""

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

    async def match_fields(self, fields: list, user_profile: dict) -> dict:
        """
        Match detected form fields to user profile data.
        Uses LLM for intelligent matching, falls back to variant map.
        """
        profile_str = json.dumps(user_profile, ensure_ascii=False, default=str)
        fields_str = json.dumps(fields, ensure_ascii=False, default=str)

        prompt = get_profile_matching_prompt(profile_str, fields_str)

        # Try LLM matching
        if self.anthropic_client:
            try:
                return await self._match_with_claude(prompt)
            except Exception as e:
                print(f"Claude matching failed: {e}")

        if self.openai_client:
            try:
                return await self._match_with_openai(prompt)
            except Exception as e:
                print(f"OpenAI matching failed: {e}")

        # Fallback to rule-based matching
        return self._rule_based_matching(fields, user_profile)

    async def _match_with_claude(self, prompt: dict) -> dict:
        """Match using Claude API"""
        response = self.anthropic_client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=3000,
            system=prompt["system"],
            messages=[{"role": "user", "content": prompt["user"]}]
        )
        raw_text = response.content[0].text
        return self._parse_json_response(raw_text)

    async def _match_with_openai(self, prompt: dict) -> dict:
        """Match using OpenAI GPT-4o"""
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

    def _rule_based_matching(self, fields: list, user_profile: dict) -> dict:
        """Fallback: match fields using the variant map"""
        mappings = []
        unfillable = []

        # Flatten nested profile (education, address, etc.)
        flat_profile = self._flatten_profile(user_profile)

        for field in fields:
            label = field.get("label", "")
            field_type = field.get("type", "text")

            # Skip file uploads
            if field_type == "file":
                unfillable.append({
                    "field_index": field.get("index", 0),
                    "field_label": label,
                    "field_type": field_type,
                    "reason": "File upload requires manual action",
                    "suggestion": "Upload from your document vault"
                })
                continue

            # Try to find matching profile key
            profile_key, confidence = find_profile_key(label)

            if profile_key and profile_key in flat_profile and flat_profile[profile_key]:
                value = str(flat_profile[profile_key])

                # Handle select fields — try to match options
                if field_type == "select" and field.get("options"):
                    matched_option = self._match_select_option(
                        value, field["options"]
                    )
                    if matched_option:
                        value = matched_option
                    else:
                        unfillable.append({
                            "field_index": field.get("index", 0),
                            "field_label": label,
                            "field_type": field_type,
                            "reason": f"No matching option found for '{value}'",
                            "suggestion": "Please select manually"
                        })
                        continue

                mappings.append({
                    "field_index": field.get("index", 0),
                    "field_label": label,
                    "field_selector": field.get("selector", ""),
                    "field_type": field_type,
                    "profile_key": profile_key,
                    "value": value,
                    "confidence": round(confidence, 2),
                    "fill_method": "type" if field_type in ["text", "email", "tel", "number", "textarea", "date", "password"] else "select",
                    "notes": ""
                })
            else:
                unfillable.append({
                    "field_index": field.get("index", 0),
                    "field_label": label,
                    "field_type": field_type,
                    "reason": "No matching data in profile" if not profile_key else f"Profile key '{profile_key}' is empty",
                    "suggestion": "Please fill manually or update your profile"
                })

        total = len(fields)
        fillable = len(mappings)

        return {
            "mappings": mappings,
            "unfillable": unfillable,
            "fill_summary": {
                "total_fields": total,
                "fillable": fillable,
                "unfillable": len(unfillable),
                "estimated_percentage": round(fillable / total * 100) if total > 0 else 0
            }
        }

    def _flatten_profile(self, profile: dict) -> dict:
        """Flatten nested profile into single-level dict"""
        flat = {}
        for key, value in profile.items():
            if isinstance(value, dict):
                for k, v in value.items():
                    flat[k] = v
            elif isinstance(value, list) and value:
                # For education list, use the most recent entry
                if isinstance(value[0], dict):
                    for k, v in value[0].items():
                        flat[k] = v
            else:
                flat[key] = value
        return flat

    def _match_select_option(self, value: str, options: list) -> Optional[str]:
        """Find the best matching option in a select dropdown"""
        value_lower = value.lower().strip()

        # Direct match
        for opt in options:
            opt_text = opt if isinstance(opt, str) else opt.get("text", opt.get("value", ""))
            if opt_text.lower().strip() == value_lower:
                return opt_text

        # Partial match
        for opt in options:
            opt_text = opt if isinstance(opt, str) else opt.get("text", opt.get("value", ""))
            if value_lower in opt_text.lower() or opt_text.lower() in value_lower:
                return opt_text

        return None

    def _parse_json_response(self, raw_text: str) -> dict:
        """Extract JSON from LLM response"""
        try:
            return json.loads(raw_text)
        except json.JSONDecodeError:
            pass

        code_match = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', raw_text, re.DOTALL)
        if code_match:
            try:
                return json.loads(code_match.group(1))
            except json.JSONDecodeError:
                pass

        json_match = re.search(r'\{.*\}', raw_text, re.DOTALL)
        if json_match:
            try:
                return json.loads(json_match.group())
            except json.JSONDecodeError:
                pass

        raise ValueError(f"Could not parse LLM response as JSON")


# Singleton
matcher = ProfileMatcher()
