import asyncio, json, re
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.async_api import async_playwright, expect

ROOT=Path(__file__).parent
expect.set_options(timeout=15000)
MOCK_SDK='''(() => {
const f = window.fbq; const calls = [];
f.callMethod = function(...args) {
 calls.push(args);
 if (args[0] === 'trackSingle') {
  const u = new URL('https://www.facebook.com/tr/');
  u.searchParams.set('id', args[1]); u.searchParams.set('ev', args[2]);
  u.searchParams.set('dl', location.href); u.searchParams.set('rl', document.referrer);
  u.searchParams.set('eid', args[4].eventID);
  fetch(u.href, {mode:'no-cors',referrerPolicy:'no-referrer'});
 }
};
f.queue.splice(0).forEach(args => f.callMethod(...args));
window.__mockCalls=calls;
})();'''

async def switch_language(page, code):
 await page.get_by_role('navigation',name='Primary',exact=True).get_by_role('button',name=re.compile('Seleccionar idioma|Select language|Seleziona lingua')).click()
 await page.get_by_role('option',name=code,exact=True).click()

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  events=[]; form_posts=[]; scripts=[]; errors=[]
  context=await browser.new_context(viewport={'width':1280,'height':1800}, user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36')
  async def app(route):
   url=route.request.url
   tail=url.split('https://www.clabagency.com',1)[1]
   response=await route.fetch(url='http://localhost:8080'+tail)
   await route.fulfill(response=response)
  await context.route('https://www.clabagency.com/**', app)
  async def sdk(route):
   scripts.append(route.request.url)
   await route.fulfill(status=200, content_type='application/javascript', body=MOCK_SDK)
  await context.route('https://connect.facebook.net/**',sdk)
  async def meta(route):
   events.append({'url':route.request.url,'referrer':route.request.headers.get('referer','')})
   await route.fulfill(status=200,body='')
  await context.route('https://www.facebook.com/**',meta)
  result={'mode':'error'}
  async def form(route):
   if route.request.method=='POST':
    form_posts.append(route.request.url)
    if result['mode']=='error':
     await route.fulfill(status=422,content_type='application/json',body=json.dumps({'errors':[{'message':'Mock rejected'}]}))
    else:
     await route.fulfill(status=200,content_type='application/json',body=json.dumps({'next':'https://formspree.io/thanks'}))
   else: await route.fulfill(status=200,body='{}',content_type='application/json')
  await context.route('https://formspree.io/**',form)
  page=await context.new_page()
  page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   await page.goto('https://www.clabagency.com/contacto?email=private%40example.invalid#private',wait_until='domcontentloaded')
   cookie=page.get_by_role('dialog',name='Tu experiencia, mejor con cookies',exact=True)
   await expect(cookie).to_be_visible()
   assert len(scripts)==0 and len(events)==0
   await cookie.get_by_role('button',name='Personalizar',exact=True).click()
   await expect(cookie.get_by_role('checkbox').filter(visible=True)).to_have_count(3)
   marketing=cookie.get_by_role('checkbox',name=re.compile('Marketing'))
   await expect(marketing).not_to_be_checked()
   await cookie.get_by_role('checkbox',name=re.compile('Analíticas')).focus()
   await cookie.get_by_role('checkbox',name=re.compile('Analíticas')).press('Space')
   await cookie.get_by_role('button',name='Guardar preferencias',exact=True).click()
   await expect(cookie).to_have_count(0)
   assert len(scripts)==0 and len(events)==0
   print('OK: denegado por defecto; aceptar solo analítica no carga Meta')
   await page.get_by_role('button',name='Gestionar cookies',exact=True).click()
   await expect(cookie).to_be_visible()
   await marketing.focus()
   await marketing.press('Space')
   await cookie.get_by_role('button',name='Guardar preferencias',exact=True).click()
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.some(c => c[0] === 'trackSingle')")
   assert len(scripts)==1
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.filter(c=>c[0]==='trackSingle').length === 1")
   calls=await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls')
   assert ['set','autoConfig',False,'1639482124645794'] in calls
   assert ['init','1639482124645794',{}, {'agent':'lovable'}] in calls
   assert all(c[0] in ['set','consent','init','trackSingle'] for c in calls)
   print('OK: un único píxel; autoConfig desactivado, inicialización sin coincidencias')
   nav=page.get_by_role('navigation')
   await nav.get_by_role('link',name='Servicios',exact=True).click()
   await expect(page.get_by_role('heading',name=re.compile('Cuatro áreas'))).to_be_visible()
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.filter(c=>c[0]==='trackSingle').length === 2")
   await nav.get_by_role('link',name='Servicios',exact=True).click()
   await switch_language(page, 'EN')
   await expect(page.get_by_role('heading',name=re.compile('Four areas'))).to_be_visible()
   calls=await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls')
   assert len([c for c in calls if c[0]=='trackSingle'])==2
   await switch_language(page, 'ES')
   await nav.get_by_role('link',name='Contacto',exact=True).click()
   await expect(page.get_by_label('Nombre',exact=False).filter(visible=True)).to_be_visible()
   for name,value in [('Nombre','Mock'),('Club, institución o marca','Mock'),('Email','private@example.invalid'),('Cuéntanos tu proyecto','Private mock content')]:
    await page.get_by_role('textbox',name=name,exact=True).fill(value)
   await page.get_by_label('¿Cómo prefieres que te contactemos?',exact=False).select_option(label='Email')
   await page.get_by_role('button',name='Reservar reunión',exact=True).click()
   await expect(page.get_by_role('alert')).to_contain_text('Ha ocurrido un error.')
   calls=await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls')
   assert not any(c[0]=='trackSingle' and c[2]=='Lead' for c in calls)
   result['mode']='success'
   await page.get_by_role('button',name='Reservar reunión',exact=True).evaluate('(b)=>{b.click();b.click()}')
   await expect(page.get_by_role('status').filter(has_text='Perfecto.')).to_be_visible()
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.some(c=>c[2]==='Lead')")
   calls=await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls')
   assert len([c for c in calls if c[0]=='trackSingle' and c[2]=='Lead'])==1 and len(form_posts)==2
   await switch_language(page, 'IT')
   await expect(page.get_by_role('status').filter(has_text='Perfetto.')).to_be_visible()
   assert len([c for c in await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls') if c[0]=='trackSingle' and c[2]=='Lead'])==1
   print('OK: /contacto error sin Lead; éxito confirmado una vez incluso con doble clic e idioma')
   await page.reload(wait_until='domcontentloaded')
   await expect(page.get_by_role('button',name='Prenota un incontro',exact=True)).to_be_visible()
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.some(c=>c[2]==='PageView')")
   assert not any(c[0]=='trackSingle' and c[2]=='Lead' for c in await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls'))
   await switch_language(page, 'ES')
   await page.get_by_role('button',name='Gestionar cookies',exact=True).click()
   await expect(cookie).to_be_visible()
   await marketing.focus()
   await marketing.press('Space')
   await cookie.get_by_role('button',name='Guardar preferencias',exact=True).click()
   await expect(page.locator('iframe[title="Meta Pixel"]')).to_have_count(0)
   n=len(events)
   await nav.get_by_role('link',name='Inicio',exact=True).click()
   modal=page.get_by_role('dialog',name='Convocatoria CLAB',exact=True)
   await expect(modal).to_be_visible()
   await expect(modal.get_by_text('Quedan 5 de 10 plazas',exact=True)).to_be_visible()
   await modal.get_by_role('button',name='EN',exact=True).click()
   await expect(page.get_by_role('dialog',name='CLAB Call-Up',exact=True).get_by_text('5 of 10 spots left',exact=True)).to_be_visible()
   await page.get_by_role('dialog',name='CLAB Call-Up',exact=True).get_by_role('button',name='IT',exact=True).click()
   it=page.get_by_role('dialog',name='Convocazione CLAB',exact=True)
   await expect(it.get_by_text('Restano 5 posti su 10',exact=True)).to_be_visible()
   await it.get_by_role('button',name='ES',exact=True).click()
   await modal.get_by_role('button',name='Cerrar aviso',exact=True).click()
   assert len(events)==n
   print('OK: retirada detiene Meta; convocatoria mantiene ES/EN/IT y 5 de 10 plazas')
   await page.get_by_role('button',name='Gestionar cookies',exact=True).click()
   await expect(cookie).to_be_visible()
   await marketing.focus()
   await marketing.press('Space')
   await cookie.get_by_role('button',name='Guardar preferencias',exact=True).click()
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.some(c=>c[2]==='PageView')")
   # Clear only campaign display marker, then reload to exercise its real scheduled opening.
   await page.evaluate("sessionStorage.removeItem('clab-convocatoria-2026-12-07-v2-mostrada')")
   await page.reload(wait_until='domcontentloaded')
   await expect(modal).to_be_visible()
   await modal.get_by_role('button',name='Presentar mi proyecto',exact=True).click()
   for label,value in [('Nombre y apellidos','Mock'),('Email','private@example.invalid'),('Teléfono o WhatsApp','600000000'),('Nombre del proyecto','Mock'),('Ciudad y país','Mock'),('¿Qué queréis conseguir este mes?','Private mock goal'),('¿Quién se encargará de publicar el contenido?','Mock')]:
    await modal.get_by_role('textbox',name=label,exact=True).fill(value)
   await modal.get_by_label('Tipo de proyecto',exact=False).select_option(label='Club deportivo')
   for checkbox in await modal.get_by_role('checkbox').all():
    await checkbox.check()
   result['mode']='error'
   await modal.get_by_role('button',name='Enviar solicitud',exact=True).click()
   await expect(modal.get_by_role('alert')).to_contain_text('Ha ocurrido un error.')
   assert not any(c[0]=='trackSingle' and c[2]=='Lead' for c in await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls'))
   result['mode']='success'
   await modal.get_by_role('button',name='Enviar solicitud',exact=True).evaluate('(b)=>{b.click();b.click()}')
   await expect(modal.get_by_role('status')).to_contain_text('Solicitud recibida.')
   await page.wait_for_function("document.querySelector('iframe[title=\"Meta Pixel\"]')?.contentWindow?.__mockCalls?.some(c=>c[2]==='Lead')")
   calls=await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls')
   assert len([c for c in calls if c[0]=='trackSingle' and c[2]=='Lead'])==1 and len(form_posts)==4
   await modal.get_by_role('button',name='EN',exact=True).click()
   assert len([c for c in await page.locator('iframe[title="Meta Pixel"]').evaluate('(f)=>f.contentWindow.__mockCalls') if c[0]=='trackSingle' and c[2]=='Lead'])==1
   print('OK: convocatoria confirma un Lead, no por clic ni duplicados')
   # Inspect intercepted transport, never sent to Meta.
   assert events
   for event in events:
    params=parse_qs(urlsplit(event['url']).query,keep_blank_values=True)
    assert params['id']==['1639482124645794']
    assert params['ev'][0] in ['Lead','PageView']
    assert not urlsplit(params['dl'][0]).query and not urlsplit(params['dl'][0]).fragment
    assert params['rl']==[''] and event['referrer']==''
    assert not any(word in event['url'] for word in ['private','600000000','content_name','email','goal'])
   assert not errors,errors
   print('OK: transporte simulado sin campos, parámetros privados ni referrer; sin errores de ejecución')
   await page.screenshot(path=str(ROOT/'verified.png'))
  except Exception:
   print('FAILED at',page.url); print(await page.locator('body').aria_snapshot())
   await page.screenshot(path=str(ROOT/'failure.png'));raise
  await context.close()
  # Actual localhost preview must never install Meta, even with a stored marketing grant.
  preview=await browser.new_context(viewport={'width':1280,'height':1800})
  await preview.add_init_script("localStorage.setItem('clab-cookie-consent',JSON.stringify({necessary:true,analytics:false,marketing:true,ts:Date.now(),version:2}))")
  pp=await preview.new_page()
  await pp.goto('http://localhost:8080/contacto',wait_until='domcontentloaded')
  await expect(pp.get_by_role('button',name='Reservar reunión',exact=True)).to_be_visible()
  await expect(pp.locator('iframe[title="Meta Pixel"]')).to_have_count(0)
  print('OK: vista previa excluida del píxel')
  print('TOTAL mock events:',len(events),'mock submissions:',len(form_posts))
  (ROOT/'events.json').write_text(json.dumps(events,indent=2))
  await browser.close()

asyncio.run(main())
