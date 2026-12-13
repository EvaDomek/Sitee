from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [1280,375]:
  p=b.new_page(viewport={'width':width,'height':820})
  p.on('pageerror',lambda e: print(e))
  p.set_default_timeout(12000)
  p.goto('http://localhost:3000/#subjects')
  def click(action):p.click('[data-act="'+action+'"]')
  click('enter')
  p.wait_for_function('document.querySelector("video")?.currentTime>.1')
  print(width,p.eval_on_selector('video','v=>[v.currentSrc,v.videoWidth,v.videoHeight]'))
  p.eval_on_selector('video','v=>v.currentTime=v.duration-.4')
  p.wait_for_selector('.people')
  for mode in ['normal','magic']:
   if mode=='magic':click('transform')
   for i,key in enumerate(['eva','midori','hotaru','hikari','rei']):
    click('SUBJECT-00'+str(i+1))
    p.wait_for_function('document.querySelector(".banner img")?.naturalWidth>0')
    assert key+'-'+mode in p.get_attribute('.banner img','src')
    if not i:
     p.click('.banner');p.wait_for_selector('.fullArt');p.keyboard.press('Escape')
    p.keyboard.press('Escape')
  click('transform')
  p.wait_for_function('phrase.dataset.clip==="revert" && phrase.currentTime>0')
  p.reload();click('intro');click('skip');p.wait_for_selector('.people')
  p.close()
