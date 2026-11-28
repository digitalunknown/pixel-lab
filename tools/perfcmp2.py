import json
for e in ['chromium-mobile','chromium-desktop','webkit-mobile','webkit-desktop']:
    b=json.load(open(f'v13-{e}.json'));a=json.load(open(f'v14-{e}.json'))
    print(e, '| animations running:', b.get('animations'),'->',a.get('animations'))
    for k in ['idle','slider','typing','presets','idle2']:
        x=b['phases'][k];y=a['phases'][k];pv=(a.get('preview') or {}).get(k)
        pvs = f"  preview-loop fps {pv['fps']} p95 {pv['p95']} max {pv['max']} >50 {pv['over50']}" if pv else ""
        print(f"  {k:8} main-thread fps {x['fps']:5}->{y['fps']:5}  max {x['max']}->{y['max']}  >50 {x['over50']}->{y['over50']}{pvs}")
    print('  all main-thread fps',b['all']['fps'],'->',a['all']['fps'],' >50:',b['all']['over50'],'->',a['all']['over50'],' long>100',b['longTasks']['over100'],'->',a['longTasks']['over100'],' total long ms',b['longTasks']['totalMs'],'->',a['longTasks']['totalMs'], ' script ms',(b['cdp'] or {}).get('scriptMs'),'->',(a['cdp'] or {}).get('scriptMs'))
    if a.get('preview') and a['preview'].get('all'): print('  PREVIEW (worker loop) overall:', a['preview']['all'])
