(function(){
"use strict";
const EMAIL_KEY="email_usuario",RECEIPT_KEY="corr",PREFERENCE_KEY="email_receipts_enabled";
function validEmail(value){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value||"").trim())}
function enabled(){try{return JSON.parse(localStorage.getItem(RECEIPT_KEY)||"false")===true}catch(_){return false}}
function preferred(){return localStorage.getItem(PREFERENCE_KEY)==="true"}
function removeReportUi(){document.querySelectorAll("app-cuenta .email-report-card,app-movimientos .mov-report-button").forEach(node=>node.remove())}
function enhanceAccount(){
 removeReportUi();
 const savedEmail=String(localStorage.getItem(EMAIL_KEY)||"").trim();
 if(preferred()&&validEmail(savedEmail))localStorage.setItem(RECEIPT_KEY,"true");
 const cards=Array.from(document.querySelectorAll("app-cuenta .service-card"));
 const card=cards.find(item=>{const title=item.querySelector("strong");return title&&title.textContent.trim()==="Constancias por correo"});
 if(!card)return;
 const subtitle=card.querySelector(".service-copy span"),subtitleText="Recibe una constancia después de cada yapeo";
 if(subtitle&&subtitle.textContent!==subtitleText)subtitle.textContent=subtitleText;
 const input=card.querySelector('input[type="email"]');
 const button=card.querySelector('button[aria-label="Enviar constancias por correo"]');
 let status=card.querySelector(".email-receipt-status");
 if(!status){status=document.createElement("span");status.className="email-receipt-status";card.appendChild(status)}
 const paint=()=>{
  const email=String(input&&input.value||localStorage.getItem(EMAIL_KEY)||"").trim();
  const domState=button&&button.getAttribute("aria-checked");
  const active=(domState===null?(enabled()||preferred()):domState==="true")&&validEmail(email);
  const invalid=email.length>0&&!validEmail(email);
  const text=active?"● CORREO ACTIVO":invalid?"● CORREO INCORRECTO":"○ CORREO INACTIVO";
  if(status.textContent!==text)status.textContent=text;
  status.classList.toggle("is-active",active);
  status.classList.toggle("is-error",invalid);
 };
 if(input&&!input.dataset.receiptEmailBound){
  input.dataset.receiptEmailBound="1";
  const save=()=>{const email=String(input.value||"").trim();if(email)localStorage.setItem(EMAIL_KEY,email);else localStorage.removeItem(EMAIL_KEY);paint()};
  input.addEventListener("input",save);input.addEventListener("change",save);input.addEventListener("blur",save);
 }
 if(button&&!button.dataset.receiptStatusBound){button.dataset.receiptStatusBound="1";button.addEventListener("click",()=>setTimeout(()=>{const on=button.getAttribute("aria-checked")==="true";localStorage.setItem(PREFERENCE_KEY,String(on));localStorage.setItem(RECEIPT_KEY,JSON.stringify(on));paint()},80))}
 paint();
}
document.addEventListener("click",event=>{
 const saveButton=event.target&&event.target.closest&&event.target.closest("app-cuenta .save-button");
 if(!saveButton)return;
 const input=document.querySelector('app-cuenta .service-card input[type="email"]');
 const toggle=document.querySelector('app-cuenta button[aria-label="Enviar constancias por correo"]');
 const email=String(input&&input.value||localStorage.getItem(EMAIL_KEY)||"").trim();
 const keep=toggle&&toggle.getAttribute("aria-checked")==="true";
 if(validEmail(email))localStorage.setItem(EMAIL_KEY,email);
 localStorage.setItem(PREFERENCE_KEY,String(keep&&validEmail(email)));
 if(keep&&validEmail(email))localStorage.setItem(RECEIPT_KEY,"true");
 const started=Date.now(),timer=setInterval(()=>{if(validEmail(email))localStorage.setItem(EMAIL_KEY,email);if(keep&&validEmail(email))localStorage.setItem(RECEIPT_KEY,"true");if(Date.now()-started>30000)clearInterval(timer)},800);
},true);
const observer=new MutationObserver(()=>enhanceAccount());
observer.observe(document.documentElement,{childList:true,subtree:true});
enhanceAccount();
})();
