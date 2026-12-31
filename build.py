#!/usr/bin/env python3
"""Fügt src/i18n und src/card.js zu einer Datei in dist/ zusammen: python3 build.py"""
import json, sys
from pathlib import Path

VERSION = "0.4.1"
root = Path(__file__).parent
read = lambda p: p.read_text(encoding="utf-8")

# Sprachdateien prüfen: jede muss genau die Schlüssel von de.js haben
languages = sorted((root / "src" / "i18n").glob("*.js"), key=lambda p: (p.stem != "de", p.stem))
texts = {p.stem: json.loads(read(p).split(f"I18N.{p.stem} = ", 1)[1].rstrip().rstrip(";")) for p in languages}
for lang, data in texts.items():
    missing, extra = texts["de"].keys() - data.keys(), data.keys() - texts["de"].keys()
    if missing or extra:
        sys.exit(f"{lang}.js: fehlt {sorted(missing)}, zu viel {sorted(extra)}")

parts = [f"/* Household Infobar Card {VERSION} – erzeugt mit build.py, bitte in src/ ändern */",
         "/* Erstellt mit Unterstützung von Claude (KI-Assistent von Anthropic), Code überwiegend KI-generiert. */",
         "(() => {", "const I18N = {};"]
parts += [read(p) for p in languages]
parts += [read(root / "src" / "card.js"), "})();"]
(root / "dist").mkdir(exist_ok=True)
(root / "dist" / "household-infobar-card.js").write_text("\n".join(parts) + "\n", encoding="utf-8")
