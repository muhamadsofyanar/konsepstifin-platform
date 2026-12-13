import re
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
cs=json.loads(Path('src/app/belajar/akademi/courses.json').read_text())
assert len(cs)==50 and sum(len(c['lessons']) for c in cs)==343
for c in cs:
 for q in c['bank']: assert len(q)==6 and q[-1] in range(1,5) and all(q)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=browser.new_page()
 p.set_default_timeout(2400)
 p.on('pageerror',lambda e:print(e))
 p.route('https://**/*',lambda r:r.abort())
 p.goto(Path('Akademi-STIFIn.html').resolve().as_uri())
 def click(s):p.locator('button').filter(has_text=s).first.click()
 def exam(c):
  for j,q in enumerate(c['bank']):
   t=p.locator('article h3').inner_text()
   x=next(x for x in c['bank'] if ' '.join(re.sub(r'^\s*\d+[.)]\s+', '',x[0]).split())==' '.join(t.split()))
   p.locator('.option12').nth(x[5]-1).click()
   click('Berikutnya' if j<49 else 'Lihat hasil')
  assert '100%' in p.locator('article').inner_text()
 for c in cs[:2]:
  click(c['title']);click('Ujian akhir');assert p.locator('article button').is_disabled()
  click('Kelas pra');click('Mulai simulasi');first=p.locator('article h3').inner_text()
  exam(c);click('Ulangi dengan');assert first!=p.locator('article h3').inner_text()
  click('1. '+c['lessons'][0][0])
  for l in c['lessons']:click('Tandai selesai')
  click('Mulai ujian akhir');exam(c)
  print(c['title'],'PASS')
 p.reload();p.wait_for_timeout(250);assert '50/50' in p.locator('article').inner_text()
 p.locator('summary').first.click();p.locator('[name=label]').fill('Angkatan 1');click('Buka simulasi');assert 'Angkatan 1' in p.locator('.hero12').inner_text()
 p.locator('[name=url]').first.fill('https://youtu.be/abcdefghijk');click('Simpan video');click('Buka sesi 1')
 assert 'abcdefghijk' in p.locator('iframe').get_attribute('src')
 p.locator('summary').first.click()
 p.set_viewport_size({'width':375,'height':800})
 for c in cs[2:]:
  p.locator('input[type=search]').fill(c['title'])
  p.get_by_role('button',name=c['title'],exact=True).first.click()
  assert p.locator('h1').inner_text()==c['title']
  assert p.evaluate('document.documentElement.scrollWidth<=375'),c['title']
 print('PASS 50 kelas · mobile · skor · acak ulang · video')
 browser.close()
