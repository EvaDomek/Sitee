from pathlib import Path
from aiohttp import web
root=Path(__file__).resolve().parent/'dist'
app=web.Application()
async def index(request):
    return web.FileResponse(root/'index.html')
app.router.add_get('/',index)
app.router.add_static('/',root)
web.run_app(app,port=3000)
