def build_recommendations(sections):
    out = []
    g = sections.get("general", {})
    if g:
        if g["length"] < 14: out.append("Use a longer password or passphrase; aim for at least 14–16 characters.")
        if g["diversity"] < 3: out.append("Use a broader mix of character types, but prioritize length and unpredictability.")
        for item in g["patterns"]:
            if "substitution" in item.lower(): out.append("Replacing letters with symbols does not necessarily make a password secure.")
            elif "year" in item.lower() or "numeric suffix" in item.lower(): out.append("Avoid predictable number endings, years and counting sequences.")
            elif "sequence" in item.lower(): out.append("Avoid keyboard runs and alphabetic or numeric sequences.")
            elif "widely used" in item.lower(): out.append("Avoid common words and familiar password templates.")
    d = sections.get("dictionary", {})
    if d.get("match_found"):
        out.append("This password matched a local wordlist. Do not use it; choose a completely unrelated password.")
    elif d and not d.get("checked_wordlists"):
        out.append("No readable wordlists were found. Add local password wordlists before relying on dictionary checks.")
    p = sections.get("personal", {})
    if p.get("detected"):
        out.append("Your password contains personal information. Avoid names, usernames, nicknames and dates.")
    if not out: out.append("No issue was detected by the selected checks. Use a unique password and store it in a reputable password manager.")
    return list(dict.fromkeys(out))
