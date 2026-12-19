import math
import string

def estimate_entropy(password):
    """A rough character-pool estimate, not a crack-time guarantee."""
    pool = 0
    if any(c in string.ascii_lowercase for c in password): pool += 26
    if any(c in string.ascii_uppercase for c in password): pool += 26
    if any(c in string.digits for c in password): pool += 10
    if any(not c.isalnum() for c in password): pool += 33
    bits = round(len(password) * math.log2(pool), 1) if pool and password else 0.0
    return {"bits": bits, "pool_size": pool,
            "note": "Theoretical character-pool estimate only; real passwords are often more predictable."}
