import string
from .entropy_analysis import estimate_entropy
from .pattern_detection import inspect_patterns

def analyze_general(password):
    classes = {
        "lowercase": any(c in string.ascii_lowercase for c in password),
        "uppercase": any(c in string.ascii_uppercase for c in password),
        "numbers": any(c in string.digits for c in password),
        "special": any(not c.isalnum() for c in password),
    }
    diversity = sum(classes.values())
    patterns = inspect_patterns(password)
    return {
        "length": len(password),
        "character_classes": classes,
        "diversity": diversity,
        "entropy": estimate_entropy(password),
        "patterns": patterns,
        "repeated_character": any(password.count(c) >= 3 for c in set(password)),
        "explanations": patterns or ["No basic predictable pattern was detected. This does not prove the password is safe."]
    }
