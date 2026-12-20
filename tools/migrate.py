"""Migration ponctuelle : découpe l'ancienne page unique (index.html) en
fragments source bilingues, un par section, dans src/sections/.
À n'exécuter qu'une fois : ensuite, on modifie directement les fragments."""
import pathlib, re
from bs4 import BeautifulSoup

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'src/_legacy/index.html').read_text(encoding='utf8')
soup = BeautifulSoup(html, 'html.parser')
out = root / 'src' / 'sections'
out.mkdir(parents=True, exist_ok=True)

def inner(tag):
    return ''.join(str(c) for c in tag.contents) if tag else ''

n = 0
for sec in soup.select('main section.section-wrap'):
    sid = sec['id']
    head = sec.find('header', class_='sec-head')
    kicker = head.select_one('.kicker')
    if kicker:
        for c in kicker.select('.chap-num'):
            c.decompose()
    h2 = head.find('h2')
    photo = head.select_one('.sec-photo img')
    intro = head.select_one('.intro-band')
    body = sec.select_one('div.content')
    attrs = f'data-id="{sid}"'
    if photo:
        attrs += f' data-photo="{photo["src"]}"'
        pos = re.search(r'object-position:([^;"]+)', photo.get('style', ''))
        if pos:
            attrs += f' data-photo-pos="{pos.group(1).strip()}"'
    parts = [f'<section {attrs}>']
    if kicker and kicker.get_text(strip=True):
        parts.append(f'<div class="kicker">{inner(kicker)}</div>')
    parts.append(f'<h2>{inner(h2)}</h2>')
    if intro:
        lead = intro.find('p') or intro
        parts.append(f'<div class="lead">{inner(lead)}</div>')
    parts.append('<div class="body">')
    parts.append(inner(body))
    parts.append('</div>\n</section>\n')
    (out / f'{sid}.html').write_text('\n'.join(parts), encoding='utf8')
    n += 1

# Mot de la fin (section « final »)
fin = soup.select_one('section.final .bubble')
(out / 'abenteuer.html').write_text(
    f'<section data-id="abenteuer">\n<div class="body">{inner(fin)}</div>\n</section>\n', encoding='utf8')
print(n + 1, 'fragments')
