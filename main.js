
"use strict";
(async()=>{
const C=window.Cesium,g=window.geofs;
if(!C||!g)throw Error("GeoFS/Cesium not found");
let wait=0;
while(!g.api?.viewer&&wait++<120)await new Promise(r=>setTimeout(r,250));
if(!g.api?.viewer)throw Error("GeoFS initialization timeout");

const scene=g.api.viewer.scene;
const BASE="https://raw.githubusercontent.com/supermanone-boop/model/refs/heads/main/";
const RAD=Math.PI/180,OFFSET=2.5,SCALE=1;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const exact={
PEACH:"airbus_a320-214(Easyjet)_Peach_Aviation.glb",
VIETJET:"Airbus_a321-211__Vietjet(1).glb",
ANA321:"Airbus_a321-211__ANA_(new_design).glb",
STAR:"Airbus_a320neo_(Iberia)_Starflyer.glb",
EMIRATES:"Airbus_A380_Emiraes_(NBA_livery)_🥇.gltf",
CATHAY:"Airbus_A350_Cathay_acific.glb",
ETIHAD:"Boeing_787-10_Dreamliner_(Etihad)_Etihad_Airways_(Greenliner_livery).glb",
PHIL:"Airbus_a321-232_Philippine_Airlines.glb",
FEDEX:"Boeing_767-400_FedEx.glb",
YAMATO:"Airbus_a321-232_Yamato_Transport.glb",
ANA787:"Boeing_787-9(Spice9)_ANA.glb",
DC10:"dc10(1).glb",
JAL:"737_JAL.glb"
};

const coordinates=[
[1,34.437026,135.229145,83.76,"PEACH"],
[2,34.438101,135.229106,175.03,"PEACH"],
[3,34.439470,135.231126,175.03,"PEACH"],
[4,34.439926,135.231809,175.03,"PEACH"],
[5,34.435761,135.230343,82.12,"PEACH"],
[6,34.424798,135.233583,320.27,"UPS"],
[7,34.432811,135.226492,231.94,"FEDEX"],
[8,34.433834,135.225499,231.94,"FEDEX"],
[9,34.423638,135.231675,319.97,"YAMATO"],
[10,34.424463,135.232895,320.61,"UPS"],
[11,34.434862,135.224507,231.11,"DC10"],
[12,34.435182,135.222915,139.03,"DC10"],
[13,34.421873,135.229066,319.73,"ANA764"],
[14,34.427721,135.232669,232.01,"FEDEX"],
[15,34.427215,135.233165,231.60,"FEDEX"],
[16,34.426195,135.234154,232.98,"FEDEX"],
[17,34.431338,135.241667,319.83,"ANA321"],
[18,34.431862,135.240098,139.90,"ANA321"],
[19,34.437792,135.248791,139.65,"ANA787"],
[20,34.430466,135.240415,319.70,"JETSTAR"],
[21,34.434601,135.246517,321.37,"JETSTAR"],
[22,34.437617,135.248404,140.56,"JETSTAR"],
[23,34.436281,135.249217,321.58,"CATHAY"],
[24,34.428875,135.237939,18.79,"JAL"],
[25,34.438500,135.252311,321.24,"JAL"],
[26,34.429537,135.239217,321.41,"RANDOM"],
[27,34.432219,135.243085,321.89,"ETIHAD"],
[28,34.433837,135.245441,320.92,"RANDOM"],
[29,34.438650,135.250049,140.56,"RANDOM"],
[30,34.429828,135.237030,114.38,"RANDOM"],
[31,34.439817,135.251929,197.73,"RANDOM"],
[32,34.437620,135.251075,321.42,"PHIL"],
[33,34.430618,135.238167,141.87,"VIETJET"],
[34,34.437158,135.250460,321.83,"ANA787"],
[35,34.434996,135.247182,321.43,"RANDOM"],
[36,34.432627,135.243737,321.34,"EMIRATES"]
];

const basename=p=>p.split("/").pop();
const urlFor=p=>BASE+p.split("/").map(encodeURIComponent).join("/");
let paths=[],repoOK=false;

try{
const r=await fetch("https://api.github.com/repos/supermanone-boop/model/git/trees/main?recursive=1",{cache:"no-store"});
if(!r.ok)throw Error("GitHub API "+r.status);
const j=await r.json();
paths=(j.tree||[]).filter(x=>x.type==="blob"&&/\.(glb|gltf)$/i.test(x.path)).map(x=>x.path);
repoOK=paths.length>0;
console.log("[KIX] Repository files:",paths.length);
}catch(e){
console.warn("[KIX] Repository tree unavailable:",e);
}

function exactPath(name){
return paths.find(p=>basename(p).toLowerCase()===name.toLowerCase())||null;
}
function findPath(regex){
return paths.find(p=>regex.test(basename(p)))||null;
}

async function exists(file){
if(!file)return false;
try{
const r=await fetch(urlFor(file),{method:"HEAD",cache:"no-store"});
return r.ok;
}catch(e){
return false;
}
}

const assets={};
for(const [k,v] of Object.entries(exact)){
assets[k]=repoOK?exactPath(v):v;
}

assets.UPS=repoOK?findPath(/ups/i):"UPS.glb";
assets.JETSTAR=repoOK?findPath(/jet.?star/i):"Jetstar.glb";
assets.ANA764=repoOK?
findPath(/(?:(?:767[-_ ]?400|764).*ana|ana.*(?:767[-_ ]?400|764))/i):
"Boeing_767-400_ANA.glb";

const passengerPattern=/(airbus|boeing|a20n|a21n|a320|a321|a330|a350|a380|b737|b738|b748|b763|b77|b78|b79|737|747|757|767|777|787|embraer|crj|atr|jetstar|peach|ana|jal|philippine|vietjet|cathay|etihad|starflyer|asiana|scoot|thai|eva|china|korean|iberia|airasia|hong.?kong)/i;
const cargoPattern=/(cargo|freight|freighter|fed.?ex|ups|dhl|tnt|md.?11|md11|dc.?10|dc10|yamato|transport)/i;

let randomPool=[];
if(repoOK){
randomPool=paths.filter(p=>
passengerPattern.test(basename(p))&&
!cargoPattern.test(basename(p))
);
}else{
const fallbackKeys=["PEACH","VIETJET","ANA321","STAR","CATHAY","ETIHAD","PHIL","ANA787","ANA764","JETSTAR","JAL"];
const checked=await Promise.all(fallbackKeys.map(async k=>({
key:k,file:assets[k],ok:await exists(assets[k])
})));
randomPool=checked.filter(x=>x.ok).map(x=>x.file);
}

randomPool=[...new Set(randomPool)];
for(let i=randomPool.length-1;i>0;i--){
const j=Math.floor(Math.random()*(i+1));
[randomPool[i],randomPool[j]]=[randomPool[j],randomPool[i]];
}
let randomIndex=0;

function randomAircraft(){
if(!randomPool.length)return null;
if(randomIndex>=randomPool.length){
randomIndex=0;
for(let i=randomPool.length-1;i>0;i--){
const j=Math.floor(Math.random()*(i+1));
[randomPool[i],randomPool[j]]=[randomPool[j],randomPool[i]];
}
}
return randomPool[randomIndex++];
}

if(!randomPool.length){
console.error("[KIX] No verified passenger models available for random positions.");
}

const old=window.__kixAircraftModels||[];
for(const m of old){
try{scene.primitives.remove(m);}catch(e){}
}
window.__kixAircraftModels=[];

async function getHeight(lat,lon){
const cart=C.Cartographic.fromDegrees(lon,lat);
for(let i=0;i<40;i++){
try{
const h=scene.globe.getHeight(cart);
if(Number.isFinite(h)&&(h!==0||scene.globe.tilesLoaded||i===39))return h;
}catch(e){}
scene.requestRender();
await delay(200);
}
return 0;
}

async function resolve(key){
if(key==="RANDOM"){
const p=randomAircraft();
if(p)return p;
console.error("[KIX] Random model unavailable");
return null;
}
if(key==="UPS"){
if(assets.UPS)return assets.UPS;
console.warn("[KIX] UPS model missing; using FedEx B767");
return assets.FEDEX;
}
if(key==="JETSTAR"){
if(assets.JETSTAR)return assets.JETSTAR;
console.warn("[KIX] Jetstar model missing; using passenger substitute");
return assets.STAR;
}
return assets[key]||null;
}

async function place(entry){
const [no,lat,lon,heading,key]=entry;
let file=await resolve(key);
if(!file){
console.error("[KIX] Missing model:",no,key);
return false;
}

if(!repoOK&&!await exists(file)){
console.error("[KIX] File not found:",no,file);
return false;
}

let model;
try{
const h=await getHeight(lat,lon);
const pos=C.Cartesian3.fromDegrees(lon,lat,h+OFFSET);
const hpr=new C.HeadingPitchRoll(heading*RAD,0,0);
const matrix=C.Transforms.headingPitchRollToFixedFrame(pos,hpr,C.Ellipsoid.WGS84);
model=C.Model.fromGltf({
url:urlFor(file),
modelMatrix:matrix,
scale:SCALE,
allowPicking:false
});
scene.primitives.add(model);
window.__kixAircraftModels.push(model);
await model.readyPromise;
scene.requestRender();
console.log("[KIX] Loaded",no,key,basename(file),"ground:",h,"offset:",OFFSET);
return true;
}catch(e){
if(model){
try{scene.primitives.remove(model);}catch(_){}
const i=window.__kixAircraftModels.indexOf(model);
if(i>=0)window.__kixAircraftModels.splice(i,1);
}
console.error("[KIX] Load failed:",no,key,file,e);
return false;
}
}

let index=0,success=0;
async function worker(){
while(index<coordinates.length){
const entry=coordinates[index++];
if(await place(entry))success++;
await delay(150);
}
}
await Promise.all([worker(),worker()]);
scene.requestRender();
console.log("[KIX] COMPLETE",success+"/"+coordinates.length);
console.log("[KIX] RANDOM POOL:",randomPool.length);
console.log("[KIX] ALL AIRCRAFT HEIGHT +2.5m");
})();
