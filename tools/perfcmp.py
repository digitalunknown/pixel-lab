import json,sys
tag=sys.argv[1]
for e in ['chromium-mobile','chromium-desktop','webkit-mobile','webkit-desktop']:
    b=json.load(open(f'before-{e}'+('-4x' if 'chromium' in e else '')+'.json'));a=json.load(open(f'{tag}-{e}.json'))
    print(e)
    for k in ['idle','slider','typing','presets','idle2']:
        x=b['phases'][k];y=a['phases'][k]
        print(f"  {k:8} fps {x['fps']:5}->{y['fps']:5}  p95 {x['p95']}->{y['p95']}  max {x['max']}->{y['max']}  >50 {x['over50']}->{y['over50']}")
    print('  all fps',b['all']['fps'],'->',a['all']['fps'],' >50:',b['all']['over50'],'->',a['all']['over50'],' >100',b['all']['over100'],'->',a['all']['over100'], 'long>100',b['longTasks']['over100'],'->',a['longTasks']['over100'],'script ms',(b['cdp'] or {}).get('scriptMs'),'->',(a['cdp'] or {}).get('scriptMs'))
