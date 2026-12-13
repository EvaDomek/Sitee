from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1220,'height':800})
 p.on('pageerror',lambda e:print(e))
 p.set_default_timeout(4000)
 p.goto('http://localhost:3000/')
 def click(a):p.click('[data-act="'+a+'"]')
 p.check('#soundEntry');click('enter');click('skip')
 p.wait_for_function('bg.currentTime>0')
 click('reveal');p.wait_for_function("fx?.name==='flip'")
 p.click('nav a[href="#subjects"]')
 click('transform')
 p.wait_for_function('phrase.currentTime>0')
 for i,name in enumerate(['eva','midori','hotaru','hikari','rei']):
  click('SUBJECT-00'+str(i+1))
  if not i:
   for _ in range(3):click('mask')
   assert 'Хи-хи' in p.inner_text('#reply')
  for j in [0,1]:
   a=p.locator('dialog audio').nth(j)
   assert a.evaluate("a=>a.src").endswith(name+('-theme' if j else '')+'.mp3')
   a.evaluate('a=>a.play()')
   p.wait_for_function('i=>document.querySelectorAll("audio")[i].currentTime>0 && bg.paused',arg=j)
  p.keyboard.press('Escape')
  p.wait_for_function('!bg.paused')
 p.click('nav a[href="#archive"]');p.fill('input','тест');p.press('input','Enter')
 p.wait_for_function("fx?.name==='enter'")
 print('ok')
