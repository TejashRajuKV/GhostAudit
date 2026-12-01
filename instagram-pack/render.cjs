const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const sharp=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/sharp');
const path=require('path'),fs=require('fs');
(async()=>{
fs.mkdirSync(path.join(__dirname,'carousel'),{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1120,height:1400},deviceScaleFactor:1});
await page.goto('file:///'+path.join(__dirname,'design.html').replaceAll('\\','/'));
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
const names=['01-cover','02-details','03-product','04-mobile','05-contact'];
for(const name of [...names,'story']) await page.locator('#'+name).screenshot({path:path.join(__dirname,name==='story'?'story-1080x1920.png':`carousel/${name}.png`)});
const thumbs=await Promise.all(names.map(async(name,i)=>({input:await sharp(path.join(__dirname,`carousel/${name}.png`)).resize(324,405).toBuffer(),left:i*340,top:0})));
await sharp({create:{width:1684,height:405,channels:3,background:'#dedbd2'}}).composite(thumbs).png().toFile(path.join(__dirname,'preview.png'));
console.log('Rendered five 1080x1350 carousel slides, Story, and preview.');
await browser.close();
})();
