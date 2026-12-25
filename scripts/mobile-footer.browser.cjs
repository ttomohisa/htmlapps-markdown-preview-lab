// Focused informational-footer regression, not a release certification.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const cfg={"slug": "markdown-preview-lab", "bp": 720, "end": "#helpDialog .dialog-body > ul:last-of-type > li:last-child", "badge": "localOnly", "header": ".dialog-header", "close": "[data-close-dialog=\"helpDialog\"]"};
const evidence=path.resolve('test-results/mobile-footer');
async function main(){
 fs.mkdirSync(evidence,{recursive:true});const browser=await chromium.launch();
 try{for(const language of ['ja','en'])for(const [width,height,touch]of [[1360,900,false],[cfg.bp+1,568,false],[cfg.bp,568,false],[320,568,false],[360,640,false],[390,844,false],[393,252,false],...(cfg.slug==='presentation-remote'?[[900,500,false]]:[])]){
 const context=await browser.newContext({viewport:{width,height},locale:language,reducedMotion:'reduce',hasTouch:touch});
 const page=await context.newPage(),errors=[],requests=[],label=`${language}-${width}x${height}${touch?'-coarse':''}`;
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 try{
 await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href);
 await page.locator('#helpButton').waitFor();
 if(await page.locator('html').getAttribute('lang')!==language)await page.locator('#languageButton').click();
 assert.equal(await page.locator('#helpButton svg path').last().evaluate(el=>getComputedStyle(el).strokeLinecap),'round',label+': Help dot has round caps');
 assert.equal(await page.locator('.brand-name .version-badge').count(),0,label+': version badge is absent');
 assert.ok(await page.locator('.brand-title').evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.left>=p.left-1&&r.top>=0&&r.bottom<=innerHeight;}),label+': header title fits');
 const badge=page.locator('[data-i18n="'+cfg.badge+'"]');
 assert.equal((await badge.textContent()).trim(),cfg.slug==='presentation-remote'?(language==='ja'?'資料はアップロードしません':'The deck is not uploaded'):(language==='ja'?'完全ローカル処理':'Fully local processing'));
 for(const key of ['localOnly','mobileLocal']){const labelNode=page.locator('[data-i18n="'+key+'"]');assert.equal(await labelNode.textContent(),language==='ja'?'完全ローカル処理':'Fully local processing');if(await labelNode.isVisible())assert.ok(await labelNode.evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top-1&&r.bottom<=p.bottom+1;}),label+': visible '+key+' fits');}
 const phone=width<=cfg.bp||(cfg.slug==='presentation-remote'&&width>height&&height<=560&&width<=1000);
 assert.equal(await page.locator('body > footer').isVisible(),page.viewportSize().width > 820,label+': footer');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+': page width');
 if(cfg.slug==='markdown-preview-lab')assert.equal(await page.locator('.mobile-view-switch').isVisible(),width<=720,label+': workflow switch');
 if(cfg.slug==='smart-image-sorter')assert.equal(await page.locator('.mobile-bottom-bar').isVisible(),width<=600,label+': existing navigation breakpoint');
 if([1360,320].includes(width))await page.screenshot({path:path.join(evidence,label+'.png')});
 await page.locator('#helpButton').click();
 const syntaxText=await page.locator('#helpDialog .dialog-body > ul:last-of-type').innerText();
 if(language==='en')assert.doesNotMatch(syntaxText,/[\u3040-\u30ff\u3400-\u9fff]/,label+': Help syntax list is English');
 else assert.match(syntaxText,/[\u3040-\u30ff\u3400-\u9fff]/,label+': Help syntax list is Japanese');
 assert.equal(await page.locator('[data-bk-about] [data-bk-info]').getAttribute('data-version'),require('../app.config.json').version);
 assert.equal(await page.locator('#helpDialog .dialog-body > [data-bk-about]:last-child').count(),1);
 await page.locator('#helpDialog .dialog-body').evaluate(el=>{el.scrollTop=el.scrollHeight;});
 await page.locator(cfg.end).scrollIntoViewIfNeeded();
 const bounds=await page.locator(cfg.end).evaluate(el=>{const range=document.createRange(),t=el.firstChild;range.setStart(t,t.textContent.length-1);range.setEnd(t,t.textContent.length);const r=range.getBoundingClientRect();let top=0,bottom=innerHeight;for(let p=el.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowY)){const b=p.getBoundingClientRect();top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}}return{top:r.top,bottom:r.bottom,clipTop:top,clipBottom:bottom};});
 assert.ok(bounds.top>=bounds.clipTop-1&&bounds.bottom<=bounds.clipBottom+1,label+': Help end reachable '+JSON.stringify(bounds));
 const header=await page.locator('#helpDialog '+cfg.header).boundingBox();assert.ok(header&&header.y>=0&&header.y+header.height<=height,label+': Help header visible');
 await page.keyboard.press('Escape');assert.equal(await page.locator('#helpDialog').isVisible(),false,label+': Escape closes Help');
 await page.locator('#helpButton').click();await page.locator(cfg.close).click();assert.equal(await page.locator('#helpDialog').isVisible(),false,label+': close');
 assert.deepEqual(errors,[],label+': runtime errors');assert.deepEqual(requests,[],label+': external requests');console.log('PASS '+label);
 }catch(error){await page.screenshot({path:path.join(evidence,'failure-'+label+'.png')}).catch(()=>{});throw error;}finally{await context.close();}
 }}finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
