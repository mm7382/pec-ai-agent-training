"""Notify only newly published, listed, public pages. No reader data."""
import os, re, json, subprocess, time
from html.parser import HTMLParser
from xml.etree import ElementTree as ET
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser

HOST = "mm7382.github.io"
ROOT = "https://" + HOST + "/"
BASE = ROOT + "pec-ai-agent-training/"
KEY = "6f20f982419526c25ab40f4e12c501ac"  # public site ownership file

class Tags(HTMLParser):
    canonical = None
    blocked = False
    def handle_starttag(self, tag, pairs):
        a = dict(pairs)
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical = a.get('href')
        if tag == 'meta' and a.get('name','').lower() in ('robots','bingbot','googlebot'):
            if re.search(r'noindex|none',a.get('content','').lower()):
                self.blocked = True

def get(url):
    with urlopen(url,timeout=10) as r:
        if r.status != 200 or r.geturl() != url or re.search('noindex|none',r.headers.get('X-Robots-Tag','').lower()):
            raise ValueError('Not publicly indexable')
        return r.read().decode()

def eligible(name):
    return bool(re.fullmatch(r'(journal-|discussion-cards|same-lucy|eden-decision-replay)[a-z0-9-]*\.html',name) and not re.search('preview|draft|private|^journal-test-',name))

def main():
    before=os.environ['BEFORE']
    if not re.fullmatch('[0-9a-f]{40}',before):
        raise ValueError('Missing prior revision')
    def diff(kind):
        return subprocess.check_output(['git','diff','--name-only','--diff-filter='+kind,before,'HEAD'],text=True).splitlines()
    new={f for f in diff('A') if eligible(f)}
    # Only backfill the two published Lucy pages on the migration commit.
    if before=='1166697da6b558455d3d739509fb5344fa0fd669' and 'scripts/notify-new-pages.py' in diff('M'):
        new.update(['same-lucy.html','same-lucy-en.html'])
    if not new:
        print('No new pages')
        return
    if len(new)>20:
        raise ValueError('Review bulk change')
    if get(ROOT+KEY+'.txt').strip()!=KEY:
        raise ValueError('Public site verification failed')
    robots=RobotFileParser()
    robots.parse(get(ROOT+'robots.txt').splitlines())
    ready=set()
    for delay in [0,20,40,60,90]:
        time.sleep(delay)
        listed={n.text for n in ET.fromstring(get(BASE+'sitemap.xml')).findall('.//{*}loc')}
        for url in sorted({BASE+f for f in new}-ready):
            if url not in listed or not robots.can_fetch('bingbot',url):
                continue
            try:
                tags=Tags()
                tags.feed(get(url))
                if tags.canonical==url and not tags.blocked:
                    ready.add(url)
            except (OSError,ValueError):
                continue
        if len(ready)==len(new):
            break
    if ready:
        payload=json.dumps(dict(host=HOST,key=KEY,urlList=sorted(ready))).encode()
        req=Request('https://api.indexnow.org/indexnow',data=payload,headers={'Content-Type':'application/json; charset=utf-8'})
        with urlopen(req,timeout=20) as res:
            print('IndexNow receipt',res.status,sorted(ready))
            if res.status not in (200,202):
                raise ValueError('Check receipt')
    if len(ready)!=len(new):
        raise ValueError('Skipped pages: '+str(sorted({BASE+f for f in new}-ready)))

if __name__=='__main__':
    main()
