"""Exercise the two mock forms and the real UI, including resume, routing and offline review."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'


def test_training():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        page = browser.new_page(viewport={'width': 360, 'height': 740}, is_mobile=True, has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(5000)
        page.goto((ASSETS / 'index.html').as_uri())
        js = page.evaluate

        def click(action):
            page.locator('[data-do="' + action + '"]').last.click()

        def verify(expression):
            assert js(expression), expression

        # Force known prior-release records, including one with an unknowable first answer.
        js("""() => {
          localStorage.setItem(KEY, JSON.stringify({xp:70,best:{0:4},goal:15,
            notes:{q5:'Try again'},saved:{q5:true},log:{
             q5:{right:1,attempts:2,miss:true,due:day(),step:0,track:'error'},
             q6:{right:1,attempts:1,miss:false}
            }}))
        }""")
        page.reload()
        verify("S.xp===70 && S.goal===15 && done(lessons[0]) && due().includes('q5') && S.notes.q5==='Try again'")
        verify("S.history.length===0 && projection().q.total===1 && projection().q.right===1")
        click('tab:stats')
        verify("document.querySelectorAll('.indicator').length===11 && !document.querySelector('.bigNum').textContent.includes('260')")
        click('setTarget')
        page.fill('#target', '341')
        click('targetSave')
        verify("!S.target && !!$('#targetError').textContent")
        page.fill('#target', '325')
        click('targetSave')
        verify('S.target===325')
        click('tab:review')
        click('drill:due')
        verify("S.run.list[0]==='q5'")
        click('opt:1')
        click('check')
        click('reason:q5:concept')
        click('next')
        click('tab:review')
        verify("pools().some(p=>p[0]==='repeat') && pools().some(p=>p[0]==='concept')")
        click('pattern:concept')
        click('opt:0')
        click('check')
        click('next')
        verify("!S.log.q5.miss && !S.log.q5.reason && projection().q.total===1")
        print('PASS: v1.0 log migration, targets, review causes and due retries')

        js("""() => {
          S=blank();
          for(const side of ['v','q']){
           const list=ids.filter(i=>measuredSide(i)===side).slice(0,10);
           for(const [j,i] of list.entries()){
            const q=bank[i],a=q.opts?correct(q):q.answer;
            for(const right of [j<(side==='v'?7:9),true])
             record({graded:{},answers:{[i]:right?a:undefined},xp:0},i);
           }
          }
        }""")
        # Blank first tries do not turn into correct first answers on a retry.
        verify("projection().q.total===9 && projection().v.total===7")
        js("""() => {
          S=blank();
          for(const side of ['v','q']){
           const list=ids.filter(i=>measuredSide(i)===side).slice(0,10);
           for(const [j,i] of list.entries()){
            const q=bank[i],a=q.opts?correct(q):q.answer,wrong=q.opts?(q.two?[2,5]:q.n===2?[2,3]:[4]):99999;
            record({graded:{},answers:{[i]:j<(side==='v'?7:9)?a:wrong},xp:0},i);
            record({graded:{},answers:{[i]:a},xp:0},i);
           }
          }
          go('stats');
        }""")
        verify("scaled(projection().q)===166 && scaled(projection().v)===158 && $('.bigNum').textContent.includes('324')")
        verify("skillKeys.every(k=>ids.filter(i=>skillOf(i)===k).length>=5)")
        click('skill:algebra')
        click('focus:algebra')
        verify("S.run.list.length===5 && S.run.list.every(i=>!bank[i].form && skillOf(i)==='algebra')")
        print('PASS: first-try projection excludes retries, skill drills protect unseen mock content')

        js("S=blank();save();go('learn')")
        click('tab:mocks')
        click('overview:0')
        click('beginMock:0')
        page.fill('#mockText', 'My position uses evidence. <em>Plain text.</em>')
        page.reload()
        verify("page==='mockEssay' && $('#mockText').value===S.mock.text && timeLeft(S.mock.end).startsWith('29:') || page==='mockEssay' && timeLeft(S.mock.end)==='30:00'")
        click('submit')
        click('confirm')
        click('flag')
        click('opt:0')
        click('next')
        click('grid')
        click('jump:0')
        verify("S.run.flags[S.run.list[0]] && S.run.answers[S.run.list[0]][0]===0 && !$('#feedback')")
        page.reload()
        verify("page==='question' && S.run.mock && S.run.timed===18 && S.run.pos===0 && S.mock.stage===1")
        click('leave')
        click('cancel')
        # Simulate one full test through real submit buttons with known responses.
        js("""() => {
          window.answerPart=n=>{
            const r=S.run;
            for(const [j,i] of r.list.entries()){
             const q=bank[i];
             if(j<n)r.answers[i]=q.opts?correct(q):String(q.answer);
             else if(j===n)delete r.answers[i];
             else r.answers[i]=q.opts?[indices(q).find(x=>!correct(q).includes(x))]:'99587';
            }
          };
        }""")
        for (title, n, minutes, right) in [('Verbal 1',12,18,8), ('Quant 1',12,21,7),
                                            ('Verbal 2',15,23,12), ('Quant 2',15,26,11)]:
            assert js('[S.run.title,S.run.list.length,S.run.timed]') == [title,n,minutes]
            verify('S.xp===0 && !Object.keys(S.log).length')
            js('answerPart('+str(right)+')')
            click('grid')
            click('submit')
            click('confirm')
        verify("page==='report' && !S.mock && !S.run && S.history.length===1 && S.xp===380 && today()===50")
        verify("S.history[0].parts[2].route==='Advanced' && S.history[0].parts[3].route==='Standard'")
        verify("scaled(projection().q)===157 && scaled(projection().v)===160 && $('.bigNum').textContent.includes('317')")
        verify("misses().length===16 && pools().find(a=>a[0]==='skips')[3].length===4")
        page.locator('.essayReport summary').click()
        click('self:0')
        verify("S.history[0].checks[0] && !document.querySelector('.essayReport em')")
        click('filter:flags')
        verify("document.querySelectorAll('#mockAnswers details').length===1")
        click('filter:blank')
        verify("document.querySelectorAll('#mockAnswers details').length===4")
        click('filter:all')
        verify("document.querySelectorAll('#mockAnswers details').length===54")
        click('mockRetry')
        verify("S.run.list.length===5 && S.run.list.every(i=>bank[i].form && !S.history[0].graded[i])")
        js("finish();go('review')")
        click('collect:miss')
        verify("document.querySelectorAll('.collection .item').length===16")
        print('PASS: timed submission, independent difficulty routes, answer filters, essay and test history')

        # Both routes of both forms, each screen, both score endpoints.
        js("""() => {
          window.runForm=(f,high)=>{
            beginMock(f);advanceMock(false);
            const seen=[],bad=[];
            for(let k=0;k<4;k++){
              const r=S.run;
              for(const [j,i] of r.list.entries()){
                seen.push(i);r.pos=j;question();
                const q=bank[i];
                if(document.body.scrollWidth>innerWidth+1 || !q.why || !skillInfo[skillOf(i)] ||
                  (q.opts && (new Set(q.opts).size!==q.opts.length || r.order[i].length!==q.opts.length)))bad.push(i);
                if(high){
                 if(q.opts)for(const x of correct(q))select(x);
                 else r.answers[i]=String(q.answer);
                }else r.answers[i]=q.opts?(q.two?[2,5]:q.kind==='Sentence equivalence'?[2,3]:[indices(q).find(x=>!correct(q).includes(x))]):'99999';
              }
              advanceMock(false);
            }
            return {bad,seen};
          };
        }""")
        unique=set()
        page.set_viewport_size({'width':320,'height':650})
        for index in (0,1):
            for high in (False,True):
                result=js('runForm('+str(index)+','+str(high).lower()+')')
                assert not result['bad'], result
                assert len(set(result['seen']))==54
                unique.update(result['seen'])
                verify("$('.bigNum').textContent.includes('"+('340' if high else '260')+"')")
        assert len(unique)==132
        verify("projection().forms.length===2 && projection().v.total===54 && scaled(projection().q)===170")
        verify("catalog.length===432 && new Set(catalog).size===432 && catalog.every(i=>!!skillInfo[skillOf(i)])")
        verify("stages.reduce((n,s)=>n+s.mins,0)===118")
        for width in (320,360,412,740):
            page.set_viewport_size({'width':width,'height':720})
            for screen in ('mocks','review','stats','report','practice','learn'):
                js("go('"+screen+"')")
                verify('document.body.scrollWidth<=innerWidth+1')
        print('PASS: all 132 new items, projection bounds, pooled results, retakes and four viewport widths')

        # Missing deadlines must not grant extra time on resume.
        js("S=blank();beginMock(1);S.mock.end=Date.now()-19*60000;save()")
        page.reload()
        verify("page==='question' && S.mock.stage===2 && S.run.timed===21 && S.run.end-Date.now()<=20*60000 && S.run.end-Date.now()>19*60000")
        js("S.mock.end=Date.now()-80*60000;tick();tick()")
        verify("S.history.length===1 && S.xp===0 && today()===0 && !S.mock && S.history[0].list.length===54 && !projection().forms.length")
        click('tab:mocks')
        click('overview:0')
        click('beginMock:0')
        click('leaveMock')
        click('discardMock')
        click('confirm')
        verify("!S.mock && !S.run && S.history.length===1 && page==='mocks'")
        assert not errors, errors
        browser.close()
        print('PASS: background expiry, no double grading, incomplete estimates withheld and discard safety')


if __name__ == '__main__':
    test_training()
