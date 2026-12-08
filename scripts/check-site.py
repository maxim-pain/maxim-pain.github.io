#!/usr/bin/env python3
"""Dependency-free checks for the committed GitHub Pages output."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from collections import Counter
import json,re,sys
ROOT=Path(__file__).resolve().parents[1]
PAGES=['index.html','projects.html','resume.html','contact.html','404.html']
errors=[]
class Page(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True);self.ids=[];self.refs=[];self.h1=0;self.main=0;self.canonical=[];self.meta={};self.lang=None;self.script=None;self.json=[];self.jsonparts=[]
 def handle_starttag(self,tag,attrs):
  names=[n for n,v in attrs]
  if len(names)!=len(set(names)):errors.append('Duplicate attribute on '+tag)
  a=dict(attrs)
  if a.get('id'):self.ids.append(a['id'])
  for key in ['href','src']:
   if a.get(key):self.refs.append(a[key])
  if tag=='html':self.lang=a.get('lang')
  if tag=='h1':self.h1+=1
  if tag=='main':self.main+=1
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if tag=='meta':self.meta[a.get('name') or a.get('property')]=a.get('content')
  if tag=='img' and ('alt' not in a or not a.get('width') or not a.get('height')):errors.append('Image missing alt/size')
  if tag=='button' and a.get('type')!='button':errors.append('Button missing explicit type')
  if tag=='script' and a.get('type')=='application/ld+json':self.script=True;self.jsonparts=[]
 def handle_data(self,data):
  if self.script:self.jsonparts.append(data)
 def handle_endtag(self,tag):
  if tag=='script' and self.script:
   self.json.append(''.join(self.jsonparts));self.script=False
pages={}
for name in PAGES:
 p=Page();p.feed((ROOT/name).read_text());pages[name]=p
 if p.lang!='en' or p.h1!=1 or p.main!=1:errors.append(name+': language or landmarks incorrect')
 if len(p.canonical)!=1 or not p.meta.get('description') or not p.meta.get('og:image'):errors.append(name+': metadata missing')
 for id,n in Counter(p.ids).items():
  if n>1:errors.append(name+': duplicate id '+id)
 for item in p.json:
  try:json.loads(item)
  except ValueError:errors.append(name+': invalid structured data')
 text=(ROOT/name).read_text()
 if 'pain.max@gmail.com' in text or 'From bare metal to' in text:errors.append(name+': stale positioning/contact')
 if 'tel:+972544752283' not in text:errors.append(name+': clickable phone missing')
 if name=='index.html' and 'Call +972 54-475-2283' not in text:errors.append('Homepage call action missing')
for name,p in pages.items():
 for ref in p.refs:
  u=urlsplit(ref)
  if u.scheme or u.netloc:continue
  if u.path.startswith('/'):errors.append(name+': nonportable absolute asset/link '+ref);continue
  target=(ROOT/unquote(u.path)) if u.path else ROOT/name
  if not target.exists():errors.append(name+': missing target '+ref);continue
  if u.fragment and target.name in pages and unquote(u.fragment) not in pages[target.name].ids:errors.append(name+': missing anchor '+ref)
css=(ROOT/'assets/style.css').read_text()
for ref in re.findall(r'url\([\'\"]?([^\)\'\"]+)',css):
 if not urlsplit(ref).scheme and not (ROOT/'assets'/ref).exists():errors.append('Missing CSS asset '+ref)
for name in ['.nojekyll','assets/Max-Pain-CV.pdf','assets/Max-Pain-CV-Detailed.pdf','assets/Max-Pain-Resume.pdf','assets/max-pain.vcf']:
 if not (ROOT/name).exists():errors.append('Missing deployment file '+name)
roles=json.loads((ROOT/'data/career.json').read_text())
assert len(roles)==13
if not any('CAN traffic transported over Ethernet' in str(r) for r in roles):errors.append('CAN over Ethernet missing')
if not any('Elisra' in str(r) for r in roles):errors.append('Motion-control evidence missing')
if any(x in (ROOT/'index.html').read_text() for x in ['EtherCAT','Testimonials']):errors.append('Unexpected unsupported claims')
if errors:
 print('\n'.join(errors));sys.exit(1)
print('PASS: five pages, local links/anchors, JSON-LD, contact consistency, GitHub Pages files and career data.')
