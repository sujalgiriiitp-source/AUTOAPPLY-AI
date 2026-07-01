"""
AutoApply AI — Field Variant Map
50+ field types with Hindi + English variants for semantic matching
"""

# Maps profile keys to all known label variations across Indian forms
FIELD_VARIANTS = {
    # ═══════ IDENTITY ═══════
    "full_name": [
        "Full Name", "Applicant Name", "Your Name", "Student Name",
        "Candidate Name", "Name of Applicant", "Name of Student",
        "Name (as per Aadhaar)", "Name as per records",
        "पूरा नाम", "नाम", "आवेदक का नाम", "विद्यार्थी का नाम",
        "Name", "applicant_name", "fullname", "student_name",
        "First Name", "पहला नाम", "Name of the Candidate",
    ],
    "full_name_hindi": [
        "Name in Hindi", "हिंदी में नाम", "नाम (हिंदी में)",
        "Name in Local Language", "Regional Name",
    ],
    "dob": [
        "Date of Birth", "DOB", "Birth Date", "D.O.B.",
        "जन्म तिथि", "जन्मतिथि", "जन्म दिनांक",
        "Date of Birth (DD/MM/YYYY)", "date_of_birth",
        "Date of Birth (DD-MM-YYYY)", "Birth day",
    ],
    "gender": [
        "Gender", "Sex", "लिंग", "gender",
        "Male/Female/Other", "Gender (Male/Female/Transgender)",
    ],
    "category": [
        "Category", "Caste Category", "Social Category",
        "जाति वर्ग", "वर्ग", "सामाजिक वर्ग",
        "SC/ST/OBC/General", "Caste", "category",
        "Community", "Social Group",
    ],
    "religion": [
        "Religion", "धर्म", "religion",
        "Religious Community",
    ],
    "nationality": [
        "Nationality", "राष्ट्रीयता", "nationality",
        "Country of Nationality",
    ],
    "marital_status": [
        "Marital Status", "वैवाहिक स्थिति",
        "Married/Unmarried",
    ],

    # ═══════ FAMILY ═══════
    "father_name": [
        "Father's Name", "Father Name", "पिता का नाम",
        "पिता का पूरा नाम", "Father/Guardian Name",
        "Guardian Name", "father_name",
        "Name of Father", "Father's/Husband's Name",
    ],
    "mother_name": [
        "Mother's Name", "Mother Name", "माता का नाम",
        "mother_name", "Name of Mother",
    ],
    "guardian_name": [
        "Guardian's Name", "Guardian Name", "अभिभावक का नाम",
        "guardian_name", "Name of Guardian",
    ],
    "father_occupation": [
        "Father's Occupation", "Occupation of Father",
        "पिता का व्यवसाय", "Guardian Occupation",
        "Father's/Guardian's Occupation",
    ],
    "annual_income": [
        "Annual Income", "Family Annual Income",
        "Annual Family Income", "Total Annual Income",
        "वार्षिक आय", "पारिवारिक वार्षिक आय",
        "Income", "annual_income",
        "Annual Income (in Rs.)", "Family Income",
        "Household Income", "परिवार की वार्षिक आय",
    ],

    # ═══════ CONTACT ═══════
    "phone": [
        "Mobile Number", "Phone Number", "Mobile No",
        "Mobile No.", "Contact Number", "मोबाइल नंबर",
        "Phone", "phone", "mobile", "Contact No.",
        "Mobile (10 digit)", "Phone (WhatsApp)",
        "मोबाइल", "दूरभाष",
    ],
    "email": [
        "Email", "Email ID", "Email Address",
        "ईमेल", "ई-मेल", "email",
        "Email-ID", "E-mail Address",
    ],
    "aadhaar": [
        "Aadhaar Number", "Aadhaar No", "Aadhaar No.",
        "UID", "UID Number", "आधार नंबर",
        "Aadhaar Card Number", "aadhaar_number",
        "UIDAI Number", "Aadhaar (12 digit)",
    ],

    # ═══════ ADDRESS ═══════
    "address_line1": [
        "Address", "Permanent Address", "पता",
        "Present Address", "Residential Address",
        "Address Line 1", "House No./Street",
        "स्थायी पता", "वर्तमान पता",
    ],
    "address_line2": [
        "Address Line 2", "Landmark", "Near",
        "Colony/Ward", "Locality",
    ],
    "village_town": [
        "Village/Town", "City/Village", "Town/City",
        "गाँव/शहर", "नगर/ग्राम",
        "City", "Village", "Town",
    ],
    "district": [
        "District", "जिला", "district",
        "District Name",
    ],
    "state": [
        "State", "State of Domicile", "Domicile State",
        "राज्य", "State Name", "state",
        "State/UT", "Province",
    ],
    "pincode": [
        "PIN Code", "Pincode", "PIN", "Postal Code",
        "पिन कोड", "pincode", "Zip Code",
        "Area PIN Code", "PIN (6 digit)",
    ],
    "domicile_state": [
        "Domicile State", "State of Domicile",
        "Domicile", "अधिवास राज्य",
    ],

    # ═══════ EDUCATION ═══════
    "institution_name": [
        "Institution Name", "College Name", "School Name",
        "University", "Name of Institution",
        "संस्था का नाम", "विद्यालय का नाम",
        "College/University", "Name of School/College",
        "Educational Institution",
    ],
    "board_university": [
        "Board/University", "Board of Education",
        "Examining Body", "University Name",
        "बोर्ड/विश्वविद्यालय",
    ],
    "course": [
        "Course Name", "Programme", "Stream",
        "पाठ्यक्रम", "Course of Study", "course",
        "Degree", "Programme of Study",
        "Course/Branch", "Branch",
    ],
    "percentage": [
        "Percentage", "Marks Percentage",
        "प्रतिशत", "Academic Percentage",
        "percentage", "% of Marks",
        "Percentage of Marks Obtained",
        "Aggregate Percentage",
    ],
    "marks_obtained": [
        "Marks Obtained", "Total Marks Obtained",
        "प्राप्तांक", "Marks Scored",
    ],
    "total_marks": [
        "Total Marks", "Maximum Marks",
        "पूर्णांक", "Out of",
    ],
    "year_of_passing": [
        "Year of Passing", "Passing Year",
        "उत्तीर्ण वर्ष", "year_of_passing",
        "Year of Completion",
    ],
    "roll_number": [
        "Roll Number", "Roll No", "Roll No.",
        "Enrollment Number", "अनुक्रमांक",
        "Registration Number", "roll_number",
        "Exam Roll Number", "Enrollment No.",
    ],

    # ═══════ BANK ═══════
    "bank_name": [
        "Bank Name", "Name of Bank",
        "बैंक का नाम", "bank_name",
    ],
    "bank_account": [
        "Account Number", "Bank Account Number",
        "खाता संख्या", "account_number",
        "A/C Number", "Bank A/C No.",
    ],
    "ifsc_code": [
        "IFSC Code", "IFSC", "Bank IFSC",
        "आईएफएससी", "ifsc_code",
        "IFSC Code (11 digit)",
    ],
    "bank_branch": [
        "Branch Name", "Bank Branch",
        "शाखा का नाम", "Branch",
    ],
}


def get_all_variants(profile_key: str) -> list:
    """Get all known label variants for a profile key"""
    return FIELD_VARIANTS.get(profile_key, [])


def find_profile_key(label: str) -> tuple:
    """
    Find the best matching profile key for a form field label.
    Returns (profile_key, confidence) or (None, 0)

    Handles bilingual labels like "Full Name / पूरा नाम" by:
    1. Checking the full label
    2. Splitting on "/" and checking each part
    3. Using containment matching with smart scoring
    """
    label_lower = label.lower().strip()

    # Exact match on full label
    for key, variants in FIELD_VARIANTS.items():
        for variant in variants:
            if variant.lower() == label_lower:
                return (key, 1.0)

    # Split bilingual labels on "/" or "|" and try each part
    parts = [p.strip().lower() for p in label.replace("|", "/").split("/") if p.strip()]
    for part in parts:
        for key, variants in FIELD_VARIANTS.items():
            for variant in variants:
                if variant.lower() == part:
                    return (key, 0.98)

    # Containment matching — if a known variant appears inside the label,
    # that's a strong signal (e.g., "Full Name" in "Full Name / पूरा नाम")
    best_key = None
    best_score = 0

    for key, variants in FIELD_VARIANTS.items():
        for variant in variants:
            variant_lower = variant.lower()
            if len(variant_lower) < 2:
                continue  # Skip very short variants to avoid false positives

            if variant_lower in label_lower or label_lower in variant_lower:
                # If the variant is fully contained in the label, score based
                # on variant length (longer = more specific = higher confidence)
                if variant_lower in label_lower:
                    # "Full Name" (9 chars) inside a label → high confidence
                    score = min(0.95, 0.7 + len(variant_lower) * 0.02)
                else:
                    # Label is contained in the variant
                    score = min(0.95, 0.7 + len(label_lower) * 0.02)

                if score > best_score:
                    best_score = score
                    best_key = key

    if best_score >= 0.6:
        return (best_key, best_score)

    return (None, 0)

