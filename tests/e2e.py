import sys
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
BROWSER = sys.argv[2] if len(sys.argv) > 2 else "edge"
def launch(p):
    return p.firefox.launch() if BROWSER == "firefox" else p.chromium.launch(channel="msedge")
URL = "http://127.0.0.1:8765/"
errs, results = [], []

def check(name, cond):
    results.append(("PASS" if cond else "FAIL") + " - " + name)

def st(pg, expr):
    return pg.evaluate(f"() => window.__simexe.state.{expr}")

def inspect(pg, oid):
    pg.click(f'.hotspot[data-id="{oid}"]', force=True)
    pg.wait_for_timeout(150)

def flag_correct(pg, oid):
    inspect(pg, oid)
    pg.click("#inspect-actions .btn-signal")
    pg.wait_for_timeout(100)
    pg.check('#hypo-list input[value="1"]')
    pg.click('#hypo-form button[type=submit]')
    pg.wait_for_timeout(150)

with sync_playwright() as p:
    b = launch(p)
    ctx = b.new_context(viewport={"width": 1366, "height": 800})
    pg = ctx.new_page()
    pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    pg.goto(URL); pg.wait_for_timeout(400)
    check("Bouton Reprendre caché sans sauvegarde", pg.is_hidden("#continue-btn"))
    pg.click("#start-btn"); pg.wait_for_timeout(500)
    check("Aide affichée au premier lancement", pg.is_visible("#help-dialog"))
    pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
    check("Aide fermée", not pg.is_visible("#help-dialog"))
    check("Jeu affiché", pg.is_visible("#stage"))
    check("12 objets dans le bureau", pg.locator(".hotspot").count() == 12)

    # Rapport verrouillé
    pg.click("#report-btn"); pg.wait_for_timeout(150)
    check("Rapport refusé au départ", "Dossier insuffisant" in pg.inner_text("#toast") and not pg.is_visible("#report"))
    # Scène verrouillée
    pg.click(".tab-scene >> nth=1", force=True); pg.wait_for_timeout(150)
    check("Rue verrouillée", st(pg, "scene") == "bureau")

    # Leurre signalé => fausse alerte
    inspect(pg, "bol")
    check("Panneau inspection ouvert", pg.is_visible("#inspect"))
    pg.click("#inspect-actions .btn-signal"); pg.wait_for_timeout(150)
    check("Leurre => fausse alerte", st(pg, "wrong") == 1)

    # Mauvaise hypothèse
    inspect(pg, "horloge")
    pg.click("#inspect-actions .btn-signal")
    pg.check('#hypo-list input[value="0"] >> nth=0')
    pg.click('#hypo-form button[type=submit]'); pg.wait_for_timeout(150)
    check("Mauvaise hypothèse => fausse alerte", st(pg, "wrong") == 2)
    check("Horloge pas encore consignée", st(pg, "found.horloge") is None)

    # Horloge : vérifier le sens de rotation réel de la trotteuse
    a1 = pg.evaluate("() => new DOMMatrix(getComputedStyle(document.querySelector('.c-sec')).transform).b")
    pg.wait_for_timeout(1500)
    a2 = pg.evaluate("() => new DOMMatrix(getComputedStyle(document.querySelector('.c-sec')).transform).b")
    check(f"Trotteuse tourne en sens antihoraire (sin {a1:.3f} -> {a2:.3f})", a2 < a1)

    flag_correct(pg, "horloge")
    check("Horloge consignée", st(pg, "found.horloge") is not None)
    flag_correct(pg, "frigo")
    check("Reflet consigné", st(pg, "found.reflet") is not None)

    # Note : doit être lue (ouverture = lecture)
    inspect(pg, "note")
    check("Document note affiché", "4 décembre 2026" in pg.inner_text("#inspect-doc"))
    flag_correct(pg, "note")
    check("Note consignée", st(pg, "found.memo") is not None)

    # Caméra : voyant réagit aux clics
    cam0 = st(pg, "observed.camera")
    for _ in range(3):
        pg.click("#stage", position={"x": 500, "y": 500}); pg.wait_for_timeout(60)
    check("Voyant caméra : compteur de clics incrémenté", st(pg, "observed.camera") >= cam0 + 3)
    check("Voyant caméra animé", "blink" in pg.get_attribute("#cam-led", "class"))
    flag_correct(pg, "camera")
    check("Caméra consignée", st(pg, "found.camera") is not None)
    pg.screenshot(path=OUT + "/e2e_bureau_done.png")

    # Indices progressifs (bureau terminé => message de redirection)
    pg.click("#hint-btn"); pg.wait_for_timeout(100)
    check("Indice bureau terminé redirige", "Rue" in pg.inner_text("#toast"))

    # Rue
    pg.keyboard.press("2"); pg.wait_for_timeout(1200)
    check("Rue accessible au clavier", st(pg, "scene") == "rue")
    h0 = st(pg, "hintsUsed")
    pg.click("#hint-btn"); t1 = pg.inner_text("#toast")
    pg.click("#hint-btn"); pg.click("#hint-btn"); pg.wait_for_timeout(100)
    check("3 indices progressifs comptés", st(pg, "hintsUsed") == h0 + 3 and "Indice 1/3" in t1)

    flag_correct(pg, "immeuble_b")
    check("Immeuble dupliqué consigné", st(pg, "found.immeuble") is not None)
    inspect(pg, "enseigne")
    check("Enseigne affiche 31 °C", "31 °C" in pg.inner_text("#inspect-doc"))
    flag_correct(pg, "enseigne")
    # Oiseaux : signalement trop tôt refusé
    inspect(pg, "ciel")
    pg.click("#inspect-actions .btn-signal"); pg.wait_for_timeout(100)
    check("Oiseaux : signalement impossible avant observation", pg.is_hidden("#hypo-form"))
    pg.click("[data-close='inspect']")
    pg.wait_for_timeout(2500)
    pg.locator("#stage").screenshot(path=OUT + "/e2e_birds.png")
    pg.wait_for_timeout(29500)
    check(f"Oiseaux : 2 passages observés ({st(pg, 'observed.oiseaux')})", st(pg, "observed.oiseaux") >= 2)
    flag_correct(pg, "ciel")
    check("Oiseaux consignés", st(pg, "found.oiseaux") is not None)

    # Sauvegarde / restauration : rechargement
    t_before = st(pg, "elapsed")
    pg.reload(); pg.wait_for_timeout(500)
    check("Bouton Reprendre visible après rechargement", pg.is_visible("#continue-btn"))
    pg.click("#continue-btn"); pg.wait_for_timeout(500)
    check("Progression restaurée (7 anomalies)", len(st(pg, "found")) == 7)
    check("Scène restaurée (rue)", st(pg, "scene") == "rue")
    check("Temps conservé", st(pg, "elapsed") >= t_before - 5)

    # Appartement
    pg.keyboard.press("3"); pg.wait_for_timeout(1200)
    inspect(pg, "telephone")
    check("Téléphone éteint à la 1re visite", "noir" in pg.inner_text("#inspect-desc"))
    pg.click("#inspect-actions .btn-signal"); pg.wait_for_timeout(100)
    check("Téléphone : signalement refusé à la 1re visite", st(pg, "found.telephone") is None and pg.is_hidden("#hypo-form"))
    # Lampe : action requise
    inspect(pg, "lampe")
    pg.click("#inspect-actions .btn-ghost"); pg.wait_for_timeout(200)
    check("Lampe éteinte : calque ampoule actif", "off" in pg.get_attribute("#bulb", "class"))
    pg.locator("#stage").screenshot(path=OUT + "/e2e_lamp_off.png")
    flag_correct(pg, "lampe")
    check("Lampe consignée", st(pg, "found.lampe") is not None)
    inspect(pg, "calendrier")
    check("Calendrier : deux 3 entourés", pg.locator("#inspect-doc .circled").count() == 2)
    flag_correct(pg, "calendrier")
    # Rapport toujours refusé sans le téléphone
    pg.click("[data-close='inspect']")
    pg.click("#report-btn"); pg.wait_for_timeout(100)
    check("Rapport refusé sans la preuve du téléphone (9/10)", not pg.is_visible("#report"))
    # Revisite
    pg.keyboard.press("1"); pg.wait_for_timeout(1200)
    pg.keyboard.press("3"); pg.wait_for_timeout(1200)
    check("Téléphone allumé après revisite", "lit" in pg.get_attribute(".ov-phone", "class"))
    inspect(pg, "telephone")
    check("Message itération 47", "Itération 47" in pg.inner_text("#inspect-doc"))
    pg.screenshot(path=OUT + "/e2e_phone.png")
    flag_correct(pg, "telephone")
    check("10/10 anomalies", pg.inner_text("#clue-counter") == "10/10")

    # Carnet
    pg.keyboard.press("Escape")
    pg.keyboard.press("n"); pg.wait_for_timeout(300)
    check("Carnet ouvert (N)", pg.is_visible("#notebook"))
    check("Carnet : 10 preuves", pg.locator("#nb-evidence .evidence").count() == 10)
    pg.click("#tab-docs"); pg.wait_for_timeout(100)
    check("Carnet : 4 documents", pg.locator("#nb-docs .doc").count() == 4)
    pg.screenshot(path=OUT + "/e2e_notebook.png")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
    check("Carnet fermé (Échap)", not pg.is_visible("#notebook"))

    # Rapport final : mauvaises réponses puis bonnes
    pg.click("#report-btn"); pg.wait_for_timeout(300)
    check("Rapport ouvert", pg.is_visible("#report"))
    pg.check('[name=q0][value="lampe"]')
    pg.fill('[name=q1]', "12")
    pg.check('[name=q2][value="0"] >> nth=0')
    pg.click('#report-form button[type=submit]'); pg.wait_for_timeout(200)
    check("Rapport faux refusé", pg.is_visible("#report") and st(pg, "reportErrors") == 1)
    pg.screenshot(path=OUT + "/e2e_report_bad.png")
    pg.check('[name=q0][value="horloge"]')
    pg.fill('[name=q1]', "47")
    pg.check('[name=q2][value="1"]')
    pg.click('#report-form button[type=submit]'); pg.wait_for_timeout(500)
    check("Révélation affichée", pg.is_visible("#reveal-screen"))
    pg.wait_for_selector("#reveal-continue:not(.hidden)", timeout=60000)
    pg.screenshot(path=OUT + "/e2e_reveal.png")
    pg.click("#reveal-continue"); pg.wait_for_timeout(300)
    check("Bilan affiché", pg.is_visible("#end-screen"))
    check("Bilan : 10/10", pg.inner_text("#st-found") == "10/10")
    check("Bilan : indices = 3", pg.inner_text("#st-hints") == "3")
    check("Bilan : erreurs = 3 (2 alertes + 1 rapport)", pg.inner_text("#st-wrong") == "3")
    pg.fill("#legacy-input", "Regarde le ciel. Il ment.")
    pg.click("#legacy-form button"); pg.wait_for_timeout(100)
    pg.screenshot(path=OUT + "/e2e_end.png", full_page=True)
    pg.click("#restart-btn"); pg.wait_for_timeout(300)
    check("Retour accueil après rejouer", pg.is_visible("#boot-screen"))
    check("Itération suivante = 48", pg.evaluate("() => window.__simexe.meta.runs") == 1)
    check("Meilleur score affiché", "Meilleur bilan" in pg.inner_text("#save-status"))

    # Nouvelle partie : message légué + itération 48 au téléphone
    pg.click("#start-btn"); pg.wait_for_timeout(500)
    check("Nouvelle partie vierge", len(st(pg, "found")) == 0)
    pg.evaluate("() => { const s = window.__simexe.state; s.found={horloge:1,reflet:1,immeuble:1,oiseaux:1}; s.visits.appartement=1; s.leftAppartAfterVisit=true; }")
    pg.keyboard.press("3"); pg.wait_for_timeout(1200)
    inspect(pg, "telephone")
    doc = pg.inner_text("#inspect-doc")
    check("Message légué + itération 48", "Itération 48" in doc and "Regarde le ciel" in doc)

    # Verrouillage après 3 fausses alertes d'affilée
    for oid in ["coussins", "drap", "tete"]:
        inspect(pg, oid)
        pg.click("#inspect-actions .btn-signal"); pg.wait_for_timeout(100)
    inspect(pg, "tapis")
    check("Signalement verrouillé après 3 fausses alertes", pg.is_disabled("#inspect-actions .btn-signal"))
    pg.wait_for_timeout(5400)
    check("Pause levée après 5 s", pg.is_enabled("#inspect-actions .btn-signal"))

    # Réinitialisation avec confirmation (annuler puis confirmer)
    pg.click("[data-close='inspect']")
    pg.click(".actionbar [data-open='settings-dialog']"); pg.wait_for_timeout(150)
    pg.click("#ingame-reset-btn"); pg.wait_for_timeout(150)
    check("Dialogue de confirmation affiché", pg.is_visible("#confirm-dialog"))
    pg.click("#confirm-no"); pg.wait_for_timeout(100)
    check("Annuler conserve la partie", len(st(pg, "found")) == 4)
    pg.click(".actionbar [data-open='settings-dialog']"); pg.click("#ingame-reset-btn"); pg.click("#confirm-yes"); pg.wait_for_timeout(300)
    check("Confirmer réinitialise", len(st(pg, "found")) == 0 and st(pg, "scene") == "bureau")
    check("Meilleur score conservé après reset", pg.evaluate("() => !!window.__simexe.meta.best"))

    # Réglages persistants
    pg.click(".actionbar [data-open='settings-dialog']")
    pg.click("#opt-motion"); pg.click("#opt-sound")
    pg.keyboard.press("Escape")
    pg.reload(); pg.wait_for_timeout(300)
    check("Réglage animations réduites persistant", pg.evaluate("() => document.documentElement.classList.contains('reduce-motion')"))
    check("Réglage son persistant (coupé)", not pg.is_checked("#opt-sound"))

    # Clavier : Tab jusqu'à un objet + Entrée
    pg.click("#continue-btn"); pg.wait_for_timeout(400)
    pg.focus('.hotspot[data-id="horloge"]')
    pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
    check("Clavier : Entrée ouvre l'inspection", pg.is_visible("#inspect") and pg.inner_text("#inspect-title") == "Horloge murale")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    check("Clavier : Échap ferme et rend le focus", pg.is_hidden("#inspect") and pg.evaluate("() => document.activeElement.dataset.id") == "horloge")
    pg.keyboard.press("s"); pg.wait_for_timeout(100)
    check("Clavier : S lance le scanner", "scanning" in pg.get_attribute("#stage", "class"))
    pg.screenshot(path=OUT + "/e2e_scan.png")

    # Easter egg
    for _ in range(5): pg.click("#scene-title")
    check("Easter egg", pg.locator(".egg").count() == 1)
    b.close()

    # Mobile
    b = launch(p)
    m = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, device_scale_factor=2, **({} if BROWSER == "firefox" else {"is_mobile": True}))
    pg = m.new_page()
    pg.on("pageerror", lambda e: errs.append(f"mobile pageerror: {e}"))
    pg.goto(URL); pg.wait_for_timeout(300)
    pg.screenshot(path=OUT + "/m_boot.png")
    pg.click("#start-btn"); pg.wait_for_timeout(600)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
    pg.screenshot(path=OUT + "/m_game.png")
    check("Mobile : pas de défilement horizontal de la page", pg.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth"))
    check("Mobile : la scène défile horizontalement", pg.evaluate("() => { const w = document.getElementById('stage-wrap'); return w.scrollWidth > w.clientWidth; }"))
    pg.tap('.hotspot[data-id="horloge"]'); pg.wait_for_timeout(300)
    pg.screenshot(path=OUT + "/m_inspect.png")
    check("Mobile : panneau inspection visible", pg.is_visible("#inspect"))
    b.close()

print("\n".join(results))
print("FAILS:", sum(r.startswith("FAIL") for r in results), "/", len(results))
print("CONSOLE:", "\n".join(errs) or "aucune erreur ni avertissement")
