"""Run with Python, Playwright and Chromium. No server or network required."""
from pathlib import Path
import os, tempfile, sys, zipfile
from playwright.sync_api import sync_playwright

def test_app():
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        root = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
        if os.environ.get('APK'):
            with zipfile.ZipFile(os.environ['APK']) as arch:
                for file in root.iterdir():
                    assert arch.read('assets/' + file.name) == file.read_bytes(), file
                    (Path(tmp) / file.name).write_bytes(file.read_bytes())
            root = Path(tmp)
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page = browser.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto((root/'index.html').as_uri())
        js = page.evaluate
        def click(act):
            page.locator('button[data-do="'+act+'"]').first.click()
        assert js('ids.length===300 && words.length===100 && lessons.length===60 && prompts.length===10')
        assert js('ids.every(k=>bank[k].why && bank[k].body && (!bank[k].opts || new Set(bank[k].opts).size===bank[k].opts.length))')
        assert js('lessons.every(l=>l.list.length===5) && new Set(ids.map(i=>bank[i].body)).size===300')
        click('goal'); click('setGoal:15')
        click('units');click('unit:2')
        assert js('S.unit===2 && S.goal===15')
        click('units');click('unit:0');click('lesson:0')
        click('save:q0');click('opt:3');click('check')
        assert js("S.log.q0.miss && S.log.q0.due===day()+1 && S.saved.q0 && S.xp===0")
        click('note:q0');page.fill('#memo','A < B & C. Check meaning.');click('store:q0')
        click('leave');page.reload();click('resume')
        assert js("page==='question' && S.run.graded.q0===false && S.notes.q0.includes('<') && today()===1")
        click('next')
        for _ in range(4):
            click('opt:0');click('check');click('next')
        assert js("page==='results' && S.best[0]===4 && S.xp===40 && today()===5 && streak()===1")
        click('retry');click('opt:0');click('check');click('next')
        assert js("misses().length===0 && S.xp===50 && today()===6")
        js("go('review')")
        click('collect:saved');click('unsave:q0')
        assert js('!bookmarks().length')
        click('tab:practice');click('words');page.fill('#search','cogent')
        assert page.locator('#words details').count()==1
        click('tab:practice');click('writing');click('essay:0');click('startEssay')
        page.fill('#essay','Specific reasons & examples.')
        click('writing');click('essay:0')
        assert js("document.getElementById('essay').value==='Specific reasons & examples.'")
        js("S.drafts[0].end=Date.now()-1; tick()")
        assert js("document.getElementById('essay').readOnly")
        click('rubric:1');click('writing');click('tab:practice')
        click('timed:q');click('confirm');click('flag');click('next');click('grid');click('jump:0')
        assert js('S.run.timed===21 && S.run.flags[S.run.list[0]] && S.run.pos===0')
        page.reload()
        assert js("page==='question' && S.run.list.length===12")
        js("S.run.end=Date.now()-1; tick()")
        assert js("page==='results' && !S.run && misses().length===12 && S.xp===50")
        js("go('practice')")
        click('timed:v');click('confirm')
        assert js("S.run.timed===18 && S.run.list.length===12 && S.run.list.every(i=>bank[i].topic>=2)")
        click('grid');click('submit');click('confirm')
        assert js("page==='results' && !S.run && misses().length===24")
        print("PASS: goal, units, resume, feedback, marks, retry, correction, dictionary, essay and both timed modes")
        js("S=blank();go('learn')")
        data=js("""() => {
          let overflow=[], bad=[];
          const click=act=>{const el=document.querySelector('[data-do="'+act+'"]');if(!el||el.disabled)throw new Error(act+' missing');el.click()};
          for(const l of lessons){
            start(l.list,l.title,l.id);
            for(const i of l.list){
              const q=bank[i];
              if(document.documentElement.scrollWidth>innerWidth)overflow.push(i);
              if(!q.opts){
                const el=document.getElementById('number');
                el.value=String(q.answer);el.dispatchEvent(new Event('input',{bubbles:true}));
              }else{
                if(correct(q).length!==q.n || correct(q).some(j=>!q.opts[j]))bad.push(i);
                if(new Set(S.run.order[i]).size!==q.opts.length)bad.push(i);
                for(const j of correct(q))click('opt:'+j);
              }
              click('check');
              if(!S.run.graded[i])bad.push(i);
              if(isGood(q,q.opts?[indices(q).find(x=>!correct(q).includes(x))]:'0.001'))bad.push(i);
              click('next');
            }
            if(page!=='results'||S.best[l.id]!==5)bad.push('lesson '+l.id);
          }
          return [Object.keys(S.best).length,S.xp,today(),overflow,bad];
        }""")
        print('All lessons, XP, attempts, overflows and grading discrepancies',data)
        assert data==[60,3000,300,[],[]]
        assert js("numberOf('7/8')===0.875 && !Number.isFinite(numberOf('0/0')) && !Number.isFinite(numberOf(''))")
        res=js("""() => {
         S=blank();
         const now=Date.now();
         let prev=day(),offsets=[];
         const real=Date;
         try{
           for (const id of ['q0','q5']){
            const q=bank[id], a=[];
            for(let d=0;d<=30;d++){
             window.Date=class extends real{constructor(...v){if(v.length)super(...v);else super(now+d*86400000)}};
             if(d===0||due().includes(id)){
               a.push(d);
               record({graded:{},answers:{[id]:d===0?[4]:correct(q)},xp:0},id);
             }
            }
            offsets.push(a);
           }
         } finally {window.Date=real}
         return offsets;
        }""")
        assert res==[[0,1,3,7,14,30],[0,1,7,21]],res
        assert not errors,errors
        js("S=blank();start(['q6'],'Number test')")
        click('calculator')
        for key in '12×3=':
            click('calc:'+key)
        assert page.locator('#result').inner_text()=='36'
        click('calc:√')
        assert page.locator('#result').inner_text()=='6'
        click('calc:÷');click('calc:0');click('calc:=')
        assert page.locator('#result').inner_text()=='Error'
        click('calc:C');click('calc:1');click('cancel')
        page.fill('#number','36');click('check');click('next')
        assert js("S.last.graded.q6 && S.xp===10")
        print("PASS: Quant calculator, error recovery and numeric submission")
        print('PASS: 300 positive and negative answer checks, numeric parsing, and review intervals',res)
        assert not errors,errors
        browser.close()

if __name__=='__main__':
    test_app()
