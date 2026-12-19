"""Build the public feed. Do not deploy a partial or unrecognised document."""
from datetime import datetime, timezone
from html import unescape
import json
from pathlib import Path
import re
import sys
import urllib.request

URL = 'https://petitcatalog.com/guides/redemption-codes'

def parse(page):
    section = re.split(r'<h2\b[^>]*>\s*Active codes\s*</h2>', page, flags=re.I)
    if len(section) != 2:
        raise ValueError('Missing active codes heading')
    section = re.split('<h2\\b', section[1], maxsplit=1)[0]
    cards = re.findall(r'<article\b[^>]*>(.*?)</article>', section, re.S)
    if not cards or section.count('<article') != len(cards):
        raise ValueError('Missing or truncated cards')
    result = {}
    for card in cards:
        code = re.search(r'<code\b[^>]*>([A-Za-z0-9_-]{4,48})</code>',card)
        if not code or code[1].upper() in result:
            raise ValueError('Malformed or duplicate code')
        expires = ''
        if re.search(r'\bEnds\b',card):
            end = re.search(r'<time\b[^>]*datetime="([^"]+)"[^>]*>\s*Ends\b',card,re.I)
            if not end:
                raise ValueError('Missing deadline')
            dt = datetime.fromisoformat(end[1].replace('Z','+00:00'))
            if not dt.tzinfo:
                raise ValueError('Unknown timezone')
            expires = dt.astimezone(timezone.utc).isoformat()
        rewards = []
        for li in re.findall(r'<li\b[^>]*>(.*?)</li>',card,re.S):
            reward = ' '.join(unescape(re.sub('<[^>]*>',' ',li)).split())
            if not re.fullmatch(r'×[\d,.]+ [^<>]{1,100}',reward):
                raise ValueError('Unexpected reward')
            rewards.append(reward)
        if not rewards or len(', '.join(rewards))>350:
            raise ValueError('Missing or invalid reward list')
        result[code[1].upper()] = [code[1],', '.join(rewards),expires]
    return list(result.values())

if __name__ == '__main__':
    if len(sys.argv)>1:
        page=Path(sys.argv[1]).read_text('utf8')
    else:
        req=urllib.request.Request(URL,headers={'User-Agent':'Orbita-PetitPlanet/1.0 (+https://yokomide.github.io/petit-planet-orbita/)'})
        with urllib.request.urlopen(req,timeout=30) as resp:
            page=resp.read(3000000).decode('utf8')
    rows=parse(page)
    payload=dict(checked=datetime.now(timezone.utc).isoformat(timespec='seconds'),codes=rows)
    Path('codes.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2),'utf8')
    print('Parsed',len(rows),'redemption codes')
