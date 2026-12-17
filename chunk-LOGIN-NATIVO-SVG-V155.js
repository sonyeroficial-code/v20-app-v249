import{
a as S}
from"./chunk-UNN6333T.js";
import{
e as T}
from"./chunk-CPY2PVHH.js";
import{
i as B,
j as k,
k as O,
o as D}
from"./chunk-V726JLR5.js";
import{
$a as U,
Da as l,
Ea as b,
Pa as u,
Ra as p,
Ta as x,
Wa as i,
Xa as r,
Ya as d,
ca as C,
cb as s,
db as f,
gb as v,
hb as w,
ib as E,
kb as a,
la as g,
lb as y,
ma as F,
mb as M,
na as h,
oa as _,
tb as P,
xb as A}
from"./chunk-OKMIFRQF.js";
import"./chunk-CGT2X6C5.js";
var V=["container"],
q=(n,
c,
t)=>({
"background-color":n,
width:c,
height:t,
"border-radius":"50%"}
);
function I(n,
c){
n&1&&(i(0,
"span",
24),
a(1,
" Ingresa tu clave "),
r())}
function z(n,
c){
if(n&1&&(i(0,
"div",
27),
d(1,
"div",
28),
r()),
n&2){
let t=c.$implicit;
l(),
p("ngStyle",
A(1,
q,
t.color,
t.color==="rgb(94 93 93)"?"3vw":"2vw",
t.color==="rgb(94 93 93)"?"3vw":"2vw"))}
}
function j(n,
c){
if(n&1&&(i(0,
"div",
25),
u(1,
z,
2,
5,
"div",
26),
r()),
n&2){
let t=f();
l(),
p("ngForOf",
t.points)}
}
function N(n,
c){
if(n&1){
let t=U();
i(0,
"div")(1,
"button",
2),
s("click",
function(){
let e=g(t).$implicit,
m=f();
return F(m.type(!1,
e.value))}
),
a(2),
r()()}
if(n&2){
let t=c.$implicit;
l(2),
y(t.label)}
}
function Q(n,
c){
n&1&&(i(0,
"p"),
a(1,
"Escanea tu huella digital."),
r())}
function R(n,
c){
n&1&&(i(0,
"p"),
a(1,
"Escaneando huella..."),
r())}
function G(n,
c){
n&1&&(i(0,
"p"),
a(1,
"Huella verificada."),
r())}
function Y(n,
c){
if(n&1){
let t=U();
i(0,
"div",
29),
s("click",
function(){
g(t);
let e=f();
return F(e.cerrarModalBiometrico())}
),
i(1,
"div",
30),
s("click",
function(e){
return g(t),
F(e.stopPropagation())}
),
i(2,
"div",
31)(3,
"h2"),
a(4,
"Confirma tu dato biometrico"),
r(),
u(5,
Q,
2,
0,
"p",
32)(6,
R,
2,
0,
"p",
32)(7,
G,
2,
0,
"p",
32),
i(8,
"button",
33),
s("click",
function(){
g(t);
let e=f();
return F(e.cerrarModalBiometrico())}
),
a(9,
"CANCELAR"),
r()(),
i(10,
"button",
34),
s("pointerdown",
function(){
g(t);
let e=f();
return F(e.iniciarPresionHuella())}
)("pointerup",
function(){
g(t);
let e=f();
return F(e.terminarPresionHuella())}
)("pointercancel",
function(){
g(t);
let e=f();
return F(e.terminarPresionHuella())}
),
d(11,
"i",
35),
r(),
i(12,
"div",
36)(13,
"div",
37),
d(14,
"i",
38),
r(),
i(15,
"div",
39),
d(16,
"i",
40),
i(17,
"span"),
a(18,
"Secured by"),
d(19,
"br"),
a(20,
"Knox"),
r()()()()()}
if(n&2){
let t=f();
l(5),
p("ngIf",
t.estadoBiometria==="idle"),
l(),
p("ngIf",
t.estadoBiometria==="scanning"),
l(),
p("ngIf",
t.estadoBiometria==="success"),
l(3),
x("scanning",
t.estadoBiometria==="scanning")("success",
t.estadoBiometria==="success")}
}
function K(n,
c){
if(n&1&&d(0,
"app-preload",
41),
n&2){
let t=f();
p("palabra",
t.mensajePreload)}
}
function X(n,
c){
if(n&1){
let t=U();
i(0,
"div",
42)(1,
"div",
43)(2,
"img",
44),
s("click",
function(){
g(t);
let e=f();
return F(e.yeConexion())}
),
r(),
i(3,
"p",
45),
a(4,
" No est\xE1s conectado a internet "),
r(),
i(5,
"p",
46),
a(6,
" Verifica que tu tel\xE9fono est\xE9 conectado a una red wifi o a datos m\xF3viles. "),
r()()()}
}
var tt=(()=>{
class n{
mostrarComponentePreload(){
document.documentElement.classList.remove("v20-login-error-active"),
this.mensajePreload="Validando datos...",
this.mostrarPreload=!0,
setTimeout(()=>{
this.mostrarPreload=!1,
this.router.navigate(["/home"],
{
queryParams:{
anuncio:!0}
}
)}
,
2e3)}
noConexion(){
this.conexion=!0}
yeConexion(){
this.conexion=!1}

olvidoClave(){
window.dispatchEvent(new CustomEvent("v20:abrir-recuperacion-celular"))}

irCambioNumero(){
this.router.navigate(["/nuevo-numero"])}

irAyuda(){
window.open("https://example.invalid/support",
"_blank")}
mostrarPrecarga(){
this.precarga=!0,
setTimeout(()=>{
this.ocultarPrecarga()}
,
3e3)}
ocultarPrecarga(){
let t=document.querySelector(".precarga");
t&&(t.classList.add("oculta"),
setTimeout(()=>{
this.precarga=!1}
,
500))}
ngOnInit(){
this.generarTeclas(),
localStorage.getItem("anuncio")||localStorage.setItem("anuncio",
JSON.stringify(!0)),
this.v20BiometricLoginHandler=()=>{
this.mostrarPreload=!1,
this.router.navigate(["/home"],
{
queryParams:{
anuncio:!0}
}
)}
,
window.addEventListener("v20:biometria-login-exitosa",
this.v20BiometricLoginHandler)}
ngOnDestroy(){
this.limpiarTimersBiometria(),
this.v20BiometricLoginHandler&&window.removeEventListener("v20:biometria-login-exitosa",
this.v20BiometricLoginHandler)}
constructor(t){
this.router=t,
this.mensajePreload="Validando datos...",
this.mostrarPreload=!1,
this.precarga=!1,
this.conexion=!1,
this.mostrarModalBiometrico=!1,
this.estadoBiometria="idle",
this.biometriaEnProceso=!1,
this.holdMinimoBiometriaMs=2e3,
this.biometriaTimers=[],
this.clave="",
this.position=0,
this.points=[{
color:"rgb(155 155 155)",
write:!0}
,
{
color:"rgb(155 155 155)",
write:!0}
,
{
color:"rgb(155 155 155)",
write:!0}
,
{
color:"rgb(155 155 155)",
write:!0}
,
{
color:"rgb(155 155 155)",
write:!0}
,
{
color:"rgb(155 155 155)",
write:!0}
],
this.teclas=[]}
generarTeclas(){
let t=this.shuffleArray([0,
1,
2,
3,
4,
5,
6,
7,
8,
9]);
this.teclas=t.slice(0,
9).map(o=>({
label:o.toString(),
value:o.toString()}
)),
this.teclaCentroInferior={
label:t[9].toString(),
value:t[9].toString()}
}
shuffleArray(t){
for(let o=t.length-1;
o>0;
o--){
let e=Math.floor(Math.random()*(o+1));
[t[o],
t[e]]=[t[e],
t[o]]}
return t}
type(t,
o){
try{
if(this.mostrarModalBiometrico||localStorage.getItem("v20-recovery-login-key")&&sessionStorage.getItem("v20-recovery-login-attempts")==="0")return;
t?(this.clave.length===6?(this.position=5,
this.points[this.position].color="rgb(155 155 155)",
this.clave=this.clave.slice(0,
-1)):this.clave.length===1?(this.clave="",
this.position=0):this.position>0?(this.position-=1,
this.clave=this.clave.slice(0,
-1)):(this.position=0,
this.clave=""),
this.points[this.position].color="rgb(155 155 155)"):!t&&this.clave.length<6&&(this.clave+=o,
this.points[this.position].color="rgb(94 93 93)",
this.position<5&&(this.position+=1)),
this.clave.length===6&&this.validarClaveRecuperada()}
catch{
}
}
validarClaveRecuperada(){
let t=localStorage.getItem("v20-recovery-login-key");
if(!t||this.clave===t){
sessionStorage.setItem("v20-recovery-login-attempts",
"3"),
this.mostrarComponentePreload();
return}
let o=parseInt(sessionStorage.getItem("v20-recovery-login-attempts")||"3",
10);
o=Math.max(0,
o-1),
sessionStorage.setItem("v20-recovery-login-attempts",
String(o)),
this.mostrarErrorClave(o)}
mostrarErrorClave(t){
this.mensajePreload=t===0?"Clave bloqueada. Cambia tu contraseña para continuar":t===1?"Contraseña incorrecta. Te queda 1 intento":"Contraseña incorrecta. Te quedan "+t+" intentos",
document.documentElement.classList.add("v20-login-error-active"),
this.mostrarPreload=!0,
setTimeout(()=>{
this.mostrarPreload=!1,
document.documentElement.classList.remove("v20-login-error-active"),
this.mensajePreload="Validando datos...",
this.reset()}
,
t===0?3e3:2100)}
reset(){
this.clave="",
this.position=0,
this.points.forEach(t=>{
t.color="rgba(255, 255, 255, 0.180)"}
)}
abrirModalBiometrico(){
this.precarga||this.mostrarPreload||window.dispatchEvent(new CustomEvent("v20:abrir-biometria-intro"))}
cerrarModalBiometrico(){
this.limpiarTimersBiometria(),
this.mostrarModalBiometrico=!1,
this.estadoBiometria="idle",
this.biometriaEnProceso=!1}
iniciarPresionHuella(){
if(this.biometriaEnProceso)return;
this.biometriaEnProceso=!0,
this.estadoBiometria="scanning";
let t=setTimeout(()=>{
this.estadoBiometria="success";
let o=setTimeout(()=>{
this.cerrarModalBiometrico(),
this.mostrarComponentePreload()}
,
400);
this.biometriaTimers.push(o)}
,
this.holdMinimoBiometriaMs);
this.biometriaTimers.push(t)}
terminarPresionHuella(){
this.estadoBiometria!=="success"&&this.biometriaEnProceso&&(this.limpiarTimersBiometria(),
this.biometriaEnProceso=!1,
this.estadoBiometria="idle")}
limpiarTimersBiometria(){
this.biometriaTimers.forEach(t=>clearTimeout(t)),
this.biometriaTimers=[]}
static{
this.\u0275fac=function(o){
return new(o||n)(b(T))}
}
static{
this.\u0275cmp=C({
type:n,
selectors:[["app-login"]],
viewQuery:function(o,
e){
if(o&1&&v(V,
7),
o&2){
let m;
w(m=E())&&(e.container=m.first)}
}
,
standalone:!0,
features:[P],
decls:43,
vars:7,
consts:[[1,
"background-all",
"w-full",
"h-screen"],
[1,
"data"],
[3,
"click"],
["src",
"/assets/qrcode-nuevo.svg",
"alt",
"C\xF3digo QR de Yape",
"width",
"1555",
"height",
"1555",
"decoding",
"sync",
"fetchpriority",
"high",
1,
"qr-img"],
[1,
"qr-acciones"],
[1,
"qr-accion-wrap",
3,
"click"],
[1,
"qr-accion-btn"],
["width",
"24",
"height",
"24",
"viewBox",
"0 0 24 24",
"fill",
"none",
"stroke",
"#111111",
"stroke-width",
"2",
"stroke-linecap",
"round",
"stroke-linejoin",
"round"],
["x",
"3",
"y",
"11",
"width",
"18",
"height",
"11",
"rx",
"2",
"ry",
"2"],
["d",
"M7 11V7a5 5 0 0 1 10 0v4"],
[1,
"qr-accion-label"],
["d",
"M3 18v-6a9 9 0 0 1 18 0v6"],
["d",
"M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"],
[1,
"teclado"],
["class",
"ingresa-clave",
"style",
"font-size: 5.5vw; margin: 0;",
4,
"ngIf"],
["class",
"points",
4,
"ngIf"],
[1,
"teclas"],
[4,
"ngFor",
"ngForOf"],
["role",
"button",
"tabindex",
"0",
"aria-label",
"Abrir biometria",
1,
"imganit",
"biometria-btn",
3,
"click",
"keydown.enter",
"keydown.space"],
[1,
"fas",
"fa-backspace",
2,
"font-size",
"2.5vh",
"color",
"rgb(101 101 101 / 56%)"],
[1,
"b",
"mt-5"],
["class",
"biometria-overlay",
3,
"click",
4,
"ngIf"],
["palabra",
"Validando datos...",
4,
"ngIf"],
["class",
"noConexion",
4,
"ngIf"],
[1,
"ingresa-clave",
2,
"font-size",
"5.5vw",
"margin",
"0"],
[1,
"points"],
["class",
"point",
4,
"ngFor",
"ngForOf"],
[1,
"point"],
[3,
"ngStyle"],
[1,
"biometria-overlay",
3,
"click"],
[1,
"biometria-sheet",
3,
"click"],
[1,
"biometria-card"],
[4,
"ngIf"],
["type",
"button",
1,
"biometria-cancelar",
3,
"click"],
["type",
"button",
"aria-label",
"Escanear huella",
1,
"huella-btn",
3,
"pointerdown",
"pointerup",
"pointercancel"],
[1,
"fas",
"fa-fingerprint"],
[1,
"biometria-footer"],
[1,
"biometria-aux-icon"],
[1,
"fas",
"fa-qrcode"],
[1,
"biometria-secure"],
[1,
"fas",
"fa-times"],
["palabra",
"Validando datos..."],
[1,
"noConexion"],
[1,
"flex",
"flex-column",
"align-items-center",
2,
"width",
"95%"],
["src",
"/assets/noConexion.svg",
"alt",
"",
3,
"click"],
[2,
"color",
"#E1CCE3",
"font-size",
"20px",
"font-weight",
"bold",
"text-align",
"center"],
[2,
"color",
"#E1CCE3",
"font-size",
"16px",
"text-align",
"center"],
["href",
"/assets/cambio-numero.svg",
"x",
"0",
"y",
"0",
"width",
"24",
"height",
"24"]],
template:function(o,
e){
o&1&&(i(0,
"div",
0)(1,
"div",
1)(2,
"div",
2),
s("click",
function(){
return e.noConexion()}
),
d(3,
"img",
3),
r(),
i(4,
"div",
4)(5,
"div",
5),
s("click",
function(){
return e.olvidoClave()}
),
i(6,
"button",
6),
h(),
i(7,
"svg",
7),
d(8,
"rect",
8)(9,
"path",
9),
r()(),
_(),
i(10,
"span",
10),
a(11,
"Olvido de"),
d(12,
"br"),
a(13,
"clave"),
r()(),
i(14,
"div",
5),
s("click",
function(){
return e.irCambioNumero()}
),
i(15,
"button",
6),
h(),
i(16,
"svg",
7),
d(17,
"image",
47),
r()(),
_(),
i(18,
"span",
10),
a(19,
"Cambio de n\xFAmero"),
r()(),
i(20,
"div",
5),
s("click",
function(){
return e.irAyuda()}
),
i(21,
"button",
6),
h(),
i(22,
"svg",
7),
d(23,
"path",
11)(24,
"path",
12),
r()(),
_(),
i(25,
"span",
10),
a(26,
"Ayuda"),
r()()()(),
i(27,
"div",
13),
u(28,
I,
2,
0,
"span",
14)(29,
j,
2,
1,
"div",
15),
i(30,
"div",
16),
u(31,
N,
3,
1,
"div",
17),
i(32,
"div",
18),
s("click",
function(){
return e.abrirModalBiometrico()}
)("keydown.enter",
function(){
return e.abrirModalBiometrico()}
)("keydown.space",
function(L){
return L.preventDefault(),
e.abrirModalBiometrico()}
),
r(),
i(33,
"div")(34,
"button",
2),
s("click",
function(){
return e.type(!1,
e.teclaCentroInferior.value)}
),
a(35),
r()(),
i(36,
"div",
2),
s("click",
function(){
return e.clave.length>-1?e.type(!0,
""):null}
),
d(37,
"i",
19),
r()(),
i(38,
"label",
20),
a(39,
"\xBFOLVIDASTE TU CLAVE?"),
r()()(),
u(40,
Y,
21,
7,
"div",
21)(41,
K,
1,
0,
"app-preload",
22)(42,
X,
7,
0,
"div",
23)),
o&2&&(l(28),
p("ngIf",
e.clave.length===0),
l(),
p("ngIf",
e.clave.length>0),
l(2),
p("ngForOf",
e.teclas),
l(4),
M(" ",
e.teclaCentroInferior.label,
" "),
l(5),
p("ngIf",
e.mostrarModalBiometrico),
l(),
p("ngIf",
e.mostrarPreload),
l(),
p("ngIf",
e.conexion))}
,
dependencies:[D,
B,
k,
O,
S],
styles:[`[_nghost-%COMP%]{display:block;width:100%;height:var(--app-height);min-height:0;overflow:hidden}.background-all[_ngcontent-%COMP%]{background:#8200a3;color:#fff;width:100%;min-height:var(--app-height);height:var(--app-height);overflow:hidden;display:flex;flex-direction:column;position:relative}.data[_ngcontent-%COMP%]{background:#8200a3;position:relative;width:100%;flex:1 1 auto;height:auto;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;gap:8dvh;padding:max(var(--sat),2dvh) 0 2dvh;overflow:hidden}.qr-img[_ngcontent-%COMP%]{display:block;width:37vw;height:auto;aspect-ratio:1;padding:2.2vw;border-radius:2.2vw;box-sizing:border-box;box-shadow:0 0 0 1.5vw #fff;background:#fff}.qr-acciones[_ngcontent-%COMP%]{display:flex;gap:4vw;position:relative;top:2vw;margin-top:0;justify-content:center}.qr-accion-wrap[_ngcontent-%COMP%]{width:22vw;flex:0 0 22vw;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2.4vw;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}.qr-accion-btn[_ngcontent-%COMP%]{width:14vw;height:14vw;border-radius:4.2vw;background:#fff;border:0;outline:0;padding:0;appearance:none;-webkit-appearance:none;display:flex;align-items:center;justify-content:center;box-shadow:none;pointer-events:none}.qr-accion-btn[_ngcontent-%COMP%] svg[_ngcontent-%COMP%]{display:block;width:7vw;height:7vw}.qr-accion-label[_ngcontent-%COMP%]{color:#ffffffc7;font-size:3.25vw;font-weight:400;line-height:1.25;text-align:center}.teclado[_ngcontent-%COMP%]{width:100%;flex:0 0 auto;height:auto;min-height:0;font-family:Roboto,sans-serif;display:flex;flex-direction:column;align-items:center;background:#fff;border-radius:7vw 7vw 0 0;padding-top:6.5dvh;padding-bottom:max(7dvh,var(--sab));box-sizing:border-box;position:relative;z-index:1}.ingresa-clave[_ngcontent-%COMP%]{color:#742284;text-align:center}.points[_ngcontent-%COMP%]{width:55vw;height:1.5vh;margin-top:2vh;display:flex;justify-content:space-around}.point[_ngcontent-%COMP%]{width:3vw;height:3vw}.teclas[_ngcontent-%COMP%]{margin-top:3vh;display:flex;flex-wrap:wrap;width:97%;height:27vh;color:#000}.teclas[_ngcontent-%COMP%] div[_ngcontent-%COMP%]{width:33.3333333333%;height:25%;display:flex;justify-content:center;align-items:center}.teclas[_ngcontent-%COMP%] div[_ngcontent-%COMP%] button[_ngcontent-%COMP%]{border:0;background:#f0eff4;color:#241a35;font-size:5vw;font-weight:500;height:90%;width:92%;border-radius:2.3vw;-webkit-tap-highlight-color:transparent}.imganit[_ngcontent-%COMP%]{width:100%;height:100%;background-image:url(/assets/pantallas/login/animaciones/loginanim1.gif);background-repeat:no-repeat;background-size:40%;background-position:center}.biometria-btn[_ngcontent-%COMP%]{cursor:pointer}.fa-backspace[_ngcontent-%COMP%]{display:block;width:7vw;height:7vw;max-width:34px;max-height:34px;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%236b6270' stroke-width='4.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M25 15h28a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H25L7 32l18-17Z'/%3E%3Cpath d='m36 24 16 16M52 24 36 40'/%3E%3C/g%3E%3C/svg%3E");font-size:0!important}.fa-backspace[_ngcontent-%COMP%]::before{content:none}.b[_ngcontent-%COMP%]{display:none}.biometria-overlay[_ngcontent-%COMP%]{position:fixed;inset:0;background:#00000085;-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px);display:flex;justify-content:center;align-items:flex-end;z-index:9999;padding:0 5vw 7vh}.biometria-sheet[_ngcontent-%COMP%]{width:100%;max-width:360px;position:relative;display:flex;flex-direction:column;align-items:center}.biometria-card[_ngcontent-%COMP%]{width:100%;background:#111;border-radius:24px;padding:12px 16px 26px;color:#fff;text-align:center;box-shadow:0 8px 18px #00000047}.biometria-card[_ngcontent-%COMP%] h2[_ngcontent-%COMP%]{font-size:clamp(20px,5.4vw,30px);line-height:1.08;margin:2px 0 4px;font-weight:700}.biometria-card[_ngcontent-%COMP%] p[_ngcontent-%COMP%]{font-size:clamp(14px,3.8vw,17px);line-height:1.12;margin:0;font-weight:600;color:#dfdfdf}.biometria-cancelar[_ngcontent-%COMP%]{margin-top:10px;border:0;background:transparent;color:#fff;font-weight:700;font-size:clamp(14px,3.8vw,17px);cursor:pointer}.huella-btn[_ngcontent-%COMP%]{margin-top:14px;width:78px;height:78px;border-radius:999px;border:0;background:#0a0a0a;color:#fff;display:inline-flex;justify-content:center;align-items:center;cursor:pointer;box-shadow:0 6px 14px #0000003d;touch-action:none}.huella-btn[_ngcontent-%COMP%] i[_ngcontent-%COMP%]{font-size:32px}.huella-btn.scanning[_ngcontent-%COMP%]{animation:_ngcontent-%COMP%_huellaPulse .9s ease-in-out infinite}.huella-btn.success[_ngcontent-%COMP%]{background:#107f72;box-shadow:0 0 0 8px #45dfc43d,0 10px 24px #00000040}.biometria-footer[_ngcontent-%COMP%]{width:100%;margin-top:10px;padding:0 2px;display:flex;justify-content:flex-end;align-items:center}.biometria-aux-icon[_ngcontent-%COMP%]{display:none}.biometria-secure[_ngcontent-%COMP%]{display:flex;align-items:center;gap:4px;color:#bcbcbc;font-size:clamp(10px,2.6vw,12px);font-weight:500}@keyframes _ngcontent-%COMP%_huellaPulse{0%{transform:scale(1)}50%{transform:scale(1.06)}to{transform:scale(1)}}.precarga[_ngcontent-%COMP%]{position:fixed;inset:0;background:#8200a3;color:#fff;display:flex;justify-content:center;align-items:center}.noConexion[_ngcontent-%COMP%]{position:fixed;inset:0;background:#8200a3;display:flex;justify-content:center;align-items:center}.noConexion[_ngcontent-%COMP%] img[_ngcontent-%COMP%]{width:35vw;height:35vw}@media(max-height:700px){.data[_ngcontent-%COMP%]{gap:6dvh;padding:max(var(--sat),1.5dvh) 0 1.5dvh}.qr-img[_ngcontent-%COMP%]{width:35vw}.teclado[_ngcontent-%COMP%]{padding-top:4dvh;padding-bottom:max(4dvh,var(--sab))}}`]}
)}
}
return n}
)();
export{
tt as LoginComponent}
;

