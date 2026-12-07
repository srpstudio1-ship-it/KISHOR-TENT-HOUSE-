(function(){
"use strict";
var client=null,user=null,role=null;
var names={gst_invoice:"GST invoice builder",bookings:"Booking manager",inventory:"Godown stock / inventory",payment_ledger:"Payment ledger",debt_reminders:"Payment reminders",gallery:"Photo & video gallery",rate_cards:"Price / rate cards",expenses:"Vendor expenses",calendar:"Event calendar / date locks",quotations:"Quotation generator",staff:"Staff allocator",services:"Service manager",transport:"Transport dispatcher",reviews:"Feedback / reviews",discounts:"Discount calculator",deal_banner:"Deal banner",ai_assistant:"AI assistant settings",access_roles:"Access roles",data_backup:"Data backup",security_logs:"Security logs"};
function el(id){return document.getElementById(id);}
function text(id,value){var n=el(id);if(n)n.textContent=value==null?"":String(value);}
function message(id,value,error){var n=el(id);if(n){n.textContent=value||"";n.style.color=error?"#ff9f9f":"#f5df8b";}}
function cell(row,value){var n=document.createElement("td");n.textContent=value==null?"":String(value);row.appendChild(n);return n;}
function actionButton(label,kind,fn){var b=document.createElement("button");b.type="button";b.className="btn small "+kind;b.textContent=label;b.addEventListener("click",fn);return b;}
async function log(action,details){if(!client||!user)return;await client.from("admin_audit_logs").insert({action:action,details:details||"",actor_id:user.id});}
function showApp(){el("loginView").classList.add("hidden");el("appView").classList.remove("hidden");text("welcomeText","Signed in as "+user.email);text("roleBadge",String(role).toUpperCase());}
function showLogin(msg){el("appView").classList.add("hidden");el("loginView").classList.remove("hidden");if(msg)message("loginError",msg,true);}
async function authorize(account){
user=account;var check=await client.from("admin_users").select("role").eq("user_id",account.id).maybeSingle();
if(check.error||!check.data||["owner","admin"].indexOf(check.data.role)<0){await client.auth.signOut();user=null;role=null;showLogin("This account has not been granted owner/admin access.");return;}
role=check.data.role;showApp();await log("OWNER_SIGN_IN","Owner session authenticated");
await Promise.all([dashboard(),bookings(),mediaList(),records(),knowledge(),activity()]);
}
async function dashboard(){
var b=await client.from("bookings").select("id",{count:"exact",head:true});
var m=await client.from("media_assets").select("id",{count:"exact",head:true}).eq("is_published",true);
var r=await client.from("business_records").select("id",{count:"exact",head:true});
text("bookingCount",b.error?"—":b.count||0);text("mediaCount",m.error?"—":m.count||0);text("recordCount",r.error?"—":r.count||0);
}
async function bookings(){
message("bookingStatus","Loading bookings...");
var result=await client.from("bookings").select("*").order("created_at",{ascending:false}).limit(250);
if(result.error){message("bookingStatus",result.error.message,true);return;}
var body=el("bookingsBody");body.replaceChildren();
(result.data||[]).forEach(function(item){
var row=document.createElement("tr");cell(row,item.public_reference);cell(row,item.full_name);cell(row,item.phone);cell(row,item.event_type);cell(row,item.event_date);cell(row,item.requirements);cell(row,item.status);
var td=document.createElement("td"),select=document.createElement("select");
["Waiting","Approved","Declined","Completed"].forEach(function(s){var opt=document.createElement("option");opt.value=s;opt.textContent=s;opt.selected=s===item.status;select.appendChild(opt);});
select.addEventListener("change",async function(){var res=await client.from("bookings").update({status:select.value}).eq("id",item.id);if(res.error){message("bookingStatus",res.error.message,true);return;}await log("BOOKING_STATUS_CHANGED",item.public_reference+" -> "+select.value);message("bookingStatus","Booking status updated.");});
td.appendChild(select);td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton("Delete","danger",async function(){if(!confirm("Permanently delete this booking?"))return;var del=await client.from("bookings").delete().eq("id",item.id);if(del.error){message("bookingStatus",del.error.message,true);return;}await log("BOOKING_DELETED",item.public_reference);await bookings();await dashboard();}));
row.appendChild(td);body.appendChild(row);
});
message("bookingStatus",(result.data||[]).length+" booking(s) loaded.");
}
function mediaCard(asset){
var card=document.createElement("div");card.className="media-card";
var preview;
if((asset.media_type||"").indexOf("video/")===0){preview=document.createElement("video");preview.controls=true;preview.preload="metadata";}
else{preview=document.createElement("img");preview.alt=asset.caption||"Event media";}
preview.dataset.path=asset.object_path;card.appendChild(preview);
var meta=document.createElement("div");meta.className="media-meta";
var caption=document.createElement("p");caption.textContent=asset.caption||"No caption";meta.appendChild(caption);
var visibility=document.createElement("p");visibility.textContent=asset.is_published?"Published":"Hidden";meta.appendChild(visibility);
meta.appendChild(actionButton(asset.is_published?"Unpublish":"Publish","secondary",async function(){
var res=await client.from("media_assets").update({is_published:!asset.is_published}).eq("id",asset.id);
if(res.error){message("uploadStatus",res.error.message,true);return;}
await log("MEDIA_VISIBILITY_CHANGED",asset.object_path);await mediaList();await dashboard();
}));
meta.appendChild(document.createTextNode(" "));
meta.appendChild(actionButton("Delete","danger",async function(){
if(!confirm("Delete this media item from the website and cloud storage?"))return;
var file=await client.storage.from("public-gallery").remove([asset.object_path]);
if(file.error){message("uploadStatus",file.error.message,true);return;}
var row=await client.from("media_assets").delete().eq("id",asset.id);
if(row.error){message("uploadStatus",row.error.message,true);return;}
await log("MEDIA_DELETED",asset.object_path);await mediaList();await dashboard();
}));
card.appendChild(meta);
client.storage.from("public-gallery").createSignedUrl(asset.object_path,3600).then(function(res){if(!res.error)preview.src=res.data.signedUrl;});
return card;
}
async function mediaList(){
var result=await client.from("media_assets").select("*").order("created_at",{ascending:false}).limit(250);
if(result.error){message("uploadStatus",result.error.message,true);return;}
var grid=el("mediaGrid");grid.replaceChildren();
(result.data||[]).forEach(function(asset){grid.appendChild(mediaCard(asset));});
if(!result.data||!result.data.length)grid.textContent="No media uploaded yet.";
}
async function uploadMedia(){
var input=el("mediaFiles"),files=Array.prototype.slice.call(input.files||[]),caption=el("mediaCaption").value.trim();
if(!files.length){message("uploadStatus","Choose one or more photos/videos first.",true);return;}
var button=el("uploadButton"),done=0;button.disabled=true;
try{
for(var i=0;i<files.length;i++){
var file=files[i];
if(file.size>100*1024*1024)throw new Error(file.name+" exceeds the 100 MB per-file limit.");
if(!/^image\/(jpeg|png|webp|gif)$|^video\/(mp4|webm|quicktime)$/.test(file.type))throw new Error(file.name+" is not an allowed image/video format.");
var safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path="gallery/"+user.id+"/"+Date.now()+"-"+i+"-"+safe;
message("uploadStatus","Uploading "+(i+1)+" of "+files.length+": "+file.name);
var upload=await client.storage.from("public-gallery").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
if(upload.error)throw upload.error;
var meta=await client.from("media_assets").insert({object_path:path,media_type:file.type,caption:caption,is_published:true,uploaded_by:user.id});
if(meta.error){await client.storage.from("public-gallery").remove([path]);throw meta.error;}
done++;await log("MEDIA_UPLOADED",path);
}
input.value="";el("mediaCaption").value="";message("uploadStatus",done+" file(s) uploaded and published.");await mediaList();await dashboard();
}catch(error){message("uploadStatus","Upload stopped after "+done+" file(s): "+(error.message||"Unknown error"),true);await mediaList();}
finally{button.disabled=false;}
}
function fillFilters(){var select=el("recordFilter");Object.keys(names).forEach(function(key){var option=document.createElement("option");option.value=key;option.textContent=names[key];select.appendChild(option);});}
async function records(){
var query=client.from("business_records").select("*").order("created_at",{ascending:false}).limit(500),filter=el("recordFilter").value;
if(filter)query=query.eq("tool_key",filter);
var result=await query;if(result.error){message("recordsStatus",result.error.message,true);return;}
var body=el("recordsBody");body.replaceChildren();
(result.data||[]).forEach(function(item){
var row=document.createElement("tr");cell(row,names[item.tool_key]||item.tool_key);cell(row,item.title);cell(row,item.amount==null?"":"₹"+Number(item.amount).toLocaleString("en-IN"));cell(row,item.event_date||"");cell(row,item.status||"");cell(row,JSON.stringify(item.details||{}));
var td=document.createElement("td");td.appendChild(actionButton("Delete","danger",async function(){if(!confirm("Delete this business record?"))return;var del=await client.from("business_records").delete().eq("id",item.id);if(del.error){message("recordsStatus",del.error.message,true);return;}await log("BUSINESS_RECORD_DELETED",item.tool_key+": "+item.title);await records();await dashboard();}));row.appendChild(td);body.appendChild(row);
});
message("recordsStatus",(result.data||[]).length+" record(s) shown.");
}
async function saveRecord(event){
event.preventDefault();var notes=el("recordDetails").value.trim(),details={};
if(notes){try{details=JSON.parse(notes);}catch(e){details={notes:notes};}}
var amount=el("recordAmount").value,payload={tool_key:el("recordCategory").value,title:el("recordTitle").value.trim(),amount:amount===""?null:Number(amount),event_date:el("recordDate").value||null,status:el("recordStatus").value,details:details,created_by:user.id};
var result=await client.from("business_records").insert(payload);
if(result.error){message("recordsStatus",result.error.message,true);return;}
await log("BUSINESS_RECORD_CREATED",payload.tool_key+": "+payload.title);el("recordForm").reset();message("recordsStatus","Record saved to the cloud database.");await records();await dashboard();
}
async function activity(){
var result=await client.from("admin_audit_logs").select("*").order("created_at",{ascending:false}).limit(100);
if(result.error){text("activityBody",result.error.message);return;}
var body=el("activityBody");body.replaceChildren();
(result.data||[]).forEach(function(item){var row=document.createElement("tr");cell(row,new Date(item.created_at).toLocaleString("en-IN"));cell(row,item.action);cell(row,item.details);body.appendChild(row);});
}
async function backup(){
message("backupStatus","Preparing backup...");
var namesToExport=["bookings","business_records","media_assets","business_knowledge"],data={exported_at:new Date().toISOString(),exported_by:user.email};
for(var i=0;i<namesToExport.length;i++){var result=await client.from(namesToExport[i]).select("*");if(result.error){message("backupStatus",result.error.message,true);return;}data[namesToExport[i]]=result.data||[];}
var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");
link.href=url;link.download="kishor-tent-house-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
message("backupStatus","Backup JSON downloaded. Media binaries remain in cloud Storage.");await log("BACKUP_EXPORTED","JSON backup downloaded");
}
async function knowledge(){
var result=await client.from("business_knowledge").select("*").order("category",{ascending:true}).order("title",{ascending:true});
if(result.error){message("knowledgeStatus",result.error.message,true);return;}
var body=el("knowledgeBody");body.replaceChildren();
(result.data||[]).forEach(function(item){
var row=document.createElement("tr");cell(row,item.category);cell(row,item.title);cell(row,item.content);cell(row,item.is_published?"Published":"Draft");
var td=document.createElement("td");
td.appendChild(actionButton("Edit","secondary",function(){
el("knowledgeEditId").value=item.id;
el("knowledgeCategory").value=item.category;
el("knowledgeTitle").value=item.title;
el("knowledgeContent").value=item.content;
el("knowledgePublished").checked=item.is_published;
el("saveKnowledgeButton").textContent="Update AI knowledge";
message("knowledgeStatus","Editing: "+item.title);
el("knowledgeForm").scrollIntoView({behavior:"smooth",block:"center"});
}));
td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton(item.is_published?"Unpublish":"Publish","secondary",async function(){
var update=await client.from("business_knowledge").update({is_published:!item.is_published,updated_by:user.id,updated_at:new Date().toISOString()}).eq("id",item.id);
if(update.error){message("knowledgeStatus",update.error.message,true);return;}
await log("AI_KNOWLEDGE_VISIBILITY_CHANGED",item.title);await knowledge();
}));
td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton("Delete","danger",async function(){
if(!confirm("Delete this AI knowledge entry?"))return;
var deleted=await client.from("business_knowledge").delete().eq("id",item.id);
if(deleted.error){message("knowledgeStatus",deleted.error.message,true);return;}
await log("AI_KNOWLEDGE_DELETED",item.title);await knowledge();
}));
row.appendChild(td);body.appendChild(row);
});
message("knowledgeStatus",(result.data||[]).length+" knowledge item(s).");
}
async function saveKnowledge(event){
event.preventDefault();
var payload={category:el("knowledgeCategory").value,title:el("knowledgeTitle").value.trim(),content:el("knowledgeContent").value.trim(),is_published:el("knowledgePublished").checked,updated_by:user.id,updated_at:new Date().toISOString()};
if(!payload.title||!payload.content){message("knowledgeStatus","Add a title and verified information.",true);return;}
var editId=el("knowledgeEditId").value;
var result=editId
? await client.from("business_knowledge").update(payload).eq("id",editId)
: await client.from("business_knowledge").insert(payload);
if(result.error){message("knowledgeStatus",result.error.message,true);return;}
await log(editId?"AI_KNOWLEDGE_UPDATED":"AI_KNOWLEDGE_CREATED",payload.category+": "+payload.title);
el("knowledgeForm").reset();el("knowledgeEditId").value="";el("knowledgePublished").checked=true;el("saveKnowledgeButton").textContent="Save AI knowledge";
message("knowledgeStatus",editId?"Knowledge updated. New conversations will use this version.":"Saved. New conversations can now use this knowledge.");await knowledge();
}
function switchPage(name){document.querySelectorAll(".page").forEach(function(p){p.classList.remove("active");});document.querySelectorAll(".navbtn[data-view]").forEach(function(b){b.classList.toggle("active",b.dataset.view===name);});var p=el(name+"-view");if(p)p.classList.add("active");}
async function signOut(){await log("OWNER_SIGN_OUT","Owner signed out");await client.auth.signOut();user=null;role=null;showLogin("You have signed out.");}
document.addEventListener("DOMContentLoaded",async function(){
fillFilters();
document.querySelectorAll(".navbtn[data-view]").forEach(function(b){b.addEventListener("click",function(){switchPage(b.dataset.view);});});
el("loginForm").addEventListener("submit",async function(event){
event.preventDefault();message("loginError","");var button=el("loginButton");button.disabled=true;button.textContent="Checking...";
var result=await client.auth.signInWithPassword({email:el("email").value.trim(),password:el("password").value});
button.disabled=false;button.textContent="Sign in securely";
if(result.error){message("loginError",result.error.message,true);return;}await authorize(result.data.user);
});
el("logoutButton").addEventListener("click",signOut);el("knowledgeForm").addEventListener("submit",saveKnowledge);el("refreshBookings").addEventListener("click",bookings);el("uploadButton").addEventListener("click",uploadMedia);el("recordForm").addEventListener("submit",saveRecord);el("recordFilter").addEventListener("change",records);el("refreshActivity").addEventListener("click",activity);el("exportButton").addEventListener("click",backup);
var cfg=window.KTH_SUPABASE_CONFIG||{};
if(!window.supabase||!cfg.url||!cfg.anonKey){el("setupNotice").classList.remove("hidden");text("setupNotice","Setup required: add the Supabase project URL and anon/publishable key in js/supabase-config.js, run supabase/schema.sql in SQL Editor, and assign an owner role.");el("loginButton").disabled=true;return;}
client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
var session=await client.auth.getSession();if(session.data&&session.data.session)await authorize(session.data.session.user);
});
})();
