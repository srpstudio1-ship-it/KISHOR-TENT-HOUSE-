(function(){
"use strict";
var client=null,user=null,role=null,allRecords=[];
var groups=[
{name:"CLIENTS & EVENT OPERATIONS",items:[
["client_crm","Client & lead CRM","Customer contacts, lead source, preferences and follow-up notes."],
["event_calendar","Event calendar","Record event dates, venues and planning milestones."],
["date_blocks","Date availability blocks","Track dates that need a manual availability check."],
["event_checklists","Event checklists","Save setup checklists and completion status."],
["event_tasks","Event tasks & reminders","Record task owners, due dates and follow-up actions."],
["client_preferences","Client preferences","Store non-sensitive setup and decoration preferences."],
["guest_planner","Guest count planner","Track guest estimates and seating requirements."],
["venue_surveys","Venue survey notes","Store measurements, site notes and access details."],
["event_timelines","Event timelines","Record event schedules and key times."],
["booking_notes","Booking preparation notes","Store planning notes linked to an event reference."]
]},
{name:"QUOTATIONS, BILLING & FINANCE",items:[
["quote_register","Quotation register","Save quotation details and revision notes."],
["quote_items","Quotation line items","Record service line items, quantities and unit values."],
["invoice_register","GST invoice records","Store invoice references and taxable amounts."],
["payment_ledger","Payment ledger","Track total values, received amounts and payment notes."],
["advance_register","Advance payment register","Record advance amounts and expected payment dates."],
["outstanding_dues","Outstanding dues","Track pending amounts and follow-up status."],
["receipt_register","Receipt register","Save receipt numbers, dates and amounts."],
["expense_register","Business expense register","Record operational expenses and categories."],
["vendor_bills","Vendor bills","Track supplier bills and due dates."],
["discount_records","Discount approvals","Record discount requests, approvals and notes."]
]},
{name:"STOCK, EQUIPMENT & RENTALS",items:[
["inventory_catalog","Inventory catalogue","Record equipment names, quantities and condition."],
["stock_inward","Stock inward register","Record items received into the store."],
["stock_outward","Stock outward register","Record equipment issued for events."],
["event_allocations","Event stock allocation","Record which equipment is assigned to an event."],
["returns_damage","Returns & damage register","Track returned items, damage and missing stock."],
["stock_valuation","Stock valuation records","Record quantity, unit value and valuation dates."],
["furniture_stock","Furniture inventory","Track chairs, tables, sofas and furniture."],
["tent_stock","Tent & canopy inventory","Track tents, canopies, ropes and structural items."],
["decor_stock","Décor & floral inventory","Track stage décor, fabrics and reusable decoration."],
["lighting_stock","Lighting & sound inventory","Track lighting, audio and electrical equipment."]
]},
{name:"VENDORS, STAFF & LOGISTICS",items:[
["vendor_directory","Vendor directory","Store supplier contacts and service notes."],
["vendor_quotes","Vendor quotations","Record supplier quotations and comparison notes."],
["purchase_orders","Purchase orders","Track purchase order references and delivery status."],
["vendor_payments","Vendor payments","Record supplier payment amounts and due status."],
["staff_directory","Staff directory","Store staff roles and non-sensitive work details."],
["staff_attendance","Staff attendance","Record attendance dates and working notes."],
["staff_assignments","Staff assignments","Allocate staff to an event and duty."],
["payroll_estimates","Payroll estimates","Record wage estimates and payment notes."],
["vehicle_register","Vehicle & transport register","Track vehicles, capacity and basic records."],
["driver_schedule","Driver & transport schedule","Record driver assignments, routes and trip times."]
]},
{name:"SERVICES, CUSTOMER EXPERIENCE & DIGITAL",items:[
["service_catalog","Service catalogue","Record service descriptions and active/inactive status."],
["rate_cards","Rate cards & package notes","Store current rates and package inclusions once verified."],
["promotion_register","Promotions & offer records","Record approved offers and their validity dates."],
["feedback_register","Customer feedback","Store review and feedback records with permission."],
["contract_register","Event contracts & documents","Record document references and signed-status notes."],
["faq_library","Customer FAQ library","Maintain frequently asked customer questions."],
["media_notes","Gallery captions & media notes","Organize captions and content publication notes."],
["ai_training_notes","AI knowledge planning notes","Prepare verified information before publishing it to the AI knowledge base."],
["maintenance_log","Equipment maintenance log","Record maintenance jobs, costs and completion."],
["team_operations","Team operations & handover notes","Record internal coordination and shift handovers."]
]}
];
var toolHelpHi={
client_crm:"Client ke naam, mobile, lead source aur follow-up details yahan save karein. Naya lead aaye to ek record banayein aur next follow-up date note karein.",
event_calendar:"Har event ki date, venue aur timing add karein. Calendar record se event schedule track karein.",
date_blocks:"Jis date par availability check ya hold lagana ho, reason ke saath block record banayein.",
event_checklists:"Setup ke har kaam ko alag checklist item banayein. Responsible person aur due date bhar kar completion update karein.",
event_tasks:"Team ke task, owner, priority aur due date add karein. Kaam poora hone par status update karein.",
client_preferences:"Customer ki theme, colour choice aur decoration requests note karein, taaki planning mein wahi preferences follow hon.",
guest_planner:"Adults, children aur VIP guest count enter karein. Isse seating aur catering estimate banane mein madad milegi.",
venue_surveys:"Venue measurements, power access aur entry details save karein. Site visit ke baad notes update karein.",
event_timelines:"Event ke milestones aur start/end time add karein. Har stage ka responsible person bhi likhein.",
booking_notes:"Booking reference ke saath preparation notes aur follow-up date save karein.",
quote_register:"Customer ke liye quotation number, validity aur tax rate record karein. Har revision ko alag record mein note karein.",
quote_items:"Quotation number ke saath service, quantity aur unit price enter karein. Har line item alag save karein.",
invoice_register:"Invoice number, customer, GSTIN aur tax rate record karein. Final invoice details verify karke hi save karein.",
payment_ledger:"Invoice reference, payment mode aur transaction reference ke saath received payment note karein.",
advance_register:"Booking reference ke against advance amount, date aur payment mode enter karein.",
outstanding_dues:"Customer ka pending amount, invoice aur follow-up status record karein. Payment milne par status update karein.",
receipt_register:"Receipt number, payer, amount/payment mode aur date enter karke receipt record maintain karein.",
expense_register:"Business expense ki category, vendor aur bill reference add karein. Har kharch ka alag record rakhein.",
vendor_bills:"Supplier ka bill number, due date aur payment status record karein.",
discount_records:"Requested discount, reason aur approver ka naam add karein. Approval ke baad hi final discount record rakhein.",
inventory_catalog:"Har item ka SKU, unit, available quantity aur reorder level enter karein. Stock list yahin maintain hoti hai.",
stock_inward:"Naya stock aane par SKU, received quantity, supplier aur date add karein.",
stock_outward:"Event ke liye nikala gaya stock, quantity aur event reference record karein. Return date bhi likhein.",
event_allocations:"Event reference ke saath har allocated item aur quantity save karein, taaki pata rahe kis event ko kya diya.",
returns_damage:"Returned, damaged aur missing quantity enter karein. Return inspection ke baad record update karein.",
stock_valuation:"SKU, quantity aur unit cost bhar kar stock ki estimated value aur valuation date record karein.",
furniture_stock:"Chairs, tables, sofas jaise furniture ki quantity, condition aur storage location update karein.",
tent_stock:"Tent/canopy type, quantity, dimensions aur condition record karein. Repair ya shortage ho to details update karein.",
decor_stock:"Decor aur floral items ki quantity, condition aur storage location maintain karein.",
lighting_stock:"Light aur sound equipment, quantity, power rating aur condition record karein.",
vendor_directory:"Supplier contact person, phone, email aur service type save karein.",
vendor_quotes:"Alag vendors ke quotation reference, amount aur validity record karke compare karein.",
purchase_orders:"Purchase order number, vendor, expected delivery aur order status track karein.",
vendor_payments:"Vendor invoice ke against paid amount aur payment date record karein.",
staff_directory:"Staff ka naam, phone, role aur zaroori work contact details maintain karein.",
staff_attendance:"Staff ki attendance date, shift aur present/absent status enter karein.",
staff_assignments:"Event reference ke saath staff member, duty aur reporting time assign karein.",
payroll_estimates:"Staff ke work days aur daily wage ke basis par estimated payment note karein.",
vehicle_register:"Vehicle number, type, capacity aur fitness expiry record karein.",
driver_schedule:"Driver, vehicle, event reference aur trip time add karke transport schedule banayein.",
service_catalog:"Available services ka naam, description, starting price aur active status update karein.",
rate_cards:"Package name, included services, rate aur validity date record karein. Rate confirm hone par hi publish karein.",
promotion_register:"Offer code, discount aur start/end date add karein. Sirf approved offers ka record rakhein.",
feedback_register:"Customer feedback, rating aur date save karein. Publish karne se pehle customer permission confirm karein.",
contract_register:"Contract reference, client, signed date aur document link record karein.",
faq_library:"Customer ke common question aur verified answer add karein. Language aur publish status bhi select karein.",
media_notes:"Photo/video filename, caption, category aur publish date note karke gallery content organize karein.",
ai_training_notes:"AI ke liye topic, verified source aur review date add karein. Sirf checked information approval ke baad use karein.",
maintenance_log:"Equipment issue, repair cost aur completion date record karein. Service ke baad status update karein.",
team_operations:"Shift handover, team member aur next action note karein, taaki agla person kaam continue kar sake."
};
var names={};groups.forEach(function(group){group.items.forEach(function(item){names[item[0]]=item[1];});});
var toolFieldSchema={"client_crm":"Customer name|Phone|Email|Lead source|Next follow-up","event_calendar":"Client name|Venue|Start time|End time","date_blocks":"Date|Reason|Notes","event_checklists":"Checklist item|Assigned to|Due date|Completed","event_tasks":"Task owner|Due date|Priority|Completion date","client_preferences":"Client name|Theme|Colour palette|Special requests","guest_planner":"Adults|Children|VIP guests|Seating style","venue_surveys":"Venue contact|Dimensions|Power access|Access notes","event_timelines":"Milestone|Start time|End time|Responsible person","booking_notes":"Booking reference|Client|Note type|Follow-up date","quote_register":"Quote number|Client|Valid until|Tax rate","quote_items":"Quote number|Service|Quantity|Unit price","invoice_register":"Invoice number|Customer|GSTIN|Tax rate","payment_ledger":"Invoice reference|Payment mode|Transaction reference|Due date","advance_register":"Booking reference|Amount received|Payment date|Payment mode","outstanding_dues":"Customer|Invoice reference|Due date|Follow-up status","receipt_register":"Receipt number|Payer|Payment mode|Payment date","expense_register":"Expense category|Vendor|Payment mode|Bill reference","vendor_bills":"Vendor|Bill number|Due date|Payment status","discount_records":"Customer|Requested discount|Approved by|Reason","inventory_catalog":"SKU|Unit|Available quantity|Reorder level","stock_inward":"SKU|Quantity received|Supplier|Received date","stock_outward":"SKU|Quantity issued|Event reference|Return date","event_allocations":"Event reference|SKU|Allocated quantity|Return due date","returns_damage":"SKU|Returned quantity|Damaged quantity|Missing quantity","stock_valuation":"SKU|Quantity|Unit cost|Valuation date","furniture_stock":"Furniture type|Available quantity|Condition|Storage location","tent_stock":"Tent type|Available quantity|Dimensions|Condition","decor_stock":"Decor item|Available quantity|Condition|Storage location","lighting_stock":"Equipment|Available quantity|Power rating|Condition","vendor_directory":"Contact person|Phone|Email|Service type","vendor_quotes":"Vendor|Quote reference|Quoted amount|Valid until","purchase_orders":"Purchase order number|Vendor|Expected delivery|Order status","vendor_payments":"Vendor|Invoice reference|Amount paid|Payment date","staff_directory":"Staff name|Phone|Role|Emergency contact","staff_attendance":"Staff name|Attendance date|Shift|Attendance status","staff_assignments":"Event reference|Staff name|Duty|Reporting time","payroll_estimates":"Staff name|Work days|Daily wage|Payment status","vehicle_register":"Vehicle number|Vehicle type|Capacity|Fitness expiry","driver_schedule":"Driver name|Vehicle number|Event reference|Trip time","service_catalog":"Service name|Description|Active status|Starting price","rate_cards":"Package name|Service inclusions|Rate|Valid until","promotion_register":"Offer code|Discount|Start date|End date","feedback_register":"Customer|Rating|Feedback date|Permission to publish","contract_register":"Contract reference|Client|Signed date|Document link","faq_library":"Question|Answer|Language|Published status","media_notes":"Media filename|Caption|Category|Publication date","ai_training_notes":"Topic|Verified source|Review date|Approval status","maintenance_log":"Equipment|Issue|Repair cost|Completion date","team_operations":"Team member|Shift|Handover note|Next action"};
function fieldInputType(label){
 var key=label.toLowerCase();
 if(/date|expiry|until|follow-up|delivery|completion/.test(key))return "date";
 if(/time|shift/.test(key))return "time";
 if(/phone|mobile/.test(key))return "tel";
 if(/email/.test(key))return "email";
 if(/quantity|qty|guests|adults|children|rating|days|capacity|discount|tax rate|unit price|unit cost|amount|rate|cost|price|wage|power rating|dimensions/.test(key))return "number";
 if(/link|url/.test(key))return "url";
 return "text";
}
function renderToolFields(toolKey,values){
 var root=el("toolSpecificFields");if(!root)return;root.replaceChildren();
 (toolFieldSchema[toolKey]||"Reference|Contact|Notes").split("|").forEach(function(label){
  var wrap=document.createElement("label");wrap.className="field";
  var title=document.createElement("span");title.textContent=label;wrap.appendChild(title);
  var input=document.createElement("input");input.type=fieldInputType(label);input.dataset.detailKey=label;
  if(input.type==="number"){input.min="0";input.step="any";}
  input.value=values&&values[label]!=null?String(values[label]):"";
  input.placeholder="Enter "+label.toLowerCase();
  wrap.appendChild(input);root.appendChild(wrap);
 });
}
function collectToolFields(){
 var data={},root=el("toolSpecificFields");if(!root)return data;
 root.querySelectorAll("[data-detail-key]").forEach(function(input){if(input.value.trim()!=="")data[input.dataset.detailKey]=input.type==="number"?Number(input.value):input.value.trim();});
 return data;
}

function el(id){return document.getElementById(id);}
function text(id,value){var node=el(id);if(node)node.textContent=value==null?"":String(value);}
function message(id,value,error){var node=el(id);if(node){node.textContent=value||"";node.style.color=error?"#f5a097":"#cfad79";}}
function cell(row,value){var node=document.createElement("td");node.textContent=value==null?"":String(value);row.appendChild(node);return node;}
function actionButton(label,kind,fn){var button=document.createElement("button");button.type="button";button.className="btn small "+kind;button.textContent=label;button.addEventListener("click",fn);return button;}
function inr(value){return "₹"+(Number(value)||0).toLocaleString("en-IN",{maximumFractionDigits:2});}
function downloadJson(filename,data){var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);}
async function log(action,details){if(!client||!user)return;var result=await client.from("admin_audit_logs").insert({action:action,details:details||"",actor_id:user.id});if(result.error)console.warn("Audit write failed",result.error.message);}
var adminAiHistory=[];
function addAdminAiMessage(value,role){var box=el("adminAiMessages");if(!box)return;var node=document.createElement("div");node.style.cssText="padding:11px 13px;border:1px solid var(--line);background:"+(role==="user"?"#282d3e":"#151a29")+";color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere";node.textContent=value;box.appendChild(node);box.scrollTop=box.scrollHeight;}
async function submitAdminAi(event){
 event.preventDefault();if(!client||!user){message("adminAiStatus","Sign in with an authorized admin account first.",true);return;}
 var input=el("adminAiInput"),button=el("adminAiSend"),question=input.value.trim();if(!question)return;
 addAdminAiMessage(question,"user");input.value="";button.disabled=true;message("adminAiStatus","Kishor AI is preparing admin guidance…");
 try{
  var result=await client.functions.invoke("gemini-chat",{body:{message:question,history:adminAiHistory.slice(-8),adminHelp:true}});
  if(result.error)throw result.error;
  if(!result.data||result.data.error)throw new Error(result.data&&result.data.error||"Admin help is temporarily unavailable.");
  var answer=String(result.data.reply||"No answer was returned.");addAdminAiMessage(answer,"assistant");
  adminAiHistory.push({role:"user",text:question},{role:"model",text:answer});adminAiHistory=adminAiHistory.slice(-10);message("adminAiStatus","Verified admin session · "+(result.data.model||"Kishor AI"));
 }catch(error){message("adminAiStatus",error.message||"Could not reach Kishor AI admin help.",true);}
 finally{button.disabled=false;input.focus();}
}
function showApp(){el("loginView").classList.add("hidden");el("appView").classList.remove("hidden");text("welcomeText","Signed in as "+user.email);text("roleBadge",String(role).toUpperCase());}
function showLogin(info){el("appView").classList.add("hidden");el("loginView").classList.remove("hidden");if(info)message("loginError",info,true);}
async function authorize(account){
user=account;
var check=await client.from("admin_users").select("role").eq("user_id",account.id).maybeSingle();
if(check.error||!check.data||["owner","admin"].indexOf(check.data.role)<0){await client.auth.signOut();user=null;role=null;showLogin("This account has not been granted owner/admin access.");return;}
role=check.data.role;showApp();await log("OWNER_SIGN_IN","Owner session authenticated");
await Promise.all([dashboard(),bookings(),mediaList(),records(),knowledge(),activity()]);
}
async function dashboard(){
var [b,m,r]=await Promise.all([
client.from("bookings").select("id",{count:"exact",head:true}),
client.from("media_assets").select("id",{count:"exact",head:true}).eq("is_published",true),
client.from("business_records").select("id",{count:"exact",head:true})
]);
text("bookingCount",b.error?"—":b.count||0);text("mediaCount",m.error?"—":m.count||0);text("recordCount",r.error?"—":r.count||0);
text("overviewStatus","Last refreshed: "+new Date().toLocaleString("en-IN"));
}
function switchPage(name){
document.querySelectorAll(".page").forEach(function(page){page.classList.toggle("active",page.id===name+"-view");});
document.querySelectorAll(".navbtn[data-view]").forEach(function(button){button.classList.toggle("active",button.dataset.view===name);});
if(name==="tools")renderFeatureGrid();
}
async function bookings(){
message("bookingStatus","Loading enquiries...");
var result=await client.from("bookings").select("*").order("created_at",{ascending:false}).limit(300);
if(result.error){message("bookingStatus",result.error.message,true);return;}
var body=el("bookingsBody");body.replaceChildren();
(result.data||[]).forEach(function(item){
var row=document.createElement("tr");cell(row,item.public_reference);cell(row,item.full_name);cell(row,item.phone);cell(row,item.event_type);cell(row,item.event_date);cell(row,item.venue);cell(row,item.guest_range);cell(row,item.customer_notes||item.requirements);cell(row,item.status);
var td=document.createElement("td"),select=document.createElement("select");
["Waiting","Approved","Declined","Completed"].forEach(function(status){var option=document.createElement("option");option.value=status;option.textContent=status;option.selected=status===item.status;select.appendChild(option);});
select.addEventListener("change",async function(){select.disabled=true;var update=await client.from("bookings").update({status:select.value}).eq("id",item.id);select.disabled=false;if(update.error){message("bookingStatus",update.error.message,true);return;}await log("BOOKING_STATUS_CHANGED",item.public_reference+" → "+select.value);message("bookingStatus","Booking status saved.");});
td.appendChild(select);td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton("Delete","danger",async function(){if(!confirm("Permanently delete this enquiry?"))return;var del=await client.from("bookings").delete().eq("id",item.id);if(del.error){message("bookingStatus",del.error.message,true);return;}await log("BOOKING_DELETED",item.public_reference);await bookings();await dashboard();}));
row.appendChild(td);body.appendChild(row);
});
message("bookingStatus",(result.data||[]).length+" enquiry record(s) loaded.");
}
function mediaCard(asset){
var card=document.createElement("div");card.className="media-card";var preview;
if((asset.media_type||"").indexOf("video/")===0){preview=document.createElement("video");preview.controls=true;preview.preload="metadata";}
else{preview=document.createElement("img");preview.alt=asset.caption||"Event media";}
card.appendChild(preview);var meta=document.createElement("div");meta.className="media-meta";
var caption=document.createElement("p");caption.textContent=asset.caption||"No caption";meta.appendChild(caption);
var visibility=document.createElement("p");visibility.textContent=asset.is_published?"Published":"Hidden";meta.appendChild(visibility);
meta.appendChild(actionButton(asset.is_published?"Unpublish":"Publish","secondary",async function(){var res=await client.from("media_assets").update({is_published:!asset.is_published}).eq("id",asset.id);if(res.error){message("uploadStatus",res.error.message,true);return;}await log("MEDIA_VISIBILITY_CHANGED",asset.object_path);await mediaList();await dashboard();}));
meta.appendChild(document.createTextNode(" "));
meta.appendChild(actionButton("Delete","danger",async function(){if(!confirm("Delete this media item and its cloud object?"))return;var file=await client.storage.from("public-gallery").remove([asset.object_path]);if(file.error){message("uploadStatus",file.error.message,true);return;}var row=await client.from("media_assets").delete().eq("id",asset.id);if(row.error){message("uploadStatus",row.error.message,true);return;}await log("MEDIA_DELETED",asset.object_path);await mediaList();await dashboard();}));
card.appendChild(meta);client.storage.from("public-gallery").createSignedUrl(asset.object_path,3600).then(function(res){if(!res.error)preview.src=res.data.signedUrl;});return card;
}
async function mediaList(options){
var quiet=!!(options&&options.quiet);
var result=await client.from("media_assets").select("*").order("created_at",{ascending:false}).limit(300);
if(result.error){if(!quiet)message("uploadStatus",result.error.message,true);return false;}
var grid=el("mediaGrid");grid.replaceChildren();
(result.data||[]).forEach(function(asset){grid.appendChild(mediaCard(asset));});
if(!result.data||!result.data.length)grid.textContent="No media uploaded yet.";
if(!quiet)message("uploadStatus",(result.data||[]).length+" media record(s).");
return true;
}
function mediaType(file){
var type=(file.type||"").toLowerCase();
if(/^image\/(jpeg|png|webp|gif)$|^video\/(mp4|webm|quicktime)$/.test(type))return type;
var extension=(file.name.split(".").pop()||"").toLowerCase();
var byExtension={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};
return byExtension[extension]||"";
}
function setUploadProgress(value){
var progress=el("uploadProgress");if(!progress)return;
progress.value=Math.max(0,Math.min(100,Number(value)||0));
progress.setAttribute("aria-valuetext",Math.round(progress.value)+"% complete");
}
async function uploadMediaObject(path,file,contentType,onProgress){
var cfg=window.KTH_SUPABASE_CONFIG||{};
if(file.size>6*1024*1024&&window.tus&&typeof window.tus.Upload==="function"){
var sessionResult=await client.auth.getSession();
var accessToken=sessionResult.data&&sessionResult.data.session&&sessionResult.data.session.access_token;
if(sessionResult.error)throw sessionResult.error;
if(!accessToken)throw new Error("Your owner session expired. Sign in again and retry the upload.");
var projectRef="";
try{projectRef=new URL(cfg.url).hostname.split(".")[0];}catch(e){}
if(!projectRef)throw new Error("The Supabase project URL is missing or invalid.");
await new Promise(function(resolve,reject){
var task=new window.tus.Upload(file,{
endpoint:"https://"+projectRef+".storage.supabase.co/storage/v1/upload/resumable",
retryDelays:[0,3000,5000,10000,20000],
chunkSize:6*1024*1024,
uploadDataDuringCreation:true,
removeFingerprintOnSuccess:true,
headers:{apikey:cfg.anonKey,authorization:"Bearer "+accessToken,"x-upsert":"false"},
allowedMetaFields:["bucketName","objectName","contentType","cacheControl","metadata"],
metadata:{bucketName:"public-gallery",objectName:path,contentType:contentType,cacheControl:"3600"},
onProgress:function(sent,total){onProgress(total?sent/total*100:0);},
onError:function(error){reject(error);},
onSuccess:function(){resolve();}
});
task.findPreviousUploads().then(function(previous){if(previous&&previous.length)task.resumeFromPreviousUpload(previous[0]);task.start();}).catch(function(){task.start();});
});
return;
}
var direct=await client.storage.from("public-gallery").upload(path,file,{cacheControl:"3600",upsert:false,contentType:contentType});
if(direct.error)throw direct.error;
onProgress(100);
}
async function uploadMedia(){
var input=el("mediaFiles"),files=Array.prototype.slice.call(input.files||[]),caption=el("mediaCaption").value.trim();
if(!files.length){message("uploadStatus","Choose one or more photos/videos first.",true);return;}
var button=el("uploadButton"),progress=el("uploadProgress"),done=0;button.disabled=true;setUploadProgress(0);
if(progress)progress.hidden=false;
try{
for(var i=0;i<files.length;i++){
var file=files[i];
if(file.size>50*1024*1024)throw new Error(file.name+" exceeds the 50 MiB per-file limit for this Storage bucket.");
var contentType=mediaType(file);if(!contentType)throw new Error(file.name+" is not an allowed image/video format. Use JPG, PNG, WebP, GIF, MP4, WebM or MOV.");
var safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path="gallery/"+user.id+"/"+Date.now()+"-"+i+"-"+safe;
message("uploadStatus","Uploading "+(i+1)+" of "+files.length+": "+file.name+" (0%)");
await uploadMediaObject(path,file,contentType,function(percent){var overall=((i+percent/100)/files.length)*100;setUploadProgress(overall);message("uploadStatus","Uploading "+(i+1)+" of "+files.length+": "+file.name+" ("+Math.round(percent)+"%)");});
var meta=await client.from("media_assets").insert({object_path:path,media_type:contentType,caption:caption,is_published:true,uploaded_by:user.id});
if(meta.error){await client.storage.from("public-gallery").remove([path]);throw meta.error;}
done++;setUploadProgress((done/files.length)*100);await log("MEDIA_UPLOADED",path);
}
input.value="";el("mediaCaption").value="";var refreshed=await mediaList({quiet:true});await dashboard();message("uploadStatus",refreshed?done+" file(s) uploaded and published.":done+" file(s) uploaded. The media list did not refresh; reload this page to verify.",!refreshed);
}catch(error){var detail=error&&error.message?error.message:String(error||"Unknown error");await mediaList({quiet:true});message("uploadStatus","Upload stopped after "+done+" file(s): "+detail,true);}
finally{button.disabled=false;}
}
function fillFilters(){
var category=el("recordCategory"),filter=el("recordFilter");category.replaceChildren();filter.replaceChildren();
var first=document.createElement("option");first.value="";first.textContent="Choose tool category";category.appendChild(first);
var all=document.createElement("option");all.value="";all.textContent="All tool categories";filter.appendChild(all);
Object.keys(names).forEach(function(key){[category,filter].forEach(function(select){var option=document.createElement("option");option.value=key;option.textContent=names[key];select.appendChild(option);});});
}
var selectedToolKey="";
function renderFeatureGrid(){
var root=el("featureGrid"),nav=el("toolCategoryNav");if(!root)return;root.replaceChildren();if(nav)nav.replaceChildren();
groups.forEach(function(group,groupIndex){
var section=document.createElement("section");section.className="feature-group";section.id="tool-group-"+groupIndex;
var heading=document.createElement("h2");heading.textContent=group.name;section.appendChild(heading);
if(nav){var jump=document.createElement("button");jump.type="button";jump.textContent=group.name+" · "+group.items.length;jump.addEventListener("click",function(){section.scrollIntoView({behavior:"smooth",block:"start"});nav.querySelectorAll("button").forEach(function(item){item.classList.toggle("active",item===jump);});});nav.appendChild(jump);}
var grid=document.createElement("div");grid.className="feature-grid";
group.items.forEach(function(item){
var button=document.createElement("button");button.type="button";button.className="feature-card";button.dataset.toolKey=item[0];
var number=Object.keys(names).indexOf(item[0])+1;
var badge=document.createElement("span");badge.textContent="TOOL "+String(number).padStart(2,"0");
var title=document.createElement("strong");title.textContent=item[1];
var desc=document.createElement("small");desc.textContent=toolHelpHi[item[0]]||item[2];button.append(badge,title,desc);
button.addEventListener("click",function(){
selectedToolKey=item[0];document.querySelectorAll(".feature-card").forEach(function(card){card.classList.toggle("selected",card===button);});
text("toolHelpTitle",item[1]);text("toolHelpSummary",item[2]);text("toolHelpHinglish",toolHelpHi[item[0]]||"Is tool mein zaroori details bharein aur Save button dabayein.");
var fields=(toolFieldSchema[item[0]]||"Reference|Contact|Notes").split("|").join(", ");
text("toolHelpSteps","Is tool ke fields: "+fields+". Step 1: 'Is tool ko use karein' dabayein. Step 2: Record title aur upar diye gaye relevant fields bharein. Step 3: Save record dabayein. Step 4: All records mein search, edit, delete aur export kar sakte hain. Har record cloud database mein admin login ke saath save hota hai.");
el("toolHelpPanel").classList.remove("hidden");
});
grid.appendChild(button);
});
section.appendChild(grid);root.appendChild(section);
});
var open=el("toolHelpOpen");if(open)open.onclick=function(){
if(!selectedToolKey)return;var key=selectedToolKey;el("recordForm").reset();el("recordEditId").value="";el("recordCategory").value=key;renderToolFields(key,{});
el("saveRecordButton").textContent="Save "+names[key]+" record";
message("recordsStatus",names[key]+": "+(toolHelpHi[key]||"Details bharein aur Save dabayein."));
switchPage("records");el("recordTitle").focus();
};
}
function safeDetails(item){try{return JSON.stringify(item.details||{});}catch(e){return "";}}
function startEdit(item){
el("recordEditId").value=item.id;el("recordCategory").value=item.tool_key;el("recordTitle").value=item.title||"";el("recordAmount").value=item.amount==null?"":item.amount;el("recordDate").value=item.event_date||"";el("recordStatus").value=item.status||"Active";el("recordDetails").value=safeDetails(item);renderToolFields(item.tool_key,item.details||{});el("saveRecordButton").textContent="Update cloud record";message("recordsStatus","Editing "+(item.title||"record")+".");window.scrollTo({top:0,behavior:"smooth"});
}
async function records(){
var query=client.from("business_records").select("*").order("created_at",{ascending:false}).limit(1000),filter=el("recordFilter").value;
if(filter)query=query.eq("tool_key",filter);
var result=await query;if(result.error){message("recordsStatus",result.error.message,true);return;}
allRecords=result.data||[];
var search=(el("recordSearch").value||"").trim().toLowerCase();
var shown=allRecords.filter(function(item){var target=[item.title,item.tool_key,item.status,JSON.stringify(item.details||{})].join(" ").toLowerCase();return !search||target.indexOf(search)>=0;});
var body=el("recordsBody");body.replaceChildren();
shown.forEach(function(item){
var row=document.createElement("tr");cell(row,names[item.tool_key]||item.tool_key);cell(row,item.title);cell(row,item.amount==null?"":inr(item.amount));cell(row,item.event_date||"");cell(row,item.status||"");cell(row,JSON.stringify(item.details||{}));
var td=document.createElement("td");td.appendChild(actionButton("Edit","secondary",function(){startEdit(item);}));
td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton("Delete","danger",async function(){if(!confirm("Delete this record permanently?"))return;var del=await client.from("business_records").delete().eq("id",item.id);if(del.error){message("recordsStatus",del.error.message,true);return;}await log("BUSINESS_RECORD_DELETED",item.tool_key+": "+item.title);await records();await dashboard();}));
row.appendChild(td);body.appendChild(row);
});
message("recordsStatus",shown.length+" record(s) shown · "+allRecords.length+" in selected scope.");
}
async function saveRecord(event){
event.preventDefault();var notes=el("recordDetails").value.trim(),details={};
if(notes){try{details=JSON.parse(notes);}catch(e){details={notes:notes};}}details=Object.assign({},details,collectToolFields());
var amount=el("recordAmount").value,payload={tool_key:el("recordCategory").value,title:el("recordTitle").value.trim(),amount:amount===""?null:Number(amount),event_date:el("recordDate").value||null,status:el("recordStatus").value,details:details};
if(!payload.tool_key||!payload.title){message("recordsStatus","Choose a tool category and enter a record title.",true);return;}
var editId=el("recordEditId").value,result;
if(editId)result=await client.from("business_records").update(payload).eq("id",editId);
else{payload.created_by=user.id;result=await client.from("business_records").insert(payload);}
if(result.error){message("recordsStatus",result.error.message,true);return;}
await log(editId?"BUSINESS_RECORD_UPDATED":"BUSINESS_RECORD_CREATED",payload.tool_key+": "+payload.title);
el("recordForm").reset();el("recordEditId").value="";el("saveRecordButton").textContent="Save record to cloud";message("recordsStatus",editId?"Record updated.":"Record saved to the cloud database.");await records();await dashboard();
}
async function exportRecords(){
var rows=allRecords||[],scope=el("recordFilter").value;var list=scope?rows.filter(function(r){return r.tool_key===scope;}):rows;
downloadJson("kishor-tool-records-"+new Date().toISOString().slice(0,10)+".json",{exported_at:new Date().toISOString(),records:list});
message("recordsStatus",list.length+" records exported.");await log("BUSINESS_RECORDS_EXPORTED",list.length+" records");
}
function calculate(id,fn){var target=el(id);if(target)target.textContent=fn();}
function updateCalculators(){
var n=function(id){return Math.max(0,Number(el(id).value)||0);};
calculate("gstResult",function(){var base=n("gstBase"),rate=n("gstRate"),tax=base*rate/100;return "GST: "+inr(tax)+" · Total: "+inr(base+tax);});
calculate("discountResult",function(){var base=n("discountBase"),rate=Math.min(100,n("discountRate")),save=base*rate/100;return "Discount: "+inr(save)+" · Net: "+inr(base-save);});
calculate("balanceResult",function(){var total=n("balanceTotal"),paid=n("balancePaid");return "Balance due: "+inr(Math.max(0,total-paid))+(paid>total?" · Received exceeds bill by "+inr(paid-total):"");});
calculate("stockResult",function(){return "Estimated stock value: "+inr(n("stockQty")*n("stockRate"));});
}
async function activity(){
var result=await client.from("admin_audit_logs").select("*").order("created_at",{ascending:false}).limit(150);
if(result.error){message("backupStatus",result.error.message,true);return;}
var body=el("activityBody");body.replaceChildren();
(result.data||[]).forEach(function(item){var row=document.createElement("tr");cell(row,new Date(item.created_at).toLocaleString("en-IN"));cell(row,item.action);cell(row,item.details);body.appendChild(row);});
}
async function backup(){
message("backupStatus","Preparing secure database export...");
var tables=["bookings","business_records","media_assets","business_knowledge"],data={exported_at:new Date().toISOString(),exported_by:user.email};
for(var i=0;i<tables.length;i++){var result=await client.from(tables[i]).select("*");if(result.error){message("backupStatus",result.error.message,true);return;}data[tables[i]]=result.data||[];}
downloadJson("kishor-tent-house-backup-"+new Date().toISOString().slice(0,10)+".json",data);
message("backupStatus","JSON backup downloaded. Media binaries remain in private cloud Storage.");await log("BACKUP_EXPORTED","JSON backup downloaded");
}
async function knowledge(){
var result=await client.from("business_knowledge").select("*").order("category",{ascending:true}).order("title",{ascending:true});
if(result.error){message("knowledgeStatus",result.error.message,true);return;}
var body=el("knowledgeBody");body.replaceChildren();
(result.data||[]).forEach(function(item){
var row=document.createElement("tr");cell(row,item.category);cell(row,item.title);cell(row,item.content);cell(row,item.is_published?"Published":"Draft");var td=document.createElement("td");
td.appendChild(actionButton("Edit","secondary",function(){el("knowledgeEditId").value=item.id;el("knowledgeCategory").value=item.category;el("knowledgeTitle").value=item.title;el("knowledgeContent").value=item.content;el("knowledgePublished").checked=item.is_published;el("saveKnowledgeButton").textContent="Update AI knowledge";message("knowledgeStatus","Editing "+item.title);el("knowledgeForm").scrollIntoView({behavior:"smooth",block:"center"});}));
td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton(item.is_published?"Unpublish":"Publish","secondary",async function(){var update=await client.from("business_knowledge").update({is_published:!item.is_published,updated_by:user.id,updated_at:new Date().toISOString()}).eq("id",item.id);if(update.error){message("knowledgeStatus",update.error.message,true);return;}await log("AI_KNOWLEDGE_VISIBILITY_CHANGED",item.title);await knowledge();}));
td.appendChild(document.createTextNode(" "));
td.appendChild(actionButton("Delete","danger",async function(){if(!confirm("Delete this AI knowledge entry?"))return;var deleted=await client.from("business_knowledge").delete().eq("id",item.id);if(deleted.error){message("knowledgeStatus",deleted.error.message,true);return;}await log("AI_KNOWLEDGE_DELETED",item.title);await knowledge();}));
row.appendChild(td);body.appendChild(row);
});
message("knowledgeStatus",(result.data||[]).length+" verified knowledge item(s).");
}
async function saveKnowledge(event){
event.preventDefault();var payload={category:el("knowledgeCategory").value,title:el("knowledgeTitle").value.trim(),content:el("knowledgeContent").value.trim(),is_published:el("knowledgePublished").checked,updated_by:user.id,updated_at:new Date().toISOString()};
if(!payload.title||!payload.content){message("knowledgeStatus","Add a title and verified information.",true);return;}
var editId=el("knowledgeEditId").value,result=editId?await client.from("business_knowledge").update(payload).eq("id",editId):await client.from("business_knowledge").insert(payload);
if(result.error){message("knowledgeStatus",result.error.message,true);return;}
await log(editId?"AI_KNOWLEDGE_UPDATED":"AI_KNOWLEDGE_CREATED",payload.category+": "+payload.title);
el("knowledgeForm").reset();el("knowledgeEditId").value="";el("knowledgePublished").checked=true;el("saveKnowledgeButton").textContent="Save AI knowledge";message("knowledgeStatus",editId?"Knowledge updated.":"Knowledge saved for the assistant.");await knowledge();
}
async function signOut(){await log("OWNER_SIGN_OUT","Owner signed out");await client.auth.signOut();user=null;role=null;showLogin("You have signed out.");}
document.addEventListener("DOMContentLoaded",async function(){
fillFilters();renderFeatureGrid();renderToolFields(el("recordCategory").value,{});updateCalculators();
if(el("adminToolSearch"))el("adminToolSearch").addEventListener("input",function(){var query=this.value.trim().toLowerCase();document.querySelectorAll(".feature-group").forEach(function(group){var visible=0;group.querySelectorAll(".feature-card").forEach(function(card){var match=!query||card.textContent.toLowerCase().indexOf(query)>=0;card.hidden=!match;if(match)visible++;});group.hidden=visible===0;});});
el("recordCategory").addEventListener("change",function(){renderToolFields(this.value,{});});
document.querySelectorAll(".navbtn[data-view]").forEach(function(button){button.addEventListener("click",function(){switchPage(button.dataset.view);});});
el("loginForm").addEventListener("submit",async function(event){event.preventDefault();message("loginError","");var button=el("loginButton");button.disabled=true;button.textContent="Checking...";var result=await client.auth.signInWithPassword({email:el("email").value.trim(),password:el("password").value});button.disabled=false;button.textContent="Sign in securely";if(result.error){message("loginError",result.error.message,true);return;}await authorize(result.data.user);});
el("logoutButton").addEventListener("click",signOut);if(el("adminAiForm"))el("adminAiForm").addEventListener("submit",submitAdminAi);el("knowledgeForm").addEventListener("submit",saveKnowledge);el("refreshBookings").addEventListener("click",bookings);el("uploadButton").addEventListener("click",uploadMedia);el("recordForm").addEventListener("submit",saveRecord);el("recordFilter").addEventListener("change",records);el("recordSearch").addEventListener("input",records);el("refreshActivity").addEventListener("click",activity);el("exportButton").addEventListener("click",backup);el("exportRecordsButton").addEventListener("click",exportRecords);
el("cancelRecordEdit").addEventListener("click",function(){el("recordForm").reset();el("recordEditId").value="";renderToolFields(el("recordCategory").value,{});el("saveRecordButton").textContent="Save record to cloud";message("recordsStatus","Form cleared.");});
["gstBase","gstRate","discountBase","discountRate","balanceTotal","balancePaid","stockQty","stockRate"].forEach(function(id){el(id).addEventListener("input",updateCalculators);});
var cfg=window.KTH_SUPABASE_CONFIG||{};
if(!window.supabase||!cfg.url||!cfg.anonKey){el("setupNotice").classList.remove("hidden");text("setupNotice","Backend setup required: add the Supabase project URL and anon/publishable key in js/supabase-config.js, run supabase/schema.sql, create the owner account and assign the owner role. No hard-coded admin password is used.");el("loginButton").disabled=true;return;}
client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
var session=await client.auth.getSession();if(session.data&&session.data.session)await authorize(session.data.session.user);
});
})();

