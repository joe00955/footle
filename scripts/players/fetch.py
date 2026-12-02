"""
Fetches everything build.py needs from Wikipedia into a cache directory.

    python3 scripts/players/fetch.py .cache/players [season]      # season defaults to 2026–27

Uses only the CDN-cached raw-page endpoint (index.php?action=raw), which is fast and not
rate-limited like api.php. Every step resumes where it left off; delete a JSON file to refetch it.

Steps and outputs (in the cache dir):
  1. teams.json         league -> club article titles, from each league's season article
  2. clubpages.json     club title -> {canon, text}  (full article: the squad lists)
  3. squadplayers.json  player title -> [{club, league, nat, pos, no, sec, other}]
  4. playerpages.json   player title -> {canon, box (infobox), hon (Honours section)}
  5. clubinfo.json / redirects.json   section 0 of every club in any career, link -> canonical title
  6. credits.json       Commons file -> {free, license, artist, commons}
"""
import json, os, re, sys, threading, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

CACHE = sys.argv[1] if len(sys.argv) > 1 else '.cache/players'
SEASON = sys.argv[2] if len(sys.argv) > 2 else '2026–27'
os.makedirs(CACHE, exist_ok=True)
UA = {'User-Agent': 'FootleDataBuilder/1.0 (fan football quiz; build script)'}
LEAGUES = ['Premier_League', 'EFL_Championship', 'La_Liga', 'Serie_A', 'Bundesliga', 'Ligue_1', 'Eredivisie', 'Primeira_Liga', 'Scottish_Premiership']
SKIP_SECTIONS = {'Notable former players', 'Retired numbers'}
lock = threading.Lock()


def path(f): return os.path.join(CACHE, f)
def load(f, default=None): return json.load(open(path(f))) if os.path.exists(path(f)) else ({} if default is None else default)
def save(f, data):
    with open(path(f) + '.tmp', 'w') as fh: json.dump(data, fh, ensure_ascii=False)
    os.replace(path(f) + '.tmp', path(f))


def raw(title, host='en.wikipedia.org', section=None):
    q = {'action': 'raw', 'title': title}
    if section is not None: q['section'] = section
    for attempt in range(6):
        try:
            r = urllib.request.urlopen(urllib.request.Request(f'https://{host}/w/index.php?' + urllib.parse.urlencode(q), headers=UA), timeout=30)
            return r.read().decode('utf-8')
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(3 * 2 ** attempt)
        except Exception:
            time.sleep(3 * 2 ** attempt)
    return None


def resolve(title, section=None):
    """(canonical title, text), following up to two redirects."""
    text = raw(title, section=section)
    for _ in range(2):
        if text and re.match(r'\s*#REDIRECT', text, re.I):
            m = re.search(r'\[\[([^\]|#]+)', text)
            if not m: break
            title = m.group(1).strip()
            text = raw(title, section=section)
    return title.replace('_', ' '), text


def parallel(name, todo, fn, out_file, out, threads=6):
    print(f'{name}: {len(todo)} to fetch', flush=True)
    with ThreadPoolExecutor(threads) as ex:
        for i, _ in enumerate(ex.map(fn, todo)):
            if i % 250 == 0:
                with lock: save(out_file, out)
                print(f'  {i}', flush=True)
    save(out_file, out)


# ---------- 1. teams ----------
def league_teams(text):
    names = re.findall(r'^\s*\|\s*name_[A-Z0-9]+\s*=\s*.*?\[\[([^\]|#]+)', text, re.M)
    if names: return list(dict.fromkeys(n.strip() for n in names))
    m = re.search(r'\n==\s*Teams\s*==(.*?)\n==[^=]', text, re.S)
    best = []
    for tbl in re.findall(r'\{\|(.*?)\n\|\}', m.group(1) if m else '', re.S):
        teams = []
        for row in tbl.split('\n|-')[1:]:
            cells = [x for x in re.split(r'\n[|!]|\|\|', row) if x.strip()]
            for cell in cells[:2]:
                l = re.search(r'\[\[([^\]|#]+)', cell)
                if l and not re.match(r'\d{4}', l.group(1)): teams.append(l.group(1).strip()); break
        teams = list(dict.fromkeys(teams))
        if len(teams) > len(best): best = teams
    return best

teams = load('teams.json')
for lg in LEAGUES:
    if teams.get(lg): continue
    _, text = resolve(f'{SEASON}_{lg}')
    teams[lg] = league_teams(text or '')
    print(f'{lg}: {len(teams[lg])} clubs', flush=True)
save('teams.json', teams)

# ---------- 2. club pages ----------
clubpages = load('clubpages.json')
def club(t):
    canon, text = resolve(t)
    if text:
        with lock: clubpages[t] = {'canon': canon, 'text': text}
parallel('club pages', [t for ts in teams.values() for t in ts if t not in clubpages], club, 'clubpages.json', clubpages)

# ---------- 3. squad lists ----------
def field(s, k):
    m = re.search(r'(?:^|\|)\s*' + k + r'\s*=\s*([^|}]*)', s)
    return m.group(1).strip() if m else ''

squad = {}
for lg, ts in teams.items():
    for t in ts:
        c = clubpages.get(t, {}).get('text', '')
        heads = [(h.start(), h.group(2)) for h in re.finditer(r'\n(=+)\s*([^=\n]+?)\s*\1', c)]
        for m in re.finditer(r'\{\{\s*(?:Fs player|football squad player)\s*\|(.*?)\}\}\s*$', c, re.M | re.I):
            s = m.group(1)
            l = re.search(r'name\s*=\s*\[\[([^\]|#]+)', s)
            if not l: continue
            sec = ''
            for pos, h in heads:
                if pos < m.start(): sec = h
            o = re.search(r'other\s*=\s*(.*)', s)
            squad.setdefault(l.group(1).strip().replace('_', ' '), []).append(
                {'club': t, 'league': lg, 'nat': field(s, 'nat'), 'pos': field(s, 'pos'), 'no': field(s, 'no'), 'sec': sec, 'other': o.group(1)[:80] if o else ''})
save('squadplayers.json', squad)
print(f'squad players: {len(squad)}', flush=True)

# ---------- 4. player pages ----------
def extract(c):
    """Infobox (brace-matched) and Honours section of a player article."""
    i = c.lower().find('{{infobox football biography')
    if i < 0: i = c.lower().find('{{infobox')
    box = ''
    if i >= 0:
        d, j = 0, i
        while j < len(c):
            if c.startswith('{{', j): d += 1; j += 2; continue
            if c.startswith('}}', j):
                d -= 1; j += 2
                if d == 0: break
                continue
            j += 1
        box = c[i:j]
    m = re.search(r'\n==\s*Honours\s*==(.*?)(?:\n==[^=]|$)', c, re.S)
    hon = re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', m.group(1) if m else '', flags=re.S)
    return {'box': box, 'hon': hon}

pages = load('playerpages.json')
def player(t):
    canon, text = resolve(t)
    e = None
    if text: e = extract(text); e['canon'] = canon
    with lock: pages[t] = e
parallel('player pages', [t for t, v in squad.items() if any(e['sec'] not in SKIP_SECTIONS for e in v) and not pages.get(t)], player, 'playerpages.json', pages)

# ---------- 5. clubs in careers ----------
clubinfo, redirects = load('clubinfo.json'), load('redirects.json')
titles = set()
for v in pages.values():
    if v: titles.update(m.group(1).strip().replace('_', ' ') for m in re.finditer(r'\|\s*clubs\d+\s*=\s*[^\n]*?\[\[([^\]|#]+)', v['box']))
clubs_ts = open(os.path.join(os.path.dirname(__file__), '..', '..', 'src/data/clubs.ts')).read()
titles.update(m.group(1).replace('_', ' ') for m in re.finditer(r"\d{4},\s*'([^']+)'", clubs_ts))
titles.update(m.group(1).replace('_', ' ') for m in re.finditer(r"\],\s*'[A-Z0-9]+',\s*'([^']+)'", clubs_ts))
def club_section0(t):
    canon, text = resolve(t, section=0)
    with lock:
        redirects[t] = canon
        if text: clubinfo[canon] = {'text': text[:12000]}
def save_both():
    save('clubinfo.json', clubinfo); save('redirects.json', redirects)
todo = sorted(t for t in titles if t not in redirects)
print(f'career clubs: {len(todo)} to fetch', flush=True)
with ThreadPoolExecutor(6) as ex:
    for i, _ in enumerate(ex.map(club_section0, todo)):
        if i % 250 == 0:
            with lock: save_both()
            print(f'  {i}', flush=True)
save_both()

# ---------- 6. photo + crest licences ----------
def image_of(box):
    m = re.search(r'\|\s*(?:image|logo)\s*=\s*([^|\n]+)', box or '')
    if not m: return None
    f = re.sub(r'^\s*\[\[(?:File|Image):([^|\]]+).*$', r'\1', m.group(1)).strip()
    f = re.sub(r'^(File|Image):', '', f).strip()
    return f.replace(' ', '_') if re.search(r'\.(jpe?g|png|webp|tiff?|svg|gif)$', f, re.I) else None
def club_box(t):
    i = t.lower().find('{{infobox football club')
    return t[i:i + 4000] if i >= 0 else ''

files = {image_of(v['box']) for v in pages.values() if v}
files |= {image_of(club_box(v['text'])) for v in list(clubinfo.values()) + list(clubpages.values()) if v}
files.discard(None)
LIC = [(r'cc-by-sa-(\d\.\d)', 'CC BY-SA {}'), (r'cc-by-(\d\.\d)', 'CC BY {}'), (r'cc-zero|cc0', 'CC0'), (r'\bpd-', 'Public domain'), (r'\bgfdl\b', 'GFDL')]
def plain(s):
    s = re.sub(r'\{\{\s*(?:en|de|fr|es|it|nl|pt)\s*\|(?:1=)?([^{}]*)\}\}', r'\1', s)
    s = re.sub(r'\{\{[^{}]*\}\}', '', s); s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'\[\[[^\]|]*\|([^\]]+)\]\]', r'\1', s); s = re.sub(r'\[\[([^\]]+)\]\]', r'\1', s)
    s = re.sub(r'\[https?://\S+\s+([^\]]+)\]', r'\1', s); s = re.sub(r'https?://\S+', '', s)
    s = re.sub(r"<[^>]+>|'''?", '', s); s = re.sub(r'^(picture taken by|photo by|by)\s+', '', s.strip(), flags=re.I)
    return re.sub(r'\s+', ' ', s).strip(' .,;:-')[:80]
credits = load('credits.json')
def credit(f):
    t = raw('File:' + f, host='commons.wikimedia.org')
    if t is None:  # not on Commons (a local, usually non-free, en.wikipedia file) or unreachable
        with lock: credits[f] = {'free': False}
        return
    low, lic = t.lower(), None
    for pat, fmt in LIC:
        m = re.search(pat, low)
        if m: lic = fmt.format(*m.groups()); break
    am = re.search(r'\|\s*author\s*=\s*(.*?)(?=\n\s*\|\s*\w+\s*=|\n\}\})', t, re.I | re.S)
    with lock: credits[f] = {'free': bool(lic), 'license': lic or '', 'artist': plain(am.group(1)) if am else '', 'commons': True}
parallel('image licences', sorted(f for f in files if f not in credits), credit, 'credits.json', credits, threads=5)
print('done', flush=True)
