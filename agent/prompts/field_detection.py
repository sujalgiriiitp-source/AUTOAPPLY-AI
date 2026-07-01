"""
AutoApply AI — LLM Prompt: Field Detection
Prompts Claude/GPT to identify all form fields from a DOM snapshot
"""

FIELD_DETECTION_SYSTEM = """You are an expert at analysing web form accessibility trees and DOM structures.
You specialize in Indian government forms, scholarship portals (NSP, state portals), 
college admission forms, and internship applications.

You understand field labels in both Hindi (Devanagari) and English.

Given a page's accessibility tree snapshot and/or direct input element data,
identify ALL fillable form fields on the page."""

FIELD_DETECTION_USER = """Analyze this webpage and identify ALL form fields.

For each field, provide:
- index: sequential number starting from 0
- selector: best CSS selector to find it (prefer #id, then [name=...], then aria)
- label: human-readable label text (include Hindi if present)
- type: one of [text, email, tel, number, date, select, checkbox, radio, file, textarea, password]
- required: true/false
- options: list of options for select/radio fields only
- current_value: any pre-filled value
- group: logical grouping (personal, education, address, bank, documents, other)

Accessibility Tree:
{accessibility_tree}

Direct Input Elements Found:
{inputs_data}

Return ONLY valid JSON with NO explanation, NO markdown:
{{
  "page_title": "...",
  "page_url": "...",
  "form_purpose": "scholarship application / college admission / job application / government scheme / other",
  "total_fields": <number>,
  "fields": [
    {{
      "index": 0,
      "selector": "#fullName",
      "label": "Full Name / पूरा नाम",
      "type": "text",
      "required": true,
      "options": [],
      "current_value": "",
      "group": "personal"
    }}
  ]
}}"""


def get_field_detection_prompt(accessibility_tree: str, inputs_data: str) -> dict:
    """Returns the system + user messages for field detection"""
    return {
        "system": FIELD_DETECTION_SYSTEM,
        "user": FIELD_DETECTION_USER.format(
            accessibility_tree=accessibility_tree[:6000],
            inputs_data=inputs_data[:4000]
        )
    }
