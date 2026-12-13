from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [1280,375]:
  p=b.new_page(viewport={'width':width,'height':900})
  p.goto('http://localhost:3000/#subjects')
  p.click('[data-act=enter]')
  p.click("[data-act=skip]")
  p.wait_for_function('document.images.length===10 && [...document.images].every(i=>i.naturalWidth===512)')
  for step in range(3):
   if step:p.click('[data-act=transform]');p.wait_for_timeout(1200)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.evaluate('getComputedStyle(document.querySelector(".faces img")).opacity')==str(1-step%2)
  p.evaluate("async()=>{for(const n of ['click','tab','flip','enter'])await effect(n)}")
  print(width,p.evaluate("ctx.state"),p.evaluate("fx?.name"))
