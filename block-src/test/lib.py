import asyncio, json, os
from playwright.async_api import async_playwright
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--autoplay-policy=no-user-gesture-required']
class Sess:
    async def start(self, w=1280, h=720, touch=False, noworker=False, mobile=False):
        self.pw = await async_playwright().start()
        self.b = await self.pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS, headless=True)
        ctx = await self.b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=mobile, device_scale_factor=1)
        self.pg = await ctx.new_page()
        self.logs = []
        self.pg.on('console', lambda m: self.logs.append(m.type + ': ' + m.text) if 'GPU stall' not in m.text and 'ERR_TUNNEL' not in m.text else None)
        self.pg.on('pageerror', lambda e: self.logs.append('PAGEERROR: ' + str(e)))
        if noworker: await self.pg.add_init_script('window.__kkNoWorker = true;')
        await self.pg.goto('file://' + os.path.join(os.environ.get('KK_DIST') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist'), 'test.html'))
        await self.pg.wait_for_function('window.__kk && window.__kk.game.state === "title"', timeout=30000)
        # 計算を確かめる試験は いちばん軽い絵で動かす（この環境には GPUがなく、重い絵だと 時間どおりに 進まない）。絵の試験は KK_LV=2 か、自分で gfxSet を呼ぶ。夜は「ふつうの夜」に固定
        lv = int(os.environ.get('KK_LV', '0'))
        await self.pg.evaluate("(lv) => { const k = window.__kk; if (k.gfxSet) { k.settings.gfx = lv; k.gfxSet(lv); } if (k.NIGHT) k.NIGHT.force = 0; }", lv)
        return self
    async def ev(self, js): return await self.pg.evaluate(js)
    async def shot(self, name): await self.pg.screenshot(path='/tmp/kk/' + name + '.png')
    async def new_world(self, seed='12345', mode=0, diff=2, timeout=120000):
        await self.ev(f"() => window.__kk.game.startNew('テスト', '{seed}', {mode}, {diff})")
        await self.pg.wait_for_function('window.__kk.game.state === "playing"', timeout=timeout)
    # 実際の時間と、ゲームの中の時間（1秒＝20コマ）の 両方が すすむまで待つ。機械が 混んでいると ゲームの中だけ おくれるため。止まっている画面では 実際の時間だけ
    async def wait(self, ms):
        T = "() => { const k = window.__kk; return k && k.world && k.game.state === 'playing' ? k.world.tick : -1; }"
        t0 = await self.pg.evaluate(T); await self.pg.wait_for_timeout(ms)
        if t0 < 0: return
        need = int(ms / 50 * 0.9)
        for _ in range(100):
            t = await self.pg.evaluate(T)
            if t < 0 or t < t0 or t - t0 >= need: return
            await self.pg.wait_for_timeout(50)
    def dump(self, n=30):
        for l in self.logs[:n]: print('  LOG', l)
    async def close(self):
        await self.b.close(); await self.pw.stop()
