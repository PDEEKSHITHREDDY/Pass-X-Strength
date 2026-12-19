import re

LEET = str.maketrans({"@":"a","4":"a","3":"e","1":"i","!":"i","0":"o","$":"s","5":"s","7":"t"})
COMMON = {"password", "passw0rd", "qwerty", "letmein", "welcome", "admin", "iloveyou", "monkey", "dragon"}
SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"]

def normalize_leet(value):
    return value.lower().translate(LEET)

def inspect_patterns(password):
    p = password.lower()
    findings = []
    if re.search(r"(.)\1{2,}", p):
        findings.append("Contains a character repeated three or more times.")
    for seq in SEQUENCES:
        for size in (3, 4):
            if any(seq[i:i+size] in p for i in range(len(seq)-size+1)):
                findings.append("Contains a predictable sequential or keyboard sequence.")
                break
        if any(seq[i:i+3] in p for i in range(len(seq)-2)):
            break
    normalized = normalize_leet(password)
    if normalized != p and any(word in normalized for word in COMMON):
        findings.append("Uses a predictable letter-to-symbol/number substitution.")
    if any(word in p for word in COMMON) or any(word in normalized for word in COMMON):
        findings.append("Contains a widely used password word or pattern.")
    if re.search(r"(19|20)\d{2}$", password):
        findings.append("Ends with a likely year.")
    if re.search(r"\d{1,4}$", password):
        findings.append("Uses a predictable numeric suffix.")
    if len(password) < 12:
        findings.append("Short length limits resistance to guessing.")
    return list(dict.fromkeys(findings))
