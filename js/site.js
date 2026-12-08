(function(){
"use strict";
function byId(id){return document.getElementById(id);}
function safeText(node,value){if(!node)return;var textNode=Array.prototype.slice.call(node.childNodes).find(function(child){return child.nodeType===3;});if(textNode)textNode.textContent=value;else if(!node.children.length)node.textContent=value;}
function addMessage(value,role){var box=byId("assistantMessages");if(!box)return;var node=document.createElement("div");node.className="assistant-message "+(role==="user"?"user-message":"bot-message");node.textContent=value;box.appendChild(node);box.scrollTop=box.scrollHeight;}
function showAssistant(open){var panel=byId("assistantPanel"),launcher=byId("assistantLauncher");if(!panel||!launcher)return;panel.classList.toggle("open",open);panel.setAttribute("aria-hidden",String(!open));launcher.classList.toggle("hidden",open);if(open&&byId("assistantInput"))byId("assistantInput").focus();}
function openLightbox(url,type,caption){var root=byId("galleryLightbox"),holder=byId("lightboxContent");if(!root||!holder)return;holder.replaceChildren();var media;if((type||"").indexOf("video/")===0){media=document.createElement("video");media.controls=true;media.autoplay=true;media.playsInline=true;}else{media=document.createElement("img");media.alt=caption||"Kishor Tent House gallery";}media.src=url;holder.appendChild(media);if(byId("lightboxCaption"))byId("lightboxCaption").textContent=caption||"";root.classList.add("open");root.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
function closeLightbox(){var root=byId("galleryLightbox");if(!root)return;root.classList.remove("open");root.setAttribute("aria-hidden","true");var video=root.querySelector("video");if(video)video.pause();if(byId("lightboxContent"))byId("lightboxContent").replaceChildren();document.body.style.overflow="";}
function setLanguage(language){var useHindi=language==="hi";document.documentElement.lang=useHindi?"hi":"en";document.querySelectorAll("[data-en][data-hi]").forEach(function(node){var value=node.getAttribute(useHindi?"data-hi":"data-en");if(value===null)return;if(node.tagName==="INPUT"||node.tagName==="TEXTAREA")node.placeholder=value;else if(value.indexOf("<")>=0)node.innerHTML=value;else safeText(node,value);});var button=byId("languageSwitch");if(button){var label=button.querySelector("span");if(label)label.textContent=useHindi?"English":"हिन्दी";}}

var scrollVideoObserver=null;
var scrollVideoStates=new WeakMap();
var activeScrollVideo=null;
var scrollVideoSoundControl=null;
var scrollVideoSoundEnabled=false;
function refreshScrollVideoSoundControl(){
 if(!scrollVideoSoundControl)return;
 var state=activeScrollVideo&&scrollVideoStates.get(activeScrollVideo);
 scrollVideoSoundControl.hidden=!(activeScrollVideo&&state&&state.visible);
 if(state&&state.visible){
  scrollVideoSoundControl.textContent=activeScrollVideo.muted?"Enable video sound":"Mute video sound";
  scrollVideoSoundControl.setAttribute("aria-label",scrollVideoSoundControl.textContent);
 }
}
function ensureScrollVideoSoundControl(){
 if(scrollVideoSoundControl||!document.body)return;
 scrollVideoSoundControl=document.createElement("button");
 scrollVideoSoundControl.type="button";
 scrollVideoSoundControl.id="kthVideoSoundControl";
 scrollVideoSoundControl.className="kth-video-sound-control";
 scrollVideoSoundControl.textContent="Enable video sound";
 scrollVideoSoundControl.hidden=true;
 scrollVideoSoundControl.addEventListener("click",function(){
  var video=activeScrollVideo,state=video&&scrollVideoStates.get(video);
  if(!video||!state||!state.visible)return;
  video.muted=!video.muted;
  state.soundEnabled=!video.muted;
  scrollVideoSoundEnabled=state.soundEnabled;
  if(!video.muted){
   var attempt=video.play();
   if(attempt&&attempt.catch)attempt.catch(function(){video.muted=true;state.soundEnabled=false;scrollVideoSoundEnabled=false;refreshScrollVideoSoundControl();});
  }
  refreshScrollVideoSoundControl();
 });
 document.body.appendChild(scrollVideoSoundControl);
}
function registerScrollVideos(root){
 if(!("IntersectionObserver" in window))return;
 ensureScrollVideoSoundControl();
 if(!scrollVideoObserver){
  scrollVideoObserver=new IntersectionObserver(function(entries){
   entries.forEach(function(entry){
    var video=entry.target,state=scrollVideoStates.get(video);if(!state)return;
    state.visible=entry.isIntersecting;
    if(entry.isIntersecting){
     activeScrollVideo=video;
     if(!state.userPaused&&!document.hidden){
      state.soundEnabled=scrollVideoSoundEnabled;
      video.muted=!scrollVideoSoundEnabled;
      var attempt=video.play();
      if(attempt&&attempt.catch)attempt.catch(function(){video.muted=true;state.soundEnabled=false;scrollVideoSoundEnabled=false;refreshScrollVideoSoundControl();});
     }
    }else{
     state.autoPausing=true;video.pause();state.autoPausing=false;
     if(activeScrollVideo===video)activeScrollVideo=null;
    }
    refreshScrollVideoSoundControl();
   });
  },{threshold:.55,rootMargin:"0px 0px -8% 0px"});
 }
 var scope=root||document;
 scope.querySelectorAll("video").forEach(function(video){
  if(scrollVideoStates.has(video))return;
  var state={visible:false,userPaused:false,autoPausing:false,soundEnabled:false};scrollVideoStates.set(video,state);
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute("playsinline","");
  video.controls=true;video.setAttribute("aria-label",video.getAttribute("aria-label")||"Event video — use controls to pause or play");
  video.addEventListener("pause",function(){if(state.visible&&!state.autoPausing&&!video.ended)state.userPaused=true;});
  video.addEventListener("play",function(event){if(event.isTrusted)state.userPaused=false;});
  video.addEventListener("volumechange",function(){state.soundEnabled=!video.muted;scrollVideoSoundEnabled=state.soundEnabled;if(activeScrollVideo===video)refreshScrollVideoSoundControl();});
  video.addEventListener("ended",function(){state.userPaused=true;});
  scrollVideoObserver.observe(video);
 });
}
window.KTHSite={openLightbox:openLightbox,closeLightbox:closeLightbox,setLanguage:setLanguage,registerScrollVideos:registerScrollVideos};
function whatsappUrl(data,reference){var lines=["New Kishor Tent House event enquiry",reference?"Reference: "+reference:"","Name: "+data.name,"Mobile: "+data.phone,"Event: "+data.event,"Event date: "+data.date,"Guests: "+(data.guests||"Not specified"),"Venue: "+(data.venue||"Not specified"),"Requirements: "+(data.notes||"Not specified")].filter(Boolean);return "https://wa.me/919892880155?text="+encodeURIComponent(lines.join("\n"));}
function addWhatsAppLink(status,url,label){status.appendChild(document.createTextNode(" "));var link=document.createElement("a");link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.className="form-fallback-link";link.textContent=label;status.appendChild(link);}
function setupBookingForm(){
var form=byId("publicBookingForm");if(!form)return;
var date=byId("bookingDate");if(date){var now=new Date();date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");}
form.addEventListener("submit",async function(event){
event.preventDefault();if(!form.reportValidity())return;
var data={name:byId("bookingName").value.trim(),phone:byId("bookingPhone").value.replace(/\D/g,""),event:byId("bookingEvent").value,date:byId("bookingDate").value,guests:byId("bookingGuests")?byId("bookingGuests").value:"",venue:byId("bookingVenue")?byId("bookingVenue").value.trim():"",notes:byId("bookingNotes")?byId("bookingNotes").value.trim():""};
var status=byId("bookingFormStatus"),button=byId("bookingSubmit"),whatsappWindow=null;
if(status){status.className="form-status";status.textContent="Saving your enquiry and opening WhatsApp...";}
if(button){button.disabled=true;button.classList.add("is-loading");}
try{
/* Reserve the new tab during the user's tap; mobile browsers may block pop-ups after an async database save. */
whatsappWindow=window.open("about:blank","_blank");
var reference=await window.KTHCloud.submitBooking(data);
var emailSent=false;
try{
 var emailPayload={
  _subject:"New Kishor Tent House enquiry — "+reference,
  _template:"table",
  _captcha:"false",
  Reference:reference,
  Name:data.name,
  Mobile:data.phone,
  Event:data.event,
  "Event date":data.date,
  Guests:data.guests||"Not specified",
  Venue:data.venue||"Not specified",
  Requirements:data.notes||"Not specified"
 };
 var emailResponse=await fetch("https://formsubmit.co/ajax/kishoretenthouse1@gmail.com",{
  method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},
  body:JSON.stringify(emailPayload)
 });
 var emailResult=await emailResponse.json().catch(function(){return {};});
 emailSent=!!(emailResponse.ok&&(emailResult.success===true||emailResult.success==="true"));
}catch(emailError){console.warn("Email notification could not be confirmed:",emailError);}
var waDestination=whatsappUrl(data,reference);
if(whatsappWindow&&!whatsappWindow.closed){whatsappWindow.location.href=waDestination;}
if(status){
 status.replaceChildren();
 var confirmation=document.createElement("strong");confirmation.textContent="Enquiry successfully saved · Reference: "+reference;status.appendChild(confirmation);
 var next=document.createElement("p");next.textContent=(whatsappWindow&&!whatsappWindow.closed?"WhatsApp opened with your full enquiry. Tap Send in WhatsApp to deliver it.":"Open WhatsApp below and tap Send.")+" "+(emailSent?"Email notification sent.":"Email notification could not be confirmed; WhatsApp remains available.");status.appendChild(next);
 var saved={public_reference:reference,status:"Waiting",event_type:data.event,event_date:data.date,venue:data.venue,guest_range:data.guests,customer_notes:data.notes,created_at:new Date().toISOString()};
 status.appendChild(renderEnquiryRecordCard(saved,true));
 try{
  var allCustomerEvents=await window.KTHCloud.checkBooking(reference,data.phone);
  if(allCustomerEvents&&allCustomerEvents.length>1){
   var pastHeading=document.createElement("h3");pastHeading.textContent="Your previous event enquiries";status.appendChild(pastHeading);
   allCustomerEvents.slice(1).forEach(function(item){status.appendChild(renderEnquiryRecordCard(item,false));});
  }
 }catch(historyError){console.warn("Past enquiry history could not be loaded:",historyError);}
 if(!whatsappWindow||whatsappWindow.closed)addWhatsAppLink(status,waDestination,"Open WhatsApp with full enquiry");
 if(!emailSent){var mailBody=["Reference: "+reference,"Name: "+data.name,"Mobile: "+data.phone,"Event: "+data.event,"Date: "+data.date,"Guests: "+(data.guests||"Not specified"),"Venue: "+(data.venue||"Not specified"),"Requirements: "+(data.notes||"Not specified")].join("\n");var mail=document.createElement("a");mail.href="mailto:kishoretenthouse1@gmail.com?subject="+encodeURIComponent("New Kishor Tent House enquiry "+reference)+"&body="+encodeURIComponent(mailBody);mail.className="form-fallback-link";mail.textContent="Email the enquiry instead";status.appendChild(document.createTextNode(" "));status.appendChild(mail);}
}
form.reset();
}catch(error){
var fallbackWa=whatsappUrl(data,"");
if(whatsappWindow&&!whatsappWindow.closed){whatsappWindow.location.href=fallbackWa;}
if(status){status.className="form-status error";status.textContent=(error.message||"The online enquiry service is not connected.")+" Website save failed; WhatsApp will still open so you can send the details. Please contact us to confirm the enquiry is recorded.";if(!whatsappWindow||whatsappWindow.closed)addWhatsAppLink(status,fallbackWa,"Open WhatsApp with full enquiry");}
}
finally{if(button){button.disabled=false;button.classList.remove("is-loading");}}
});
}
function formatEventDate(value){if(!value)return "Date not specified";var date=new Date(value+"T00:00:00");return isNaN(date.getTime())?value:date.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});}
function renderEnquiryRecordCard(item,isLatest){
 var card=document.createElement("article");card.className="kth-enquiry-record"+(isLatest?" is-latest":"");
 var head=document.createElement("div");head.className="kth-enquiry-record-head";
 var title=document.createElement("strong");title.textContent=item.public_reference||"Enquiry";
 var badge=document.createElement("span");badge.className="kth-enquiry-status";badge.textContent=item.status||"Waiting";head.append(title,badge);card.appendChild(head);
 [["Event",item.event_type||"Not specified"],["Date",formatEventDate(item.event_date)],["Venue",item.venue||"Not specified"],["Guests",item.guest_range||"Not specified"],["Requirements",item.customer_notes||item.requirements||"Not specified"],["Submitted",item.created_at?new Date(item.created_at).toLocaleString("en-IN"):""]].forEach(function(pair){if(!pair[1])return;var row=document.createElement("p"),label=document.createElement("b");label.textContent=pair[0]+": ";row.append(label,document.createTextNode(pair[1]));card.appendChild(row);});
 return card;
}
function setupStatusForm(){
 var form=byId("statusForm");if(!form)return;
 form.addEventListener("submit",async function(event){
  event.preventDefault();if(!form.reportValidity())return;
  var button=byId("statusSubmit"),result=byId("statusResult"),reference=byId("statusReference").value.trim(),phone=byId("statusPhone").value.replace(/\D/g,"");
  button.disabled=true;result.replaceChildren();result.textContent="Aapki enquiry aur past event details check ho rahi hain...";
  try{
   var records=await window.KTHCloud.checkBooking(reference,phone);result.replaceChildren();
   if(!records||!records.length){result.textContent="Is reference aur mobile number se koi enquiry nahi mili. Reference aur registered number check karein.";return;}
   var heading=document.createElement("h3");heading.textContent="Aapki enquiry history · "+records.length+" record(s)";result.appendChild(heading);
   var note=document.createElement("p");note.textContent="Latest enquiry aur isi mobile number se judi purani enquiries neeche dikh rahi hain.";result.appendChild(note);
   records.forEach(function(item,index){result.appendChild(renderEnquiryRecordCard(item,index===0));});
  }catch(error){result.textContent=error.message||"Enquiry history service abhi available nahi hai. Please team se contact karein.";}
  finally{button.disabled=false;}
 });
}
function setupGallery(){
document.querySelectorAll("[data-local-gallery][data-static-image]").forEach(function(item){item.addEventListener("click",function(){openLightbox(item.getAttribute("data-static-image"),"image/",item.getAttribute("data-static-caption")||"");});});
document.querySelectorAll("[data-gallery-filter]").forEach(function(button){button.addEventListener("click",function(){var filter=button.getAttribute("data-gallery-filter");document.querySelectorAll("[data-gallery-filter]").forEach(function(other){other.classList.toggle("active",other===button);});if(window.KTHCloud&&window.KTHCloud.isConfigured&&window.KTHCloud.isConfigured()){window.KTHCloud.loadGallery(filter);return;}var items=Array.prototype.slice.call(document.querySelectorAll("[data-local-gallery]"));var visible=0;items.forEach(function(item){var match=filter==="all"||item.getAttribute("data-media-kind")===filter;item.hidden=!match;if(match)visible++;});var grid=byId("galleryGrid"),empty=byId("galleryFilterEmpty");if(grid&&visible===0){if(!empty){empty=document.createElement("p");empty.id="galleryFilterEmpty";empty.className="gallery-filter-empty";grid.appendChild(empty);}empty.textContent="No videos have been published to this gallery yet.";empty.hidden=false;}else if(empty)empty.hidden=true;});});
}
function setupAssistant(){
if(byId("assistantLauncher"))byId("assistantLauncher").addEventListener("click",function(){showAssistant(true);});
if(byId("assistantClose"))byId("assistantClose").addEventListener("click",function(){showAssistant(false);});
var form=byId("assistantForm");if(form)form.addEventListener("submit",async function(event){event.preventDefault();var input=byId("assistantInput"),message=input.value.trim();if(!message)return;addMessage(message,"user");input.value="";var history=window.KTHChatHistory||[];var send=byId("assistantSend"),typing=document.createElement("div");send.disabled=true;typing.className="assistant-typing";typing.textContent="Kishor AI is preparing a reply...";byId("assistantMessages").appendChild(typing);try{var reply=await window.KTHCloud.askGemini(message,history);addMessage(reply,"bot");history.push({role:"user",text:message},{role:"model",text:reply});window.KTHChatHistory=history.slice(-10);}catch(error){addMessage(error.message||"The AI assistant is not available. Please contact our team.","bot");}finally{typing.remove();send.disabled=false;input.focus();}});
document.querySelectorAll("[data-ai-prompt]").forEach(function(button){button.addEventListener("click",function(){showAssistant(true);if(byId("assistantInput"))byId("assistantInput").value=button.getAttribute("data-ai-prompt");if(form)form.requestSubmit();});});
}
document.addEventListener("DOMContentLoaded",function(){
var nav=byId("mainNav"),toggle=byId("menuToggle");if(toggle&&nav)toggle.addEventListener("click",function(){var open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.innerHTML=open?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>';});
if(nav&&toggle)nav.querySelectorAll("a").forEach(function(link){link.addEventListener("click",function(){nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.innerHTML='<i class="fa-solid fa-bars"></i>';});});
if(byId("languageSwitch"))byId("languageSwitch").addEventListener("click",function(){setLanguage(document.documentElement.lang==="hi"?"en":"hi");});
if(byId("closeAnnouncement"))byId("closeAnnouncement").addEventListener("click",function(){var bar=byId("announcementBar");if(bar)bar.remove();});
if(byId("currentYear"))byId("currentYear").textContent=new Date().getFullYear();
if(byId("backToTop")){window.addEventListener("scroll",function(){byId("backToTop").classList.toggle("visible",window.scrollY>600);},{passive:true});byId("backToTop").addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});}
setupBookingForm();setupStatusForm();setupGallery();setupAssistant();registerScrollVideos(document);
var homeTrack=byId("homeMediaTrack");if(homeTrack){["homeMediaPrev","homeMediaNext"].forEach(function(id){var button=byId(id);if(button)button.addEventListener("click",function(){var distance=Math.max(240,Math.round(homeTrack.clientWidth*.75));homeTrack.scrollBy({left:id==="homeMediaNext"?distance:-distance,behavior:"smooth"});});});}
if(byId("galleryLightbox")){byId("galleryLightbox").addEventListener("click",function(event){if(event.target===byId("galleryLightbox"))closeLightbox();});if(byId("lightboxClose"))byId("lightboxClose").addEventListener("click",closeLightbox);}
document.addEventListener("keydown",function(event){if(event.key==="Escape"){closeLightbox();showAssistant(false);}});
if("IntersectionObserver" in window){var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target);}});},{threshold:.1});document.querySelectorAll(".service-card,.step-card,.about-copy,.about-visual,.section-heading,.approach-copy,.home-gallery-grid a").forEach(function(node){node.classList.add("reveal");observer.observe(node);});}
});
})();