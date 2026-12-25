



import re


def _passes_luhn(card_number):
    """Check the checksum of a possible card number."""

    digits = [int(digit) for digit in card_number if digit.isdigit()]

    if not 13 <= len(digits) <= 19:
        return False

    total = 0
    reverse_digits = digits[::-1]

    for index, digit in enumerate(reverse_digits):
        if index % 2 == 1:
            digit *= 2

            if digit > 9:
                digit -= 9

        total += digit

    return total % 10 == 0


def detect_sensitive_data(text):
    findings = []

    # Detect email addresses
    emails = re.findall(
        r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b',
        text
    )

    for email in emails:
        findings.append({
            "type": "Email Address",
            "masked_value": mask_sensitive_data(email, "Email Address")
        })

    # Detect 10-digit Indian mobile numbers
    phones = re.findall(r'\b[6-9]\d{9}\b', text)

    for phone in phones:
        findings.append({
            "type": "Phone Number",
            "masked_value": mask_sensitive_data(phone, "Phone Number")
        })

    # Detect credit/debit card numbers
    card_pattern = r'(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)'
    cards = re.findall(card_pattern, text)

    for card in cards:
        if _passes_luhn(card):
            findings.append({
                "type": "Credit/Debit Card Number",
                "masked_value": mask_sensitive_data(
                    card, "Credit/Debit Card Number"
                )
            })

    # Detect password-like patterns
    password_pattern = (
        r'(?i)\b(?:login\s+password|password|passcode)'
        r'\s*[:=]\s*([^\s,;]+)'
    )

    passwords = re.findall(password_pattern, text)

    for password in passwords:
        findings.append({
            "type": "Password",
            "masked_value": mask_sensitive_data(password, "Password")
        })

    return findings


def mask_sensitive_data(value, data_type):

    if data_type == "Email Address":
        username, domain = value.split("@")
        return username[0] + "***@" + domain

    if data_type == "Phone Number":
        return "******" + value[-4:]

    if data_type == "Credit/Debit Card Number":
        digits = ''.join(digit for digit in value if digit.isdigit())
        return "*" * (len(digits) - 4) + digits[-4:]

    if data_type == "Password":
        return "********"

    return value


def calculate_risk(findings):
    total = len(findings)

    if total == 0:
        return {
            "risk_level": "Low",
            "risk_score": 0
        }

    elif total <= 2:
        return {
            "risk_level": "Medium",
            "risk_score": 40
        }

    elif total <= 5:
        return {
            "risk_level": "High",
            "risk_score": 70
        }

    else:
        return {
            "risk_level": "Critical",
            "risk_score": 100
        }




