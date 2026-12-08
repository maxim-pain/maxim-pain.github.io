/* DOM-level integration checks, not a substitute for a rendered-browser review.
   Dev-only dependencies: jsdom and css-tree. The website has none. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const csstree=require('css-tree');
const root=path.join(__dirname,'..');
const script=fs.readFileSync(path.join(root,'assets/main.js'),'utf8');
const css=fs.readFileSync(path.join(root,'assets/style.css'),'utf8');
let cssErrors=[];csstree.parse(css,{onParseError:e=>cssErrors.push(e.message)});assert.deepEqual(cssErrors,[],'Stylesheet parses');
function setup(file='index.html',{reduced=false,light=false,clipboardFailure=false,storageFailure=false}={}){
 const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:'https://maxim-pain.github.io/'+file,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;let intervals=new Map(),next=0,copy=[],printed=0;
 Object.defineProperty(w.document,'hidden',{value:false,configurable:true});
 w.matchMedia=q=>({matches:q.includes('reduced-motion')?reduced:q.includes('color-scheme')?light:false,addEventListener(){},addListener(){}});
 w.setInterval=fn=>{intervals.set(++next,fn);return next;};w.clearInterval=id=>intervals.delete(id);
 w.requestAnimationFrame=fn=>{fn();return 1;};w.print=()=>printed++;
 Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async value=>{if(clipboardFailure)throw Error('Denied');copy.push(value);}}});
 if(storageFailure)Object.defineProperty(w,'localStorage',{get(){throw Error('Unavailable');}});
 w.eval(script);
 return {w,d:w.document,intervals,copy,printed:()=>printed,close:()=>w.close()};
}
(async()=>{
 let t=setup();
 assert.equal(t.intervals.size,1,'Architecture autoplay starts');
 assert.equal(t.d.querySelector('[data-stage-button]').disabled,false,'Enhancement enables stage buttons');
 const stage=t.d.querySelector('[data-stage-button="systems"]');stage.click();
 assert.equal(stage.getAttribute('aria-pressed'),'true');assert.match(t.d.querySelector('[data-stage-description]').textContent,/sensors/i);assert.equal(t.intervals.size,0,'Manual exploration pauses autoplay');
 const motion=t.d.querySelector('[data-motion-toggle]');motion.click();assert.equal(t.d.documentElement.dataset.motion,'paused');assert.equal(t.intervals.size,0);
 motion.click();assert.equal(t.d.documentElement.dataset.motion,'running');assert.equal(t.intervals.size,1,'Autoplay resumes explicitly');
 t.d.querySelector('[data-theme-toggle]').click();assert.equal(t.d.documentElement.dataset.theme,'light');assert.equal(t.w.localStorage.getItem('theme'),'light');
 const menu=t.d.querySelector('[data-menu-toggle]');menu.click();assert.equal(menu.getAttribute('aria-expanded'),'true');
 t.d.dispatchEvent(new t.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(t.d.activeElement,menu);
 menu.click();t.d.querySelector('#primary-nav a').click();assert.equal(menu.getAttribute('aria-expanded'),'false');
 t.close();
 t=setup('index.html',{reduced:true});assert.equal(t.d.documentElement.dataset.motion,'paused');assert.equal(t.intervals.size,0);assert.equal(t.d.querySelector('[data-motion-toggle]').disabled,true);t.close();
 t=setup('index.html',{storageFailure:true});t.d.querySelector('[data-theme-toggle]').click();assert.equal(t.d.documentElement.dataset.theme,'light');t.d.querySelector('[data-motion-toggle]').click();assert.equal(t.d.documentElement.dataset.motion,'paused');t.close();
 for(const clipboardFailure of [false,true]){
  t=setup('contact.html',{clipboardFailure});t.d.querySelector('[data-copy-email]').click();await new Promise(r=>setImmediate(r));
  assert.match(t.d.querySelector('[data-copy-status]').textContent,clipboardFailure?/Copy is unavailable/:/copied/);
  assert.match(t.d.querySelector('[data-copy-status]').textContent,/max\.pain@outlook\.com/);t.close();
 }
 t=setup('resume.html');
 const states=[...t.d.querySelectorAll('details')].map(d=>d.open);
 t.w.dispatchEvent(new t.w.Event('beforeprint'));assert.ok([...t.d.querySelectorAll('details')].every(d=>d.open),'Print opens the entire career');
 t.w.dispatchEvent(new t.w.Event('afterprint'));assert.deepEqual([...t.d.querySelectorAll('details')].map(d=>d.open),states,'Disclosure state restored');
 t.d.querySelector('[data-print]').click();assert.equal(t.printed(),1);t.close();
 const noScript=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'));
 assert.equal(noScript.window.document.documentElement.classList.contains('js'),false);assert.ok(noScript.window.document.querySelector('h1').textContent.includes('platforms'));assert.equal(noScript.window.document.querySelectorAll('.nav-links a').length,4);noScript.window.close();
 console.log('PASS: CSS syntax, architecture controls/autoplay, motion/reduced-motion, themes, navigation, clipboard fallback, print disclosures and no-JS content.');
})();
