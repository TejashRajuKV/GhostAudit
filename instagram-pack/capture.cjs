const {chromium} = require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const path=require('path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe"});
 const page=await browser.newPage({viewport:{width:1440,height:1050},deviceScaleFactor:2});
 await page.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:path.join(__dirname,'screenshots/desktop-home.png')});
 for(const [name,selector] of [['hero','.lp-hero'],['journey','.lp-step-2'],['connections','.lp-intro-band'],['workspace-preview','.lp-toolkit'],['human-centered','.lp-about']]){
  await page.locator(selector).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator(selector).screenshot({path:path.join(__dirname,`screenshots/${name}.png`)});
 }
 await page.setViewportSize({width:390,height:844});
 await page.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'});
 await page.screenshot({path:path.join(__dirname,'screenshots/mobile-home.png')});
 console.log('Captured desktop, mobile and five website sections.');
 await browser.close();
})();


