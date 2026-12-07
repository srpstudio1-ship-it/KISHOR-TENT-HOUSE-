(function(){
"use strict";
var cfg=window.KTH_SUPABASE_CONFIG||{};
var client=null;
var galleryFilter="all";
if(window.supabase&&cfg.url&&cfg.anonKey){
  client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
}
function el(id){return document.getElementById(id);}
function setStatus(id,text,error){var node=el(id);if(node){node.textContent=text||"";node.classList.toggle("error",!!error);}}
function makeReference(){
  var bytes=new Uint8Array(12);
  if(window.crypto&&crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for(var i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
  var random=Array.from(bytes,function(value){return value.toString(16).padStart(2,"0");}).join("").toUpperCase();
  return "KTH-"+new Date().getFullYear()+"-"+random;
}
function galleryMessage(text){
  var grid=el("galleryGrid");if(!grid)return;
  grid.replaceChildren();var box=document.createElement("div");box.className="gallery-placeholder";
  var icon=document.createElement("i");icon.className="fa-regular fa-images";var p=document.createElement("p");p.textContent=text;
  box.append(icon,p);grid.appendChild(box);
}
function signedUrl(path){
  return client.storage.from("public-gallery").createSignedUrl(path,3600);
}
async function loadGallery(filter){
  galleryFilter=filter||galleryFilter;
  if(!client){var fallbackGrid=el("galleryGrid");if(!fallbackGrid||!fallbackGrid.querySelector("[data-local-gallery]"))galleryMessage("The online gallery will appear here once the website database is connected.");return;}
  var grid=el("galleryGrid");if(!grid)return;
  var hasStaticFallback=!!grid.querySelector("[data-local-gallery]");
  if(!hasStaticFallback)galleryMessage("Loading event photos and videos...");
  try{
    var query=client.from("media_assets").select("id,caption,media_type,object_path,created_at").eq("is_published",true).order("created_at",{ascending:false}).limit(48);
    if(galleryFilter==="image")query=query.like("media_type","image/%");
    if(galleryFilter==="video")query=query.like("media_type","video/%");
    var result=await query;if(result.error)throw result.error;
    if(!result.data||!result.data.length){if(hasStaticFallback)return;galleryMessage("No published media in this category yet. Please check back soon.");return;}
    grid.replaceChildren();
    for(var i=0;i<result.data.length;i++){
      var asset=result.data[i],url=await signedUrl(asset.object_path);
      if(url.error)continue;
      var item=document.createElement("button");item.type="button";item.className="gallery-item";item.setAttribute("aria-label",asset.caption||"Open event media");
      var media;
      if((asset.media_type||"").indexOf("video/")===0){
        media=document.createElement("video");media.muted=true;media.playsInline=true;media.preload="metadata";
        var play=document.createElement("span");play.className="gallery-video-mark";var playIcon=document.createElement("i");playIcon.className="fa-solid fa-play";play.appendChild(playIcon);item.appendChild(play);
      }else{media=document.createElement("img");media.loading="lazy";media.alt=asset.caption||"Kishor Tent House celebration";}
      media.src=url.data.signedUrl;item.appendChild(media);
      if(asset.caption){var cap=document.createElement("span");cap.className="gallery-media-caption";cap.textContent=asset.caption;item.appendChild(cap);}
      item.addEventListener("click",function(selectedAsset,selectedUrl){
        return function(){if(window.KTHSite&&window.KTHSite.openLightbox)window.KTHSite.openLightbox(selectedUrl,selectedAsset.media_type,selectedAsset.caption);};
      }(asset,url.data.signedUrl));
      grid.appendChild(item);
    }
    if(!grid.children.length)galleryMessage("The gallery is temporarily unavailable.");
  }catch(error){console.error("Gallery load failed:",error);if(!hasStaticFallback)galleryMessage("We could not load the gallery right now. Please try again later.");}
}
async function submitBooking(data){
  if(!client)throw new Error("Online booking is not connected yet. Please call or WhatsApp our team.");
  if(!data||!data.name||data.name.length<2||!/^[0-9]{10}$/.test(data.phone)||!data.event||!data.date)throw new Error("Please complete your name, valid mobile number, event type and date.");
  var reference=makeReference();
  var requirements=[
    data.venue?"Venue: "+data.venue:"",
    data.guests?"Expected guests: "+data.guests:"",
    data.budget?"Budget: "+data.budget:"",
    data.notes?"Requirements: "+data.notes:""
  ].filter(Boolean).join("\n");
  var result=await client.from("bookings").insert({
    public_reference:reference,full_name:data.name,phone:data.phone,event_type:data.event,
    event_date:data.date,requirements:requirements,status:"Waiting"
  });
  if(result.error)throw result.error;
  return reference;
}
async function checkBooking(reference,phone){
  if(!client)throw new Error("Booking status service is not connected yet. Please call our team.");
  if(!reference||!/^[0-9]{10}$/.test(phone))throw new Error("Enter the booking reference and the same 10-digit phone number used for the enquiry.");
  var result=await client.rpc("kth_public_booking_status",{p_reference:reference.trim(),p_phone:phone});
  if(result.error)throw result.error;
  if(!result.data||!result.data.length)return null;
  return result.data[0];
}
async function askGemini(message,history){
  if(!client)throw new Error("The AI assistant is being connected. Please call or WhatsApp our team for help.");
  var result=await client.functions.invoke("gemini-chat",{body:{message:message,history:(history||[]).slice(-10)}});
  if(result.error)throw result.error;
  if(!result.data||!result.data.reply)throw new Error("The assistant did not return a response. Please try again.");
  return result.data.reply;
}
window.KTHCloud={
 client:client,
 isConfigured:function(){return !!client;},
 submitBooking:submitBooking,
 checkBooking:checkBooking,
 loadGallery:loadGallery,
 askGemini:askGemini
};
document.addEventListener("DOMContentLoaded",function(){loadGallery("all");});
})();
