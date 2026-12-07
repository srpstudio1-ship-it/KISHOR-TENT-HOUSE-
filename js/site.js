(function(){
"use strict";
function byId(id){return document.getElementById(id);}
function addMessage(text,role){
  var container=byId("assistantMessages");if(!container)return;
  var bubble=document.createElement("div");bubble.className="assistant-message "+(role==="user"?"user-message":"bot-message");bubble.textContent=text;container.appendChild(bubble);container.scrollTop=container.scrollHeight;
}
function showAssistant(open){
  var panel=byId("assistantPanel"),launcher=byId("assistantLauncher");
  panel.classList.toggle("open",open);panel.setAttribute("aria-hidden",String(!open));
  launcher.classList.toggle("hidden",open);
  if(open)byId("assistantInput").focus();
}
function setLanguage(language){
  document.documentElement.lang=language==="hi"?"hi":"en";
  document.querySelectorAll("[data-en][data-hi]").forEach(function(node){
    var value=node.getAttribute(language==="hi"?"data-hi":"data-en");
    if(value!==null){
      if(node.tagName==="INPUT"||node.tagName==="TEXTAREA")node.placeholder=value;
      else if(node.children.length===0)node.textContent=value;
      else {var textNode=Array.prototype.slice.call(node.childNodes).find(function(child){return child.nodeType===3;});if(textNode)textNode.textContent=value;else node.innerHTML=value;}
    }
  });
  var button=byId("languageSwitch");button.querySelector("span").textContent=language==="hi"?"English":"हिन्दी";
}
function setGalleryFilter(filter){
  document.querySelectorAll("[data-gallery-filter]").forEach(function(button){button.classList.toggle("active",button.getAttribute("data-gallery-filter")===filter);});
  if(window.KTHCloud)window.KTHCloud.loadGallery(filter);
}
function openLightbox(url,type,caption){
  var root=byId("galleryLightbox"),holder=byId("lightboxContent");holder.replaceChildren();
  var media;
  if((type||"").indexOf("video/")===0){media=document.createElement("video");media.controls=true;media.autoplay=true;media.playsInline=true;}
  else{media=document.createElement("img");media.alt=caption||"Kishor Tent House event";}
  media.src=url;holder.appendChild(media);byId("lightboxCaption").textContent=caption||"";
  root.classList.add("open");root.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function closeLightbox(){
  var root=byId("galleryLightbox");root.classList.remove("open");root.setAttribute("aria-hidden","true");
  var video=root.querySelector("video");if(video)video.pause();
  byId("lightboxContent").replaceChildren();document.body.style.overflow="";
}
window.KTHSite={openLightbox:openLightbox,closeLightbox:closeLightbox,setLanguage:setLanguage};

document.addEventListener("DOMContentLoaded",function(){
  var nav=byId("mainNav"),toggle=byId("menuToggle");
  toggle.addEventListener("click",function(){var open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.innerHTML=open?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>';});
  nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.innerHTML='<i class="fa-solid fa-bars"></i>';});});
  byId("languageSwitch").addEventListener("click",function(){setLanguage(document.documentElement.lang==="hi"?"en":"hi");});
  byId("closeAnnouncement").addEventListener("click",function(){byId("announcementBar").remove();});
  byId("currentYear").textContent=new Date().getFullYear();
  var date=byId("bookingDate");if(date){var localDate=new Date();date.min=[localDate.getFullYear(),String(localDate.getMonth()+1).padStart(2,"0"),String(localDate.getDate()).padStart(2,"0")].join("-");}
  document.querySelectorAll("[data-gallery-filter]").forEach(function(button){button.addEventListener("click",function(){setGalleryFilter(button.getAttribute("data-gallery-filter"));});});
  document.querySelectorAll("[data-local-gallery][data-static-image]").forEach(function(item){item.addEventListener("click",function(){openLightbox(item.getAttribute("data-static-image"),"image/",item.getAttribute("data-static-caption")||"");});});
  byId("assistantLauncher").addEventListener("click",function(){showAssistant(true);});
  byId("assistantClose").addEventListener("click",function(){showAssistant(false);});
  byId("assistantForm").addEventListener("submit",async function(event){
    event.preventDefault();var input=byId("assistantInput"),message=input.value.trim();if(!message)return;
    addMessage(message,"user");input.value="";
    var send=byId("assistantSend");send.disabled=true;var typing=document.createElement("div");typing.className="assistant-typing";typing.textContent="Kishor AI is thinking...";byId("assistantMessages").appendChild(typing);typing.style.display="block";
    var history=window.KTHChatHistory||[];history.push({role:"user",text:message});
    try{
      var reply=await window.KTHCloud.askGemini(message,history.slice(0,-1));
      addMessage(reply,"bot");history.push({role:"model",text:reply});window.KTHChatHistory=history.slice(-10);
    }catch(error){addMessage(error.message||"The assistant is unavailable right now. Please contact our team.","bot");}
    finally{typing.remove();send.disabled=false;input.focus();}
  });
  document.querySelectorAll("[data-ai-prompt]").forEach(function(button){button.addEventListener("click",function(){showAssistant(true);byId("assistantInput").value=button.getAttribute("data-ai-prompt");byId("assistantForm").requestSubmit();});});
  byId("galleryLightbox").addEventListener("click",function(event){if(event.target===byId("galleryLightbox"))closeLightbox();});
  byId("lightboxClose").addEventListener("click",closeLightbox);
  document.addEventListener("keydown",function(event){if(event.key==="Escape"){closeLightbox();showAssistant(false);}});
  byId("publicBookingForm").addEventListener("submit",async function(event){
    event.preventDefault();var form=event.currentTarget;if(!form.reportValidity())return;
    var data={
      name:byId("bookingName").value.trim(),phone:byId("bookingPhone").value.replace(/\D/g,""),
      event:byId("bookingEvent").value,date:byId("bookingDate").value,
      guests:byId("bookingGuests").value,venue:byId("bookingVenue").value.trim(),
      budget:"",notes:byId("bookingNotes").value.trim()
    };
    var button=byId("bookingSubmit");button.disabled=true;button.classList.add("is-loading");button.querySelector("span").textContent="Sending enquiry...";
    byId("bookingFormStatus").textContent="Please do not close this page while the request is being sent.";
    try{
      var reference=await window.KTHCloud.submitBooking(data);
      byId("bookingFormStatus").textContent="Thank you! Your enquiry has been recorded. Reference: "+reference+". Our team can contact you to discuss the details.";
      var waText="New Kishor Tent House enquiry\nReference: "+reference+"\nName: "+data.name+"\nPhone: "+data.phone+"\nEvent: "+data.event+"\nDate: "+data.date+"\nGuests: "+(data.guests||"Not specified")+"\nVenue: "+(data.venue||"Not specified")+"\nRequirements: "+(data.notes||"Not specified");
      var whatsapp=window.open("https://wa.me/919892880155?text="+encodeURIComponent(waText),"_blank","noopener");
      if(!whatsapp){var savedLink=document.createElement("a");savedLink.href="https://wa.me/919892880155?text="+encodeURIComponent(waText);savedLink.target="_blank";savedLink.rel="noopener noreferrer";savedLink.className="form-fallback-link";savedLink.textContent="Open WhatsApp to send your enquiry";byId("bookingFormStatus").appendChild(document.createTextNode(" "));byId("bookingFormStatus").appendChild(savedLink);}
      form.reset();
    }catch(error){
      var statusNode=byId("bookingFormStatus");
      statusNode.classList.add("error");
      statusNode.textContent=(error.message||"The online enquiry service is unavailable.")+" You can still send your details directly:";
      var fallbackText="New Kishor Tent House enquiry\nName: "+data.name+"\\nPhone: "+data.phone+"\\nEvent: "+data.event+"\\nDate: "+data.date+"\\nGuests: "+(data.guests||"Not specified")+"\\nVenue: "+(data.venue||"Not specified")+"\\nRequirements: "+(data.notes||"Not specified");
      var fallbackLink=document.createElement("a");
      fallbackLink.href="https://wa.me/919892880155?text="+encodeURIComponent(fallbackText);
      fallbackLink.target="_blank";fallbackLink.rel="noopener noreferrer";fallbackLink.className="form-fallback-link";
      fallbackLink.textContent="Open WhatsApp with this enquiry";
      statusNode.appendChild(document.createTextNode(" "));statusNode.appendChild(fallbackLink);
    }
    finally{button.disabled=false;button.classList.remove("is-loading");button.querySelector("span").textContent=document.documentElement.lang==="hi"?"बुकिंग पूछताछ भेजें":"Send booking enquiry";}
  });
  byId("statusForm").addEventListener("submit",async function(event){
    event.preventDefault();var button=byId("statusSubmit"),result=byId("statusResult");button.disabled=true;result.textContent="Checking...";
    try{
      var data=await window.KTHCloud.checkBooking(byId("statusReference").value.trim(),byId("statusPhone").value.replace(/\D/g,""));
      if(!data){result.textContent="No matching request was found. Check your reference and registered mobile number, or contact our team.";return;}
      var date=new Date(data.event_date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
      result.textContent="Reference "+data.public_reference+" · "+data.status+" · "+data.event_type+" · "+date+". This is an enquiry status, not final event confirmation.";
    }catch(error){result.textContent=error.message||"Could not check the booking status. Please contact our team.";}
    finally{button.disabled=false;}
  });
  var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target);}});},{threshold:.12});
  document.querySelectorAll(".service-card,.step-card,.about-copy,.about-visual,.section-heading").forEach(function(node){node.classList.add("reveal");observer.observe(node);});
  window.addEventListener("scroll",function(){byId("backToTop").classList.toggle("visible",window.scrollY>700);},{passive:true});
  byId("backToTop").addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});
});
})();
