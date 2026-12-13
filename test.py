from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [1360,375]:
  p=b.new_page(viewport={'width':width,'height':930})
  p.on("pageerror",lambda e:print(e))
  p.set_default_timeout(8000)
  p.clock.set_fixed_time("2026-12-13T20:59:50Z")
  p.goto('http://localhost:3000/')
  p.click("[data-act=enter]");p.click("[data-act=skip]");p.click("[data-act=reveal]")
  p.click('.row');p.keyboard.press('Escape');p.reload();p.click("[data-act=enter]")
  assert 'ПРОЧИТАНО' in p.inner_text('.recent')
  p.click('[href="#archive"]');p.click('[data-filter=locked]');assert p.locator('.row:disabled').count()==4
  p.click('[data-filter=open]');p.fill('input','AR-001');assert p.locator('.row').count()==1
  p.click('[data-act=search]');p.fill('dialog input','Ева Домек');p.click('dialog .person');p.keyboard.press('Escape')
  p.click('[href="#subjects"]');p.wait_for_selector('main .person');assert p.locator('main .person').count()==5
  p.clock.set_fixed_time("2026-12-13T21:00:02Z");p.evaluate('refresh()');p.click('[href="#daily"]');p.wait_for_selector('.grid:nth-of-type(2)');assert p.locator('.sign').count()==2
  for page in ['home','daily','archive','subjects']:
   p.click('nav [href="#'+page+'"]')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),page
  print(width,'ok')
