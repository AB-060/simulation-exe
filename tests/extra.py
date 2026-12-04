import sys, os
from playwright.sync_api import sync_playwright
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "screenshots")
os.makedirs(SHOTS, exist_ok=True)
URL = "http://127.0.0.1:8765/"
BROWSER = sys.argv[1] if len(sys.argv) > 1 else "edge"
results, errs = [], []
def check(n, c): results.append(("PASS" if c else "FAIL") + " - " + n)

AUDIO_SPY = """
window.__osc = 0;
const AC = window.AudioContext;
if (AC) { const orig = AC.prototype.createOscillator; AC.prototype.createOscillator = function () { window.__osc++; return orig.call(this); }; }
"""
SEEN_HELP = "localStorage.setItem('simexe.v2.meta', JSON.stringify({runs:0, legacy:'', best:null, seenHelp:true}));"
ALL = "{horloge:1,camera:2,reflet:3,memo:4,immeuble:5,oiseaux:6,enseigne:7,lampe:8,telephone:9,calendrier:10}"

def launch(p):
    return p.firefox.launch() if BROWSER == "firefox" else p.chromium.launch(channel="msedge")

def page(b, w, h, mobile=False, dpr=1):
    ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, has_touch=mobile,
                        **({"is_mobile": True} if mobile and BROWSER != "firefox" else {}))
    pg = ctx.new_page()
    pg.on("console", lambda m: errs.append(f"{w}px {m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(f"{w}px pageerror: {e}"))
    pg.add_init_script(AUDIO_SPY)
    return pg

def shot(pg, name, **kw):
    if BROWSER == "edge": pg.screenshot(path=f"{SHOTS}/{name}.png", **kw)

with sync_playwright() as p:
    b = launch(p)

    # ---------- Tailles d'écran ----------
    for (w, h, mob) in [(390, 844, True), (768, 1024, True), (1366, 768, False), (1920, 1080, False)]:
        pg = page(b, w, h, mob, 2 if mob else 1)
        pg.goto(URL); pg.evaluate(SEEN_HELP); pg.reload(); pg.wait_for_timeout(300)
        pg.click("#start-btn"); pg.wait_for_timeout(700)
        ov = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        check(f"{w}px : pas de débordement horizontal ({ov})", ov <= 0)
        sb = pg.locator("#stage").bounding_box()
        check(f"{w}px : scène lisible (hauteur {int(sb['height'])} px)", sb["height"] >= 240)
        bar = pg.locator(".actionbar").bounding_box()
        check(f"{w}px : barre d'actions visible", bar["y"] + bar["height"] <= h + 1)
        hud = pg.locator(".hud").bounding_box()
        check(f"{w}px : HUD et scène sans chevauchement", hud["y"] + hud["height"] <= sb["y"] + 1)
        inside = pg.evaluate("""() => { const s = document.getElementById('stage').getBoundingClientRect();
            return [...document.querySelectorAll('.hotspot')].every(h => { const r = h.getBoundingClientRect();
            return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1 && r.width >= 8; }); }""")
        check(f"{w}px : points d'intérêt dans la scène", inside)
        shot(pg, f"10_ecran_{w}px")
        pg.context.close()

    # ---------- Son ----------
    pg = page(b, 1366, 768)
    pg.goto(URL); pg.evaluate(SEEN_HELP); pg.reload(); pg.wait_for_timeout(300)
    pg.click("#start-btn"); pg.wait_for_timeout(500)
    pg.click('.hotspot[data-id="bol"]', force=True); pg.wait_for_timeout(100)
    n0 = pg.evaluate("window.__osc")
    pg.click("#inspect-actions .btn-signal"); pg.wait_for_timeout(200)
    check(f"Son actif : oscillateurs créés ({pg.evaluate('window.__osc') - n0})", pg.evaluate("window.__osc") > n0)
    pg.click(".actionbar [data-open='settings-dialog']"); pg.click("#opt-sound"); pg.keyboard.press("Escape")
    n1 = pg.evaluate("window.__osc")
    pg.click('.hotspot[data-id="livres"]', force=True); pg.click("#inspect-actions .btn-signal"); pg.click("#scan-btn"); pg.click("#hint-btn")
    pg.wait_for_timeout(200)
    check("Son coupé : aucun oscillateur", pg.evaluate("window.__osc") == n1)
    pg.context.close()

    # ---------- Performances ----------
    pg = page(b, 1366, 768)
    pg.goto(URL); pg.wait_for_load_state("load")
    perf = pg.evaluate("""() => { const n = performance.getEntriesByType('navigation')[0];
      const res = performance.getEntriesByType('resource');
      const local = res.filter(r => r.name.startsWith(location.origin)).reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
      return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), local: Math.round((local + (n.transferSize||n.encodedBodySize||0)) / 1024), count: res.length }; }""")
    check(f"Performances : DOMContentLoaded {perf['dcl']} ms, load {perf['load']} ms (serveur local)", perf["load"] < 3000)
    pg.evaluate(SEEN_HELP); pg.reload(); pg.wait_for_timeout(300); pg.click("#start-btn"); pg.wait_for_timeout(400)
    t = pg.evaluate("""async () => { const t0 = performance.now(); let f = 0;
       await new Promise(r => { const loop = () => { f++; performance.now() - t0 < 2000 ? requestAnimationFrame(loop) : r(); }; requestAnimationFrame(loop); });
       return Math.round(f / ((performance.now() - t0) / 1000)); }""")
    check(f"Fluidité de la scène : ~{t} images/s (headless)", t >= 30)
    pg.context.close()

    # ---------- Parcours des captures (Edge) + révélation avec message légué ----------
    pg = page(b, 1440, 900)
    pg.goto(URL); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2600)
    shot(pg, "01_accueil")
    pg.click("#start-btn"); pg.wait_for_timeout(600)
    shot(pg, "02_aide_procedure")
    pg.keyboard.press("Escape"); pg.mouse.move(2, 2); pg.wait_for_timeout(300)
    shot(pg, "03_bureau")
    # indice
    pg.click("#hint-btn"); pg.wait_for_timeout(200)
    check("Indice niveau 1 n'indique pas l'emplacement", "Indice 1/3" in pg.inner_text("#toast"))
    shot(pg, "04_indice")
    pg.click('.hotspot[data-id="frigo"]', force=True); pg.wait_for_timeout(200)
    pg.click("#inspect-actions .btn-signal"); pg.wait_for_timeout(150)
    shot(pg, "05_signalement_hypotheses")
    pg.check('#hypo-list input[value="1"]'); pg.click('#hypo-form button[type=submit]'); pg.wait_for_timeout(300)
    pg.click("[data-close='inspect']")
    pg.evaluate(f"() => {{ const s = window.__simexe.state; s.found = {ALL}; s.readDocs = ['memo','enseigne','calendrier','telephone']; s.visits.appartement = 2; s.leftAppartAfterVisit = true; }}")
    pg.keyboard.press("2"); pg.wait_for_timeout(1300); pg.mouse.move(2, 2); pg.wait_for_timeout(3500)
    shot(pg, "06_rue")
    pg.keyboard.press("3"); pg.wait_for_timeout(1300); pg.mouse.move(2, 2)
    shot(pg, "07_appartement")
    pg.click('.hotspot[data-id="telephone"]', force=True); pg.wait_for_timeout(300)
    shot(pg, "08_document_telephone")
    pg.click("[data-close='inspect']")
    pg.keyboard.press("n"); pg.wait_for_timeout(300)
    shot(pg, "09_carnet")
    pg.keyboard.press("Escape")
    pg.click("#report-btn"); pg.wait_for_timeout(300)
    pg.check('[name=q0][value="calendrier"]'); pg.fill("[name=q1]", "47"); pg.check('[name=q2][value="1"]')
    shot(pg, "11_rapport_final")
    pg.click('#report-form button[type=submit]')
    pg.wait_for_selector("#reveal-continue:not(.hidden)", timeout=90000)
    txt = pg.inner_text("#reveal-text")
    check("Révélation : chronologie 18:47 → 07:12 → 18:48", "07 h 12" in txt and txt.strip().endswith("18:48"))
    shot(pg, "12_revelation")
    pg.click("#reveal-continue"); pg.wait_for_timeout(300)
    shot(pg, "13_bilan", full_page=True)
    pg.fill("#legacy-input", "Le ciel ment. Compte les oiseaux.")
    pg.click("#legacy-form button"); pg.click("#restart-btn"); pg.wait_for_timeout(300)
    pg.click("#start-btn"); pg.wait_for_timeout(500)
    check("Aide non réaffichée à la 2e partie", not pg.is_visible("#help-dialog"))
    pg.evaluate(f"() => {{ const s = window.__simexe.state; s.found = {ALL}; s.visits.appartement = 1; s.leftAppartAfterVisit = true; }}")
    pg.keyboard.press("3"); pg.wait_for_timeout(1300)
    pg.click('.hotspot[data-id="telephone"]', force=True); pg.wait_for_timeout(200)
    pg.click("[data-close='inspect']")
    pg.click("#report-btn"); pg.wait_for_timeout(200)
    pg.check('[name=q0][value="horloge"]'); pg.fill("[name=q1]", "48"); pg.check('[name=q2][value="1"]')
    pg.click('#report-form button[type=submit]')
    pg.wait_for_selector("#reveal-continue:not(.hidden)", timeout=90000)
    check("Révélation cite le message légué (itération 48)", "Compte les oiseaux" in pg.inner_text("#reveal-text") and "Itération 48" in pg.inner_text("#reveal-text"))
    pg.context.close()

    # Mobile
    pg = page(b, 390, 844, True, 2)
    pg.goto(URL); pg.evaluate(SEEN_HELP); pg.reload(); pg.wait_for_timeout(2600)
    shot(pg, "14_mobile_accueil")
    pg.click("#start-btn"); pg.wait_for_timeout(600)
    pg.tap('.hotspot[data-id="note"]'); pg.wait_for_timeout(400)
    shot(pg, "15_mobile_inspection")
    pg.context.close()
    b.close()

print("\n".join(results))
print("FAILS:", sum(r.startswith("FAIL") for r in results), "/", len(results))
print("CONSOLE:", "\n".join(errs) or "aucune erreur ni avertissement")
