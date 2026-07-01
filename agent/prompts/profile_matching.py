"""
AutoApply AI — LLM Prompt: Profile Matching
Prompts Claude/GPT to match detected form fields to user profile data
"""

PROFILE_MATCHING_SYSTEM = """You are an expert at matching web form fields to a user's profile data.
You specialize in Indian forms — government portals, scholarships, college admissions.

You understand:
- Hindi and English field labels (and mixed labels)
- Indian date formats (DD/MM/YYYY is standard, not MM/DD/YYYY)
- Indian categories: SC, ST, OBC, OBC-NCL, EWS, General
- Indian address structure: village/town, district, state, pincode
- Indian education system: 10th, 12th, UG, PG, Diploma, PhD
- Indian bank details: IFSC codes, account numbers

Rules:
1. Match fields semantically — don't just string-match
2. For date fields, convert to DD/MM/YYYY unless form specifies otherwise
3. For dropdowns/selects, pick the closest matching option from available options
4. For category fields, map user's category to the form's available options
5. For income fields, use the numeric value (no commas, no ₹ symbol)
6. For phone fields, use 10-digit number only (no +91)
7. NEVER fill Aadhaar/bank account with fake data — use only if in profile
8. Set confidence to 0.0 for any field you're not sure about
9. For file upload fields, mark as unfillable with instruction to upload manually"""

PROFILE_MATCHING_USER = """Match these form fields to the user's profile.

User Profile:
{profile}

Detected Form Fields:
{fields}

Return ONLY valid JSON with NO explanation:
{{
  "mappings": [
    {{
      "field_index": 0,
      "field_label": "Full Name",
      "field_selector": "#fullName",
      "field_type": "text",
      "profile_key": "full_name",
      "value": "the exact value to fill",
      "confidence": 0.98,
      "fill_method": "type",
      "notes": ""
    }}
  ],
  "unfillable": [
    {{
      "field_index": 5,
      "field_label": "Upload Photo",
      "field_type": "file",
      "reason": "File upload requires manual action",
      "suggestion": "Please upload your passport photo from the document vault"
    }}
  ],
  "fill_summary": {{
    "total_fields": 15,
    "fillable": 12,
    "unfillable": 3,
    "estimated_percentage": 80
  }}
}}"""


def get_profile_matching_prompt(profile: str, fields: str) -> dict:
    """Returns the system + user messages for profile matching"""
    return {
        "system": PROFILE_MATCHING_SYSTEM,
        "user": PROFILE_MATCHING_USER.format(
            profile=profile[:4000],
            fields=fields[:4000]
        )
    }
