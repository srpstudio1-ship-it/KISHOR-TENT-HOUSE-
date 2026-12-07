(function(){
"use strict";
var cfg=window.KTH_SUPABASE_CONFIG||{},client=null;
function ready(){return !!(window.supabase&&cfg.url&&cfg.anonKey&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url));}
if(ready())client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
function makeRef(){var token=(window.crypto&&crypto.randomUUID)?crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase():Math.random().toString(36).slice(2,10).toUpperCase();return "KTH-"+new Date().getFullYear()+"-"+token;}
function galleryMessage(message){var root=document.getElementById("gallery-container");if(!root)return;root.replaceChildren();var p=document.createElement("p");p.className="gallery-empty-state";p.textContent=message;root.appendChild(p);}
async function loadGallery(){
if(!client){galleryMessage("Our event gallery is being connected. Please check back soon.");return;}
var root=document.getElementById("gallery-container");if(!root)return;
try{
var result=await client.from("media_assets").select("id,caption,media_type,object_path,created_at").eq("is_published",true).order("created_at",{ascending:false});
if(result.error)throw result.error;root.replaceChildren();
if(!result.data||!result.data.length){galleryMessage("New event photos and videos will appear here soon.");return;}
for(var i=0;i<result.data.length;i++){
var asset=result.data[i],signed=await client.storage.from("public-gallery").createSignedUrl(asset.object_path,3600);
if(signed.error)continue;
var item=document.createElement("div");item.className="gallery-item";var media;
if((asset.media_type||"").indexOf("video/")===0){media=document.createElement("video");media.controls=true;media.playsInline=true;media.preload="metadata";}
else{media=document.createElement("img");media.loading="lazy";media.alt=asset.caption||"Kishor Tent House event";}
media.src=signed.data.signedUrl;item.appendChild(media);
if(asset.caption){var caption=document.createElement("p");caption.className="gallery-caption";caption.textContent=asset.caption;item.appendChild(caption);}
root.appendChild(item);
}
if(!root.children.length)galleryMessage("Gallery media is temporarily unavailable.");
}catch(error){console.error("Gallery loading error:",error);galleryMessage("The event gallery is temporarily unavailable.");}
}
window.KTHCloud={
client:client,
isConfigured:function(){return !!client;},
submitBooking:async function(data){
if(!client)throw new Error("The online booking service has not been configured.");
if(!data||!data.name||!/^[0-9]{10}$/.test(data.phone)||!data.event||!data.date)throw new Error("Please complete your name, valid mobile number, event type and date.");
var ref=makeRef(),result=await client.from("bookings").insert({public_reference:ref,full_name:data.name,phone:data.phone,event_type:data.event,event_date:data.date,requirements:data.requirements||"",status:"Waiting"});
if(result.error)throw result.error;return ref;
},
loadGallery:loadGallery
};
window.renderPermanentGallery=loadGallery;
document.addEventListener("DOMContentLoaded",loadGallery);
})();
