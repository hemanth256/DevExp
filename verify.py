from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import urlsplit

dist=Path(__file__).resolve().parent/'dist'
pages=list(dist.rglob('*.html'))
entries=json.loads((dist.parent/'src/writing/entries.json').read_text())
projects=json.loads((dist.parent/'src/profile.json').read_text())['projects']
assert len(pages)==9+len(projects)+len(entries)
for entry in entries:
    assert (dist/'writing'/(entry['slug']+'.html')).is_file()

class Check(HTMLParser):
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        for key in ('src','href'):
            url=urlsplit(a.get(key) or '')
            if url.scheme or url.netloc or not url.path: continue
            assert (self.page.parent/url.path).is_file(), (self.page,url.path)
            if url.path.endswith('.pdf'):
                assert self.page.name=='about.html'
                self.resume=True
        if tag=='h1': self.headings+=1

for page in pages:
    checker=Check()
    checker.page=page
    checker.headings=0
    checker.resume=False
    checker.feed(page.read_text())
    assert checker.headings==1
    assert checker.resume == (page.name=='about.html')
assert len(list((dist/'projects').glob('*.html')))==len(projects)
print('Verified all documents, local links and assets, project routes, and résumé placement.')
