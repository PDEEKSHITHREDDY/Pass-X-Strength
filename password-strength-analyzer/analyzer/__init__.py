from .general_analysis import analyze_general
from .personal_analysis import analyze_personal
from .dictionary_analysis import analyze_dictionary
from .scoring_engine import calculate_score
from .recommendations import build_recommendations

def analyze_password(password, methods, personal, wordlist_root):
    result = {"methods_performed": methods, "sections": {}, "recommendations": []}
    if "general" in methods:
        result["sections"]["general"] = analyze_general(password)
    if "dictionary" in methods:
        result["sections"]["dictionary"] = analyze_dictionary(password, wordlist_root)
    if "personal" in methods:
        result["sections"]["personal"] = analyze_personal(password, personal or {})
    result.update(calculate_score(result["sections"]))
    result["recommendations"] = build_recommendations(result["sections"])
    return result
