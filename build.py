"""Build the portfolio pages from the editable profile and templates."""
from pathlib import Path
from html import escape
import json
import re

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
SRC = ROOT / "src"
profile = json.loads((SRC / "profile.json").read_text())
projects = profile["projects"]
chat = (SRC / "chat.html").read_text()
links = {"Home": "index.html", "Projects": "projects.html", "R&amp;D": "research.html", "Case studies": "case-studies.html", "Experience": "experience.html", "Achievements": "achievements.html", "Testimonials": "testimonials.html", "About": "about.html", "Contact": "contact.html"}
brand = 'Hemanth'

def page(filename, section, title, description, body, slug=""):
    base = "../" if "/" in filename else ""
    def nav_link(label):
        active = ' class="active" aria-current="page"' if label == section else ''
        return f'<a href="{base}{links[label]}"{active}>{label}</a>'
    nav = ''.join(nav_link(label) for label in ("Projects", "R&amp;D", "Case studies"))
    personal = ("About", "Experience", "Achievements", "Testimonials")
    selected = ' class="selected"' if section in personal else ''
    nav += f'<details class="profile-nav"><summary{selected}>Profile</summary><div>' + ''.join(nav_link(label) for label in personal) + '</div></details>'
    nav += nav_link("Contact")
    scripts = ["site.js", "knowledge.js", "orbit.js"] + (["contact.js"] if section == "Contact" else [])
    if filename in ("index.html","contact.html","testimonials.html"):
        scripts.append("submissions.js")
    if filename in ("index.html","testimonials.html"):
        scripts.append("reflections.js")
    script_tags = "".join(f'<script defer src="{base}{f}"></script>' for f in scripts)
    html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#efeffa"><meta name="description" content="{escape(description,quote=True)}"><meta property="og:title" content="{escape(title,quote=True)} · V Hemanth"><meta property="og:description" content="{escape(description,quote=True)}"><meta property="og:type" content="website"><title>{escape(title)} · V Hemanth</title><link rel="stylesheet" href="{base}style.css">{script_tags}</head>
<body data-base="{base}" data-route="{filename}" data-project="{slug}"><a class="skip" href="#content">Skip to content</a><header><a class="brand" href="{base}index.html" aria-label="Hemanth home">{brand}</a><nav id="mainnav" aria-label="Primary">{nav}</nav><button class="menu" aria-expanded="false" aria-controls="mainnav" aria-label="Toggle navigation">☰</button></header><main id="content">{body}</main><footer><a class="brand" href="{base}index.html">Hemanth</a><span>Palakkad, Kerala · India</span><a href="mailto:hemanthmannattil@gmail.com">Email Hemanth</a></footer>{chat}</body></html>'''
    dest=OUT/filename
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(html)

def art(p,base=""):
    if p.get("pic"):
        return f'<div class="art"><img src="{base}art/{p["pic"]}.webp" alt="{escape(p["n"])} concept illustration" loading="lazy"></div>'
    return f'<div class="art abstract {p["slug"]}"><i data-i="{p["i"]}"></i></div>'

def card(p):
    return f'<a class="card" data-track="{p["track"]}" href="projects/{p["slug"]}.html">{art(p)}<div class="cardbody"><p class="cat">{p["track"]} · {p["c"]}</p><h3>{p["n"]}</h3><p>{p["d"]}</p><span class="card-stage">{p["stage"]}</span></div></a>'

def title(k,h,d):
    return f'<section class="pagehead"><div><p class="eyebrow">{k}</p><h1>{h}</h1><p class="lede">{d}</p></div></section>'

entries = json.loads((SRC / "writing/entries.json").read_text())
hero=(SRC/"hero.html").read_text()
home = hero + (SRC / "featured.html").read_text()
if entries:
    latest = entries[0]
    home += f'''<section class="sec journal-feature"><div><p class="eyebrow">LATEST {escape(latest["type"]).upper()}</p><h2>{escape(latest["title"])}</h2><p>{escape(latest["summary"])}</p><a class="btn black" href="writing/{escape(latest["slug"])}.html">Read the {escape(latest["type"]).lower()}</a></div><img src="art/{escape(latest["image"])}" alt="{escape(latest["image_alt"])}" loading="lazy"></section>'''
home += (SRC / "home-sections.html").read_text().replace("<!-- journey -->", (SRC / "experience.html").read_text())
testimonial_cards = []
selectors = []
for index, item in enumerate(json.loads((SRC / "testimonials.json").read_text())):
    quote, author, role = (escape(item[key]) for key in ("quote", "name", "role"))
    initials = escape("".join(word[0] for word in item["name"].split()[:2]).upper())
    avatar = f'<span class="author-monogram">{initials}</span>'
    if item.get("photo"):
        photo = escape(Path(item["photo"]).name, quote=True)
        avatar = f'<img src="art/{photo}" alt="" loading="lazy">'
    testimonial_cards.append(f'<blockquote class="reflection"><p>“{quote}”</p><cite>{avatar}<strong>{author}</strong><small>{role}</small></cite></blockquote>')
    selectors.append(f'<button type="button" data-quote="{index}" aria-label="Read testimonial from {author}">{avatar}</button>')
if not testimonial_cards:
    testimonial_cards.append('<div class="reflection invitation"><p>Worked with me on a project? I’d love to hear which moment stayed with you.</p><div class="inviter"><img src="art/hemanth-portrait.webp" alt=""><strong>V Hemanth</strong><small>Invitation to collaborators</small></div></div>')
spotlight = (SRC / "testimonials.html").read_text().replace("<!-- approved quotes -->", "".join(testimonial_cards)).replace("<!-- selectors -->", "".join(selectors))
home += spotlight.replace("HEADING","h2").replace("<!-- page link -->", '<a class="testimonials-link" href="testimonials.html">View testimonials</a>')
page("testimonials.html", "Testimonials", "Testimonials", "Reflections from Hemanth’s collaborators in engineering and student leadership.", spotlight.replace("HEADING","h1"))
page('index.html','Home','Engineering at the edge','V Hemanth’s portfolio of intelligent hardware, embedded sensing and robotics.',home)
index=title('PROJECT INDEX','Engineering projects','Explore silicon designs, sensing hardware and software research across robotics and health technology.')+'<section class="sec collection" aria-label="All projects"><div class="filters" role="group" aria-label="Filter projects" hidden><button aria-pressed="true">All</button><button aria-pressed="false">Hardware</button><button aria-pressed="false">Software</button><span aria-live="polite"></span></div><div class="cards">'+''.join(card(p) for p in projects)+'</div></section>'
page('projects.html','Projects','Projects','Explore hardware and software projects by V Hemanth.',index)

bio=(SRC/'portrait.html').read_text()
facts=''.join(f'<article class="fact"><h3>{n}</h3><p>{d}</p></article>' for n,d in profile["facts"])
bio+='<section class="sec about"><div><h2>From logic gates to living systems</h2><p>My work begins with a hardware question. How can a chip detect its own faults? What can two sensors tell us about a breath? I explore those questions through RTL design, FPGA prototypes and embedded intelligence.</p><div class="actions"><a class="btn black" href="Hemanth-Resume.pdf" download><i data-i="file"></i>Download résumé</a><a class="btn" href="https://www.linkedin.com/in/hemanthv2004/" target="_blank" rel="noopener">LinkedIn</a></div></div><div>'+facts+'</div></section>'
page('about.html','About','About','Hemanth’s background, education, engineering tools, leadership and résumé.',bio)
contact=title('CONTACT','Let’s build something','Tell me what you’re working on and how I can help.') + (SRC / 'contact-form.html').read_text()
page('contact.html','Contact','Contact','General, project and startup enquiries for V Hemanth.',contact)
for i,p in enumerate(projects):
    tags=''.join(f'<span class="tag">{t}</span>' for t in p["tech"].split(', '))
    steps=''.join(f'<li>{step}</li>' for step in p["flow"])
    case_link = '<a class="study-link" href="../writing/sentinelcore-in-field-diagnostics.html">Read the verification case study</a>' if p["slug"] == "sentinelcore" else ""
    next_project=projects[(i+1)%len(projects)]
    body=f'''<section class="casehead"><div class="casewrap"><div><a class="crumb" href="../projects.html">Projects</a><p class="eyebrow">{p["c"]}</p><h1>{p["n"]}</h1><p class="lede">{p["d"]}</p></div>{art(p,"../")}</div></section>
<section class="sec brief" aria-label="Project overview"><div><p class="eyebrow">STAGE</p><strong>{p["stage"]}</strong></div><div><p class="eyebrow">MY CONTRIBUTION</p><strong>{p["contribution"]}</strong></div><div><p class="eyebrow">EVIDENCE TO DATE</p><p>{p["evidence"]}</p></div></section><section class="sec casestudy"><div class="story"><p class="eyebrow">ENGINEERING QUESTION</p><h2>{p["question"]}</h2><p>{p["problem"]}</p><h3>Inside the design</h3><p>{p["approach"]}</p><p>{p["detail"]}</p><ol class="flow">{steps}</ol><h3>Development status</h3><p>{p["status"]}</p></div><aside class="caseinfo"><h3>Tools &amp; technologies</h3><div>{tags}</div><hr><h3>Explore this project</h3>{case_link}<button class="btn askproject"><i data-i="spark"></i>Discuss with Orbit</button></aside></section><section class="sec next"><a class="btn" href="../projects.html">All projects</a><a href="{next_project["slug"]}.html">Next project · <strong>{next_project["n"]}</strong></a></section>'''
    page('projects/'+p["slug"]+'.html','Projects',p["n"],p["d"],body,p["slug"])
(OUT/"knowledge.js").write_text('const portfolio = '+json.dumps(profile,ensure_ascii=False,indent=2)+';\n')

# The entry manifest sets the collection order for case studies and blog posts.

collection = title("ENGINEERING JOURNAL", "Case studies &amp; blogs",
                   "Technical reviews and field notes on the hardware behind edge intelligence.")
cards = []
for entry in entries:
    slug = entry["slug"]
    name, kind, summary, image, alt = (escape(entry[key], quote=True) for key in
                                       ("title", "type", "summary", "image", "image_alt"))
    route = f"writing/{slug}.html"
    cards.append(f'<a class="writing-feature" href="{route}"><img src="art/{image}" alt="{alt}"><div><p class="cat">{kind}</p><h2>{name}</h2><p>{summary}</p><span class="btn">Read {kind.lower()}</span></div></a>')
    article = (SRC / "writing" / f"{slug}.html").read_text()
    headings = re.findall(r'<h2 id="([\w-]+)">([^<]+)</h2>', article)
    contents = ''.join(f'<a href="#{anchor}">{heading}</a>' for anchor, heading in headings)
    sidebar = f'<aside aria-label="Table of contents"><p class="eyebrow">ON THIS PAGE</p>{contents}</aside>' if contents else ''
    body = f'''<section class="casehead"><div class="casewrap"><div><a class="crumb" href="../case-studies.html">Case studies &amp; blogs</a><p class="eyebrow">{kind} · V Hemanth</p><h1>{name}</h1><p class="lede">{summary}</p></div><div class="art"><img src="../art/{image}" alt="{alt}"></div></div></section><section class="sec reading">{sidebar}<article>{article}</article></section>'''
    if 'class="array-demo"' in article:
        body += '<script defer src="../array-demo.js"></script>'
    page(route, "Case studies", entry["title"], entry["summary"], body)
page("case-studies.html", "Case studies", "Case studies & blogs",
     "Engineering case studies and blog posts by V Hemanth.",
     collection + '<section class="sec collection" aria-label="Articles">' + ''.join(cards) + '</section>')

for section, filename, heading, description in [
    ("Achievements", "achievements", "Achievements", "Recognition for research, engineering prototypes and technical innovation"),
    ("Experience", "experience", "Experience", "Student leadership in engineering and entrepreneurship across JCET and IEEE Kerala"),
    ("R&amp;D", "research", "Research &amp; development", "Research questions, experimental approaches and evidence from three engineering investigations")
]:
    body = title("V HEMANTH", heading, description) + (SRC / (filename + ".html")).read_text()
    page(filename + ".html", section, heading.replace("&amp;", "&"), description, body)
