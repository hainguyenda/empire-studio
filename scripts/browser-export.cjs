// Run from the repo root with Playwright and Chromium installed.
// Use a private local origin and a new browser context. Do not call TTS.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
(async()=>{
 const url=new URL(process.argv[2]||'http://127.0.0.1:8000');
 assert.ok(['localhost','127.0.0.1'].includes(url.hostname));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage({acceptDownloads:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
  await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  await page.goto(url.href);
  await page.getByText(/Mở JSON · Chọn cùng lúc/).waitFor();
  await page.locator('#open-file').setInputFiles('samples/M3-Two-Shots.json');
  await page.getByText(/Đã mở video dài.*2 câu/).waitFor();
  await page.locator('#play').click();
  await page.waitForFunction(()=>+document.getElementById('seek').value>6);
  await page.locator('#play').click();
  const out=fs.mkdtempSync('empire-check-');
  for(const frame of [562,563,810,562,563]){
   await page.locator('#seek').evaluate((el,f)=>{el.value=f;el.dispatchEvent(new Event('input',{bubbles:true}))},frame);
   const img=await page.locator('#screen').screenshot(),file=path.join(out,frame+'.png');
   if(fs.existsSync(file))assert.deepEqual(img,fs.readFileSync(file));else fs.writeFileSync(file,img);
  }
  await page.locator('#exp-auto').check();
  await page.locator('#hz5').selectOption('30');
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:240000}),page.locator('#exp-go').click()]);
  assert.match(download.suggestedFilename(),/\.mp4$/i);
  const file=path.join(out,'M3-app.mp4');await download.saveAs(file);
  const data=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file]));
  const video=data.streams.find(s=>s.codec_type==='video');
  assert.equal(+video.nb_frames,872);assert.ok(Math.abs(+video.duration-872/30)<.05);
  assert.ok(data.streams.some(s=>s.codec_type==='audio'));
  assert.deepEqual(errors,[]);console.log('PASS',file);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
