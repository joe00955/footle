"""
Builds src/data/players.gen.ts from the Wikipedia data fetched by fetch.py.

Inputs (in the cache dir): teams.json, clubpages.json, squadplayers.json, playerpages.json,
clubinfo.json (section 0 of every club in a career) and credits.json (photo licences).

Output: every current first-team player (plus reserves and loanees) of the clubs in the
nine leagues Footle follows, in the same pipe format as players.raw.ts, along with any
clubs and countries they need. Hand-curated players always win over generated ones.
"""
import json, re, sys, os, hashlib, urllib.parse
from collections import Counter, defaultdict

CACHE = sys.argv[1] if len(sys.argv) > 1 else '.cache/players'
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
NOW = 2026
J = lambda f: json.load(open(os.path.join(CACHE, f)))

teams = J('teams.json')
clubpages = J('clubpages.json')
squad = J('squadplayers.json')
pages = J('playerpages.json')
clubinfo = J('clubinfo.json') if os.path.exists(os.path.join(CACHE, 'clubinfo.json')) else {}
credits = J('credits.json') if os.path.exists(os.path.join(CACHE, 'credits.json')) else {}
redirects = J('redirects.json') if os.path.exists(os.path.join(CACHE, 'redirects.json')) else {}

LEAGUE_ID = {'Premier_League': 'EPL', 'EFL_Championship': 'EFL', 'La_Liga': 'LALIGA', 'Serie_A': 'SERIEA', 'Bundesliga': 'BUNDES',
             'Ligue_1': 'LIGUE1', 'Eredivisie': 'ERED', 'Primeira_Liga': 'PRIM', 'Scottish_Premiership': 'SPFL'}
LEAGUE_COUNTRY = {'EPL': 'ENG', 'EFL': 'ENG', 'LALIGA': 'ESP', 'SERIEA': 'ITA', 'BUNDES': 'GER', 'LIGUE1': 'FRA', 'ERED': 'NED', 'PRIM': 'POR', 'SPFL': 'SCO'}
LEAGUE_W = {'EPL': 7, 'LALIGA': 6, 'SERIEA': 6, 'BUNDES': 6, 'LIGUE1': 5, 'ERED': 3, 'PRIM': 3, 'EFL': 2, 'SPFL': 2}
RANK = {'EPL': 0, 'LALIGA': 1, 'SERIEA': 1, 'BUNDES': 1, 'LIGUE1': 2, 'ERED': 3, 'PRIM': 3, 'SUPERLIG': 4, 'SAUDI': 4, 'MLS': 5, 'EFL': 5, 'SPFL': 6, 'OTHER': 9}
NAT_ALIAS = {'SER': 'SRB', 'SPA': 'ESP', 'NGR': 'NGA', 'DRC': 'COD', 'CUR': 'CUW', 'KVX': 'KOS', 'SLO': 'SVN', 'LAT': 'LVA', 'LIT': 'LTU', 'ROM': 'ROU', 'HOL': 'NED', 'GRB': 'ENG', 'SAU': 'KSA', 'DEU': 'GER', 'CHE': 'SUI', 'PRT': 'POR', 'IRE': 'IRL'}

# ---------- existing data ----------
clubs_ts = open(os.path.join(ROOT, 'src/data/clubs.ts')).read()
existing = {}  # canonical wiki title -> id
existing_league = {}
for m in re.finditer(r"^\s*(F|m)\('([a-z0-9]+)', '((?:[^'\\]|\\.)*)'(.*)$", clubs_ts, re.M):
    kind, cid, name, rest = m.groups()
    if kind == 'F':
        # F(id, name, short, league, country, city, colours, stadium, capacity, founded, wiki, stadiumWiki?)
        league = re.findall(r"'((?:[^'\\]|\\.)*)'", rest)[1]
        tail = re.search(r"\d{4},\s*'([^']+)'", rest)
        wiki = tail.group(1) if tail else name.replace(' ', '_')
    else:
        league_m = re.search(r"\],\s*'([A-Z0-9]+)'", rest)
        league = league_m.group(1) if league_m else 'OTHER'
        wiki_m = re.search(r"\],\s*'[A-Z0-9]+',\s*'([^']+)'", rest)
        wiki = wiki_m.group(1) if wiki_m else name.replace(' ', '_')
    t = wiki.replace('_', ' ')
    existing[redirects.get(t, t)] = cid
    existing_league[cid] = league
existing_ids = set(existing.values())

countries_ts = open(os.path.join(ROOT, 'src/data/countries.ts')).read()
COUNTRY = set(re.findall(r'^  ([A-Z]{3}):', countries_ts, re.M))
COUNTRY_BY_NAME = {n: c for c, n in re.findall(r"^  ([A-Z]{3}): \{ name: '([^']+)'", countries_ts, re.M)}
COUNTRY_BY_NAME.update({'Turkey': 'TUR', 'Republic of Ireland': 'IRL', 'United States': 'USA', 'South Korea': 'KOR', 'Ivory Coast': 'CIV',
                        "Côte d'Ivoire": 'CIV', 'DR Congo': 'COD', 'Democratic Republic of the Congo': 'COD', 'Czechia': 'CZE', 'the Netherlands': 'NED',
                        'the United States': 'USA', 'Bosnia': 'BIH', 'Republic of the Congo': 'CGO', 'Cape Verde': 'CPV', 'Saudi': 'KSA', 'UAE': 'UAE'})

DEMONYM = {'English': 'ENG', 'Scottish': 'SCO', 'Welsh': 'WAL', 'Northern Irish': 'NIR', 'Irish': 'IRL', 'German': 'GER', 'Spanish': 'ESP', 'Italian': 'ITA', 'French': 'FRA', 'Dutch': 'NED', 'Portuguese': 'POR', 'Belgian': 'BEL', 'Turkish': 'TUR', 'Croatian': 'CRO', 'Serbian': 'SRB', 'Polish': 'POL', 'Czech': 'CZE', 'Slovak': 'SVK', 'Slovenian': 'SVN', 'Austrian': 'AUT', 'Swiss': 'SUI', 'Danish': 'DEN', 'Swedish': 'SWE', 'Norwegian': 'NOR', 'Finnish': 'FIN', 'Icelandic': 'ISL', 'Greek': 'GRE', 'Cypriot': 'CYP', 'Romanian': 'ROU', 'Bulgarian': 'BUL', 'Hungarian': 'HUN', 'Ukrainian': 'UKR', 'Russian': 'RUS', 'Belarusian': 'BLR', 'Georgian': 'GEO', 'Armenian': 'ARM', 'Azerbaijani': 'AZE', 'Kazakh(?:stani)?': 'KAZ', 'Israeli': 'ISR', 'Bosnian': 'BIH', 'Montenegrin': 'MNE', 'Albanian': 'ALB', 'Macedonian': 'MKD', 'Kosovan|Kosovar': 'KOS', 'Lithuanian': 'LTU', 'Latvian': 'LVA', 'Estonian': 'EST', 'Moldovan': 'MDA', 'Maltese': 'MLT', 'Luxembourgish': 'LUX', 'American': 'USA', 'Canadian': 'CAN', 'Mexican': 'MEX', 'Brazilian': 'BRA', 'Argentine|Argentinian': 'ARG', 'Uruguayan': 'URU', 'Chilean': 'CHI', 'Colombian': 'COL', 'Ecuadorian': 'ECU', 'Paraguayan': 'PAR', 'Peruvian': 'PER', 'Venezuelan': 'VEN', 'Bolivian': 'BOL', 'Costa Rican': 'CRC', 'Honduran': 'HON', 'Jamaican': 'JAM', 'Panamanian': 'PAN', 'Saudi(?: Arabian)?': 'KSA', 'Qatari': 'QAT', 'Emirati': 'UAE', 'Japanese': 'JPN', 'South Korean|Korean': 'KOR', 'Chinese': 'CHN', 'Australian': 'AUS', 'Indian': 'IND', 'Thai': 'THA', 'Iranian': 'IRN', 'Iraqi': 'IRQ', 'Egyptian': 'EGY', 'Moroccan': 'MAR', 'Algerian': 'ALG', 'Tunisian': 'TUN', 'Nigerian': 'NGA', 'Ghanaian': 'GHA', 'Senegalese': 'SEN', 'Ivorian': 'CIV', 'Cameroonian': 'CMR', 'Malian': 'MLI', 'South African': 'RSA', 'Congolese': 'COD', 'Kenyan': 'KEN', 'Zambian': 'ZAM', 'Angolan': 'ANG', 'Gabonese': 'GAB', 'Guinean': 'GUI', 'Burkinabé|Burkinabe': 'BFA', 'Beninese': 'BEN', 'Togolese': 'TOG', 'Sierra Leonean': 'SLE', 'Gambian': 'GAM', 'Cape Verdean': 'CPV', 'Faroese': 'FRO', 'Andorran': 'AND', 'Sammarinese': 'SMR', 'Gibraltarian': 'GIB'}
DEMONYM = {k: v for k, v in sorted(DEMONYM.items(), key=lambda x: -len(x[0])) if v in COUNTRY}

raw_ts = open(os.path.join(ROOT, 'src/data/players.raw.ts')).read()
def slug(s):
    import unicodedata
    s = unicodedata.normalize('NFD', s)
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn').lower()
    return re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s))
core_ids, core_wiki = set(), set()
for line in raw_ts.split('\n'):
    parts = line.strip().split('|')
    if len(parts) >= 9:
        core_ids.add(slug(parts[0]))
        core_wiki.add((parts[9] if len(parts) > 9 and parts[9] else parts[0]).replace('_', ' '))

# ---------- wikitext helpers ----------
def clean(s):
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', s, flags=re.S)
    return s

def infobox_fields(box):
    box = clean(box)
    out, depth, cur, key = {}, 0, '', None
    # split on top-level pipes
    parts, buf, d = [], '', 0
    i = 0
    while i < len(box):
        two = box[i:i + 2]
        if two in ('{{', '[['): d += 1; buf += two; i += 2; continue
        if two in ('}}', ']]'): d -= 1; buf += two; i += 2; continue
        if box[i] == '|' and d == 1: parts.append(buf); buf = ''; i += 1; continue
        buf += box[i]; i += 1
    parts.append(buf)
    for p in parts[1:]:
        if '=' in p:
            k, v = p.split('=', 1)
            out[k.strip().lower()] = v.strip()
    return out

def link_target(s):
    m = re.search(r'\[\[([^\]|#]+)', s)
    return m.group(1).strip().replace('_', ' ') if m else None

def years(s):
    s = re.sub(r'\{\{[^}]*\}\}', '', s).replace('&nbsp;', ' ')
    ys = re.findall(r'(19\d\d|20\d\d)', s)
    if not ys: return None
    a = int(ys[0])
    if len(ys) > 1: return a, int(ys[1])
    if re.search(r'[–\-—]\s*(present)?\s*$', s.strip()) or 'present' in s: return a, None
    return a, a

RESERVE = re.compile(r'\b(reserves?|academy|youth|under-?\d+|u-?\d\d|b team|primavera|next gen|futuro|atl[eè]tic|castilla|jong|u23|u21|u19|u18|development|juniors?|amateur|campus|promesas|futures|affiliated)\b|\sB$| B\b|\sII$|\sC$', re.I)

def senior_caps(f):
    best = (0, 0)
    for k, v in f.items():
        m = re.match(r'national_?team(\d+)$', k)
        if not m: continue
        t = link_target(v) or v
        if re.search(r'under-|U-?\d\d|youth|olympic|\bB\b|amateur|futsal|beach', t, re.I): continue
        n = m.group(1)
        def num(x):
            x = re.sub(r'\{\{[^}]*\}\}|\(.*?\)', '', f.get(x, ''))
            m2 = re.search(r'\d+', x)
            return int(m2.group(0)) if m2 else 0
        c = (num('nationalcaps' + n) or num('national_caps' + n), num('nationalgoals' + n) or num('national_goals' + n))
        if c[0] > best[0]: best = c
    return best

def birth_year(f):
    s = f.get('birth_date', '')
    m = re.search(r'(19[5-9]\d|20[01]\d)', s)
    return int(m.group(1)) if m else 0

HON = [
    ('UCL', r'(UEFA Champions League|European Cup)'), ('EL', r'(UEFA Europa League|UEFA Cup)'),
    ('WC', r'FIFA World Cup'), ('EURO', r'(UEFA European Championship|UEFA Euro \d{4})'), ('COPA', r'Copa Am[eé]rica'),
    ('AFCON', r'Africa(n)? Cup of Nations'), ('BDO', r"Ballon d'Or"),
    ('ENG', r'(Premier League|Football League First Division|FA Premier League)'), ('ESP', r'La Liga'), ('ITA', r'Serie A'),
    ('GER', r'Bundesliga'), ('FRA', r'(Ligue 1|French Division 1)'),
]
BAD_HON = re.compile(r'runner|second|third|U-?\d|under-?\d|youth|women|club world cup|super ?cup|supercopa|supercoppa|trophée|2\. bundesliga|premier league 2|international cup|asia|player of|team of|top scorer|golden|squad|qualif|futsal|beach|\bB\b|olympic|u23', re.I)
def honours(text):
    got = set()
    for line in clean(text).split('\n'):
        if not line.lstrip().startswith('*'): continue
        if BAD_HON.search(line): continue
        for code, pat in HON:
            # the competition must be the item itself: "* [[X]]: years" or "* X: years"
            if re.match(r'^\*+\s*(\[\[[^\]|]*\|)?\s*\[?\[?' + pat + r'(\]\])?\s*(\([^)]*\))?\s*:', line.strip()) or \
               re.match(r'^\*+\s*\[\[[^\]|]*' + pat + r'[^\]|]*(\|[^\]]*)?\]\]\s*:', line.strip()):
                if code == 'ESP' and 'Segunda' in line: continue
                got.add(code)
    order = [c for c, _ in HON]
    return sorted(got, key=order.index)

# ---------- clubs ----------
def image_of(box):
    """The infobox image file name (underscored), if it is a photo."""
    m = re.search(r'\|\s*(?:image|logo)\s*=\s*([^|\n]+)', box or '')
    if not m: return None
    f = re.sub(r'^\s*\[\[(?:File|Image):([^|\]]+).*$', r'\1', m.group(1)).strip()
    f = re.sub(r'^(File|Image):', '', f).strip()
    return f.replace(' ', '_') if re.search(r'\.(jpe?g|png|webp|tiff?|svg|gif)$', f, re.I) else None

def thumb_url(wiki, f, px):
    """Direct upload.wikimedia.org thumbnail URL (hashed path), as MediaWiki builds it."""
    h = hashlib.md5(f.encode('utf-8')).hexdigest()
    q = urllib.parse.quote(f)
    ext = '.png' if f.lower().endswith('.svg') else '.jpg' if re.search(r'\.tiff?$', f, re.I) else ''
    return f'https://thumb.wikimedia.org/wikipedia/{wiki}/thumb/{h[0]}/{h[:2]}/{q}/{px}px-{q}{ext}'

def canon(t):
    t = t.replace('_', ' ')
    return redirects.get(t, t)

team_league = {}
for lg, ts in teams.items():
    for t in ts:
        team_league[canon(clubpages[t]['canon'])] = LEAGUE_ID[lg]

club_ids = dict(existing)  # canonical title -> id
new_clubs = {}
used_ids = set(existing_ids)
def short_name(title):
    n = re.sub(r'\s*\((?:football club|soccer|association football|men)\)$', '', title, flags=re.I)
    n = re.sub(r'^(A\.?F\.?C\.?|F\.?C\.?|S\.?C\.?|A\.?C\.?|S\.?S\.?C?\.?|R\.?C\.?|C\.?D\.?|U\.?D\.?|S\.?D\.?|C\.?F\.?|SV|VfL|VfB|TSG|RCD|CA|SL|AS|OGC|SM|US|ES|AJ|SCO|AZ|PSV|SK|NK|GNK|HNK|FK|PFC|AEK|PAOK|KRC|KAA|RSC|RKC|NEC|FCSB|BSC|CFR)\s+', lambda m: m.group(0) if m.group(1) in ('AZ', 'PSV', 'AEK', 'PAOK', 'NEC', 'RKC', 'FCSB') else '', n)
    n = re.sub(r'\s+(F\.?C\.?|A\.?F\.?C\.?|C\.?F\.?|S\.?C\.?|FK|SK|BC|AC|CF|SAD|S\.A\.D\.|Calcio|1909|1907|1913|1919|1846|04|05|07|29|09|1899)$', '', n)
    n = re.sub(r'\s+(F\.?C\.?|A\.?F\.?C\.?|C\.?F\.?)$', '', n)
    return n.strip() or title

def club_id_for(title, label=None, info=None):
    c = canon(title)
    if RESERVE.search(c) and c not in team_league: return None
    if c in club_ids:
        cid = club_ids[c]
        if label and cid in new_clubs: new_clubs[cid]['labels'][label] += 1
        return cid
    base = re.sub(r'[^a-z0-9]', '', slug(short_name(c))) or 'club'
    cid, k = base, 2
    while cid in used_ids: cid = f'{base}{k}'; k += 1
    used_ids.add(cid)
    club_ids[c] = cid
    new_clubs[cid] = {'title': c, 'labels': Counter([label] if label else [])}
    return cid

def page_info(title):
    """country, league, colours for a club from its page (league clubs) or section 0 (others)."""
    c = canon(title)
    text = None
    for t, pg in clubpages.items():
        if canon(pg['canon']) == c: text = pg['text']; break
    if text is None: text = (clubinfo.get(c) or clubinfo.get(title) or {}).get('text', '')
    country = None
    sd = re.search(r'\{\{\s*short description\s*\|([^}]*)\}\}', text, re.I)
    if sd:
        for name, code in sorted(COUNTRY_BY_NAME.items(), key=lambda x: -len(x[0])):
            if re.search(r'\b' + re.escape(name) + r'\b', sd.group(1)): country = code; break
        if not country:
            for dem, code in DEMONYM.items():
                if re.search(r'\b' + dem + r'\b', sd.group(1)): country = code; break
    f = {}
    i = text.lower().find('{{infobox football club')
    if i >= 0:
        j = text.find('\n}}', i)
        f = infobox_fields(text[i:j + 3] if j > 0 else text[i:i + 6000])
    league_link = link_target(f.get('league', '')) or ''
    lg = 'OTHER'
    if c in team_league: lg = team_league[c]
    elif re.search(r'Saudi Pro', league_link): lg = 'SAUDI'
    elif re.search(r'Major League Soccer', league_link): lg = 'MLS'
    elif re.search(r'S[üu]per Lig', league_link): lg = 'SUPERLIG'
    elif re.search(r'EFL League (One|Two)|National League', league_link): lg = 'EFL' if 'EFL' in league_link else 'OTHER'
    if not country:
        # Lead sentence: "X is a Polish professional football club based in ..."
        b = text.find("'''", text.lower().find('{{infobox football club') + 1 if '{{infobox football club' in text.lower() else 0)
        lead = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', text[b:b + 600]) if b >= 0 else ''
        for dem, code in list(DEMONYM.items()) + sorted(COUNTRY_BY_NAME.items(), key=lambda x: -len(x[0])):
            if re.search(r'\b' + dem + r'\b', lead): country = (code if code in COUNTRY else None); break
    if not country and lg in LEAGUE_COUNTRY: country = LEAGUE_COUNTRY[lg]
    if not country and lg == 'SAUDI': country = 'KSA'
    if not country and lg == 'MLS': country = 'USA'
    if not country and lg == 'SUPERLIG': country = 'TUR'
    def col(x):
        m = re.search(r'([0-9A-Fa-f]{6})', f.get(x, ''))
        return '#' + m.group(1).upper() if m else None
    colours = [col('body1') or col('pattern_b1') or '#8A8577', col('shorts1') or '#16181D']
    if colours[0] == colours[1]: colours[1] = '#16181D' if colours[0] != '#16181D' else '#FFFFFF'
    return country or '', lg, colours

def club_crest(title):
    """Crest from the club infobox (en.wikipedia-hosted, non-free logos)."""
    c = canon(title)
    text = next((pg['text'] for pg in clubpages.values() if canon(pg['canon']) == c), None)
    if text is None: text = (clubinfo.get(c) or clubinfo.get(title) or {}).get('text', '')
    i = text.lower().find('{{infobox football club')
    if i < 0: return None
    f = image_of(text[i:i + 4000])
    if not f: return None
    wiki = 'commons' if credits.get(f, {}).get('commons') else 'en'
    return [thumb_url(wiki, f, 330), f]

# ---------- players ----------
skip_sec = {'Notable former players', 'Retired numbers'}
out_players, images, stats = [], {}, Counter()
seen_ids = set()
for title, entries in squad.items():
    entries = [e for e in entries if e['sec'] not in skip_sec]
    if not entries: continue
    pg = pages.get(title)
    if not pg or not pg.get('box'): stats['no_page'] += 1; continue
    ctitle = pg['canon']
    if ctitle in core_wiki or title in core_wiki: stats['core'] += 1; continue
    f = infobox_fields(pg['box'])
    name = re.sub(r'\s*\(.*?\)$', '', ctitle)
    pid = slug(name)
    if pid in core_ids: stats['core'] += 1; continue
    if pid in seen_ids:
        pid = slug(ctitle)
        if pid in seen_ids or pid in core_ids: stats['dup'] += 1; continue
    e = entries[0]
    nat = NAT_ALIAS.get(e['nat'].upper(), e['nat'].upper())
    if nat not in COUNTRY: stats['nat?' + nat] += 1; continue
    pos = e['pos'].upper()
    if pos not in ('GK', 'DF', 'MF', 'FW'): stats['pos?'] += 1; continue
    born = birth_year(f)
    if not born: stats['born?'] += 1; continue
    caps, goals = senior_caps(f)
    # career
    spells = []
    for k in sorted([k for k in f if re.match(r'clubs\d+$', k)], key=lambda k: int(k[5:])):
        n = k[5:]
        v = f[k]
        t = link_target(v)
        y = years(f.get('years' + n, ''))
        if not t or not y: continue
        loan = '→' in v or '(loan)' in v or '&rarr;' in v
        label = re.search(r'\[\[[^\]|]*\|([^\]]+)\]\]', v)
        cid = club_id_for(t, label.group(1) if label else None)
        if not cid: continue
        spells.append([cid, y[0], y[1], loan])
    # current club from the squad listing
    cur_title = clubpages[e['club']]['canon']
    cur_id = club_id_for(cur_title)
    if not cur_id: stats['no_club'] += 1; continue
    on_loan_out = bool(re.search(r'loan', e['sec'], re.I)) or 'loan' in e.get('other', '').lower()
    if not any(s[0] == cur_id and s[2] is None and not s[3] for s in spells):
        # close stale open spells (infobox not updated), then add the club they're registered with
        if not on_loan_out:
            for s in spells:
                if s[2] is None and not s[3]: s[2] = NOW
            spells.append([cur_id, max([NOW] + [s[1] for s in spells if s[1]]) if not spells else max(s[1] for s in spells), None, False])
        elif not any(s[0] == cur_id for s in spells):
            spells.append([cur_id, NOW, None, False])
    if not spells: stats['no_career'] += 1; continue
    # merge consecutive duplicate spells
    car = []
    for s in spells:
        if car and car[-1][0] == s[0] and car[-1][3] == s[3] and car[-1][2] is not None and (s[1] - car[-1][2]) <= 1:
            car[-1][2] = s[2]
        else:
            car.append(s)
    hon = honours(pg.get('hon', ''))
    lg = team_league.get(canon(cur_title), 'OTHER')
    w = {'BDO': 9, 'WC': 5, 'UCL': 5, 'EURO': 3, 'COPA': 3, 'AFCON': 2, 'EL': 1, 'ENG': 2, 'ESP': 2, 'ITA': 2, 'GER': 2, 'FRA': 1}
    rating = 62 + LEAGUE_W.get(lg, 0) + min(10, caps / 10) + sum(w[h] for h in hon)
    if pos == 'FW': rating += min(3, goals / 12)
    if re.search(r'reserve|academy|youth|under|u2|u1|primavera|jong|next gen|futuro|campus|\bii\b', e['sec'], re.I): rating -= 6
    if NOW - born <= 19: rating -= 3
    rating = max(58, min(93, round(rating)))
    try: num = int(re.sub(r'\D', '', e['no']) or 0)
    except ValueError: num = 0
    career = ','.join(('~' if s[3] else '') + f"{s[0]}:{s[1]}-{'' if s[2] is None else s[2]}" for s in car)
    wiki = ctitle.replace(' ', '_')
    out_players.append('|'.join([name, nat, pos, str(born), str(num), str(caps), str(goals), career, ' '.join(hon), wiki if wiki != name.replace(' ', '_') else '', str(rating)]))
    seen_ids.add(pid)
    img = image_of(pg['box'])
    cr = credits.get(img) if img else None
    if cr and cr.get('free'):
        images[pid] = [thumb_url('commons', img, 330), img, cr.get('artist') or '', cr.get('license') or '']
    stats['ok'] += 1

# club metadata
gen_clubs, crests = [], {}
for cid, c in new_clubs.items():
    country, lg, colours = page_info(c['title'])
    good = [l for l, _ in c['labels'].most_common() if len(l) <= 28 and not re.search(r'[\[\]{}]|\b(II|B|U-?\d\d|Reserves|Youth|Academy|Jong|Primavera)\b', l)]
    name = good[0] if good else short_name(c['title'])
    name = re.sub(r"'''?|<br\s*/?>", ' ', name).strip()
    gen_clubs.append([cid, name, country, lg, colours[0], colours[1], c['title'].replace(' ', '_')])
    crest = club_crest(c['title'])
    if crest: crests[cid] = crest
# Promoted clubs: an existing club now playing in a higher league.
league_up = {}
for t, lg in team_league.items():
    cid = existing.get(t)
    if cid and RANK.get(lg, 9) < RANK.get(existing_league.get(cid, 'OTHER'), 9):
        league_up[cid] = lg

def ts_str(s): return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
with open(os.path.join(ROOT, 'src/data/players.gen.ts'), 'w') as fh:
    fh.write('// GENERATED by scripts/players/build.py from Wikipedia squad lists and infoboxes. Do not edit by hand.\n')
    fh.write('// Club tuple: id, name, country, league, colour, colour, wiki title.\n')
    fh.write('/* eslint-disable */\n')
    fh.write("import type { LeagueId } from './types';\n")
    fh.write('export const GEN_CLUBS: [string, string, string, LeagueId, string, string, string][] = [\n')
    for c in gen_clubs: fh.write('[' + ','.join(ts_str(x) for x in c) + '],\n')
    fh.write('];\n')
    fh.write('export const GEN_LEAGUE_UP: Record<string, LeagueId> = ' + json.dumps(league_up) + ';\n')
    fh.write('/** name|nat|pos|born|shirt|caps|intlGoals|career|honours|wiki|rating */\n')
    fh.write('export const GEN_PLAYERS = `\n' + '\n'.join(p.replace('`', "'").replace('\\', '') for p in out_players) + '\n`;\n')
    fh.write('/** id -> [thumb url, file, artist, licence] (free-licensed Commons photos only) */\n')
    fh.write('/** club id -> [thumb url, file] */\n')
    fh.write('export const GEN_CRESTS: Record<string, [string, string]> = ' + json.dumps(crests, ensure_ascii=False, separators=(',', ':')) + ';\n')
    fh.write('export const GEN_IMAGES: Record<string, [string, string, string, string]> = ' + json.dumps(images, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(json.dumps(stats.most_common(30)))
print('players', len(out_players), 'new clubs', len(gen_clubs), 'images', len(images), 'crests', len(crests), 'promoted', league_up)
