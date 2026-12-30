"""Build the one-column resume PDFs from site/resume/index.html.

    python3 scripts/build-resume-pdf.py

The web page is the only place to edit the resume. Every PDF has the same text; only
the portfolio link differs. To add a landing, add its folder name to LANDINGS.
Needs the Python packages reportlab and beautifulsoup4.
"""
from pathlib import Path
import hashlib
import html
import re
from bs4 import BeautifulSoup
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph

LANDINGS = ['workboard', 'workframe', 'workstory']  # private landings that get their own PDF

ROOT = Path(__file__).resolve().parents[1]
RESUME_DIR = ROOT / 'site/resume'
SOURCE = RESUME_DIR / 'index.html'
PUBLIC_URL = 'https://vickywang.me/'
rendered = SOURCE.read_text(encoding='utf-8')
soup = BeautifulSoup(rendered, 'html.parser')
css = (ROOT / 'site/site.css').read_text(encoding='utf-8')


def token(name):
    value = re.search(r'--' + re.escape(name) + r':\s*([^;]+);', css).group(1)
    return token(value[6:-1]) if value.startswith('var(--') else value


INK, MUTED, ACCENT, RULE = [HexColor(token(k)) for k in ('ink', 'ink-muted', 'accent', 'line')]
LEFT, WIDTH, TOP, BOTTOM = 40, 532, 763, 30


def text(el):
    return re.sub(r'\s+', ' ', el.get_text(' ', strip=True)).strip()


def build_resume(out, portfolio_url):
    # Standard Helvetica (not embedded) keeps the text readable for application systems.
    c = canvas.Canvas(str(out), pagesize=(612, 792), invariant=True)
    c.setTitle('Vicky Wang - Product Designer')
    c.setAuthor('Vicky Wang')
    y = TOP

    def para(content, size=10, leading=12.9, color=MUTED, bold=False, indent=0, after=0, bullet=None):
        nonlocal y
        content.encode('cp1252')  # fail loudly on a character standard fonts cannot show
        style = ParagraphStyle('p', fontName='Helvetica-Bold' if bold else 'Helvetica', fontSize=size,
                               leading=leading, textColor=color, leftIndent=indent, bulletIndent=3,
                               bulletFontName='Helvetica', bulletFontSize=size, bulletColor=MUTED)
        p = Paragraph(content, style, bulletText=bullet)
        _, height = p.wrap(WIDTH, 1000)
        p.drawOn(c, LEFT, y - height)
        y -= height + after

    def section(title):
        nonlocal y
        y -= 9
        c.setStrokeColor(RULE)
        c.setLineWidth(.6)
        c.line(LEFT, y, LEFT + WIDTH, y)
        y -= 8
        para(title, 10.5, 13, ACCENT, True, after=2.5)

    def heading(entry):
        h3 = entry.select_one('h3')
        name = html.escape(text(h3).split('—')[0].strip())
        role = html.escape(text(h3.select_one('span')).lstrip('— '))
        date = html.escape(text(entry.select_one('.resume-job-date')))
        return f'<b>{name}</b>, {role}  |  {date}'

    para(html.escape(text(soup.select_one('.resume-hero h1'))), 23, 27, INK, True, after=3)
    para(html.escape(text(soup.select_one('.resume-subtitle'))), 11, 15, INK)

    contact = []
    for item in soup.select_one('.resume-contact-info').find_all(['span', 'a'], recursive=False):
        href, label = item.get('href'), text(item)
        if href == PUBLIC_URL:
            href = portfolio_url
        if href and href.startswith('http'):  # show the address, not just a name
            label = re.sub(r'^https?://(www\.)?', '', href).rstrip('/')
        label = html.escape(label)
        contact.append(f'<link href="{html.escape(href, quote=True)}">{label}</link>' if href else label)
    para('  |  '.join(contact), 10, 14, ACCENT)

    section('Profile')
    para(html.escape(text(soup.select_one('.resume-profile'))))

    section('Experience')
    for i, job in enumerate(soup.select('.resume-job')):
        y -= 5 if i else 0
        para(heading(job), 10.5, 14, INK, after=2)
        for li in job.select('.resume-job-list li'):
            strong = li.select_one('strong')
            body = html.escape(text(li), quote=False)
            if strong:
                label = html.escape(text(strong), quote=False)
                body = f'<font color="{token("ink")}"><b>{label}</b></font>' + body[len(label):]
            para(body, indent=14, after=2.8, bullet='\u2022')

    section('Education')
    for edu in soup.select('.resume-edu'):
        para(heading(edu), 10, 13, INK)

    section('Skills and tools')
    para('<b>Focus:</b> ' + html.escape(', '.join(text(p) for p in soup.select('.resume-pill')), quote=False))
    para('<b>Tools:</b> ' + html.escape(text(soup.select_one('.resume-tools')).replace(' · ', ', '), quote=False))

    assert y > BOTTOM, f'The resume no longer fits one page ({BOTTOM - y:.0f} pt too long). Shorten the text.'
    c.save()
    print(f'Created {out.relative_to(ROOT)} -> {portfolio_url}')


if __name__ == '__main__':
    public_pdf = RESUME_DIR / 'resume.pdf'
    build_resume(public_pdf, PUBLIC_URL)
    for name in LANDINGS:
        build_resume(RESUME_DIR / f'Vicky_Wang_Resume_{name}.pdf', f'{PUBLIC_URL}{name}/')
    version = hashlib.sha256(public_pdf.read_bytes()).hexdigest()[:12]
    updated = re.sub(r'/resume/resume\.pdf(?:\?v=[^"\s]+)?', f'/resume/resume.pdf?v={version}', rendered)
    if updated != rendered:
        SOURCE.write_text(updated, encoding='utf-8')
