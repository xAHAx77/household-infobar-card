# Household Infobar Card

Meldungsleiste für Home Assistant: zeigt Meldungen und Warnungen zu beliebigen Entitäten.

## Entstehung mit KI

Mit Unterstützung von **Claude** (KI-Assistent von Anthropic) entstanden. Code und Dokumentation sind überwiegend KI-generiert. Nutzung auf eigene Gefahr, siehe [LICENSE](LICENSE).

## Sprachen

Deutsch, Englisch und Französisch. Die Karte folgt der Sprache von Home Assistant, sonst gilt Deutsch. Mit `sprache: de | en | fr` lässt sie sich fest einstellen. Die YAML-Schlüssel bleiben deutsch. Eigene Texte (`text`, `leer_text`) werden nicht übersetzt.

## Entwicklung

Quellen in `src/`, je Sprache eine Datei in `src/i18n/`. Nach Änderungen `python3 build.py` ausführen. Home Assistant lädt nur die erzeugte Datei in `dist/`.

## Installation

**HACS:** Repository als benutzerdefiniertes Repository vom Typ *Dashboard* hinzufügen.

**Manuell:** `dist/household-infobar-card.js` nach `/config/www/` kopieren und `/local/household-infobar-card.js` als JavaScript-Modul unter den Dashboard-Ressourcen eintragen.

## Beispiel

Die Entitätsnamen sind Platzhalter.

```yaml
type: custom:household-infobar-card
darstellung: einzeilig            # mehrzeilig | einzeilig
laufrichtung: rechts_nach_links   # rechts_nach_links | links_nach_rechts
trennzeichen: "***"
leer_text: Alles in Ordnung       # "" blendet die Karte ohne Meldungen aus
meldungen:
  - entity: sensor.geschirrspueler_salz_leer
    state: [present, confirmed]
    text: Spezialsalz nachfüllen
    stufe: error
    gruppe: salz
  - entity: sensor.geschirrspueler_salz_fast_leer
    state: [present, confirmed]
    text: Spezialsalz fast leer
    stufe: warn
    gruppe: salz
  - entity: cover.garagentor
    state_not: closed
    text: Garagentor ist offen
    stufe: warn
  - entity: sensor.garage_feuchte
    above: 70
    text: "Garage feucht: {state} {unit}"
    stufe: info
```

## Verständliche Gerätenamen

Mit `geraet` ersetzt die Karte den Gerätenamen, den sie über die Entität kennt. Eine Angabe je Gerät genügt. Gilt für den Standardtext und `{name}`.

```yaml
meldungen:
  - entity: sensor.bsh_gs_01_klarspuler_fast_leer
    state: [present, confirmed]
    geraet: Geschirrspüler
```

Für beliebige andere Textteile gibt es zusätzlich `namen` (Liste aus `suchen` und `durch`).

## Optionen je Meldung

| Option | Bedeutung |
|---|---|
| `entity` | Entität (Pflicht) |
| `text` | Meldungstext, mit `{name}`, `{state}`, `{unit}`. Ohne Angabe: der Name der Entität, bei anderen Zuständen als `on`, `present`, `confirmed` mit Zustand |
| `geraet` | Gerätename in der Anzeige |
| `stufe` | `error`, `warn`, `ok`, `info` (Standard) |
| `state`, `state_not` | Zustand oder Liste von Zuständen |
| `above`, `below` | Zahlenvergleich |
| `attribute` | Attribut statt Zustand prüfen |
| `gruppe` | je Gruppe erscheint nur die dringendste Meldung |

Bei `state` und `state_not` zählt der interne Zustand (z. B. `present`), nicht die übersetzte Anzeige ("Vorhanden"). Zu finden unter Entwicklerwerkzeuge → Zustände. Mehrere Werte als Liste oder mit Komma getrennt.

Ohne Bedingung erscheint die Meldung beim Zustand `on`. Ein Klick auf eine Meldung öffnet die Details der Entität.
