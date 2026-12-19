def calculate_score(sections):
    score = 100.0
    if "general" in sections:
        g = sections["general"]
        length = g["length"]
        if length < 8: score -= 35
        elif length < 12: score -= 20
        elif length < 16: score -= 8
        score -= max(0, 4 - g["diversity"]) * 5
        bits = g["entropy"]["bits"]
        if bits < 28: score -= 25
        elif bits < 45: score -= 15
        elif bits < 60: score -= 7
        score -= min(30, len(g["patterns"]) * 7)
    if "dictionary" in sections:
        d = sections["dictionary"]
        if d["match_found"]: score -= 65
        elif not d["checked_wordlists"]: score -= 0  # no unsupported claim or artificial penalty
    if "personal" in sections:
        p = sections["personal"]
        score -= min(35, len(p["detected"]) * 12 + len(p["combinations"]) * 5)
    score = max(0, min(100, round(score)))
    if score <= 20: label = "Very Weak"
    elif score <= 40: label = "Weak"
    elif score <= 60: label = "Moderate"
    elif score <= 80: label = "Strong"
    else: label = "Very Strong"
    return {"score": score, "classification": label,
            "score_note": "Score reflects only the analysis methods you selected. Entropy is an estimate, not a guarantee."}
