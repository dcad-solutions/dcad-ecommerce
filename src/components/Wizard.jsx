import React, { useState, useMemo, useEffect, useRef } from "react";
import { AlertCircle, Search, Eye, EyeOff, Check, User, Users, Archive, FolderOpen, MessageCircle, ShoppingCart, ClipboardList, CheckCircle, Clock, CreditCard, Zap, Calendar, Building2, GraduationCap, Stethoscope, Sparkles, Activity, Bone, Leaf, Microscope, Printer, Lightbulb, Package, Tag, Wrench, Ruler, FileText, AlertTriangle, Plus, Trash2, ChevronLeft, X as XIcon, Undo2, MapPin, Hash, BadgePercent, Image, Pencil, Maximize2 } from "lucide-react";
import { fetchCatalog } from "@/lib/catalog";
import { CATALOG, P, URGENCY_TIERS, SUP, SUP_ALL, mesclarCatalogo, calcularPrecoItem, descontoDaConta } from "@/lib/preco";
import { supabaseBrowser } from "@/lib/supabase-browser";
import ConsentimentoWhatsapp from "@/components/ConsentimentoWhatsapp";
import PagamentoBox from "@/components/PagamentoBox";
import { TERMO_WHATSAPP_VERSAO } from "@/lib/termo-whatsapp";

// ── Catálogo local (fallback) ─────────────────────────────────────────────────
// Usado quando o Supabase não está disponível ou o usuário não está autenticado.
// Em produção, os dados vêm do Supabase via useCatalog hook.

const DCAD_LOGO="data:image/png;base64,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";

// Tutorial do sistema: desligado até o fluxo de compra estar completo (o código continua aqui)
const TUTORIAL_ATIVO=false;

// ── Banners do dashboard (cadastrados no Portal Admin → Comunicação) ─────────
// Tamanho fixo: computador 3:1 (1200×400) e celular 2:1 (800×400). Mesmo CSS de lib/banners.ts no Admin.
const BANNER_TEMAS={
  vermelho:{cor:"#E52229",fundo:"linear-gradient(135deg, rgba(229,34,41,0.22) 0%, rgba(229,34,41,0.06) 100%)",borda:"rgba(229,34,41,0.35)",botaoTxt:"#FFFFFF"},
  verde:{cor:"#22C55E",fundo:"linear-gradient(135deg, rgba(34,197,94,0.20) 0%, rgba(34,197,94,0.05) 100%)",borda:"rgba(34,197,94,0.35)",botaoTxt:"#FFFFFF"},
  amarelo:{cor:"#EAB308",fundo:"linear-gradient(135deg, rgba(234,179,8,0.20) 0%, rgba(234,179,8,0.05) 100%)",borda:"rgba(234,179,8,0.35)",botaoTxt:"#111111"},
  neutro:{cor:"#B8B8B8",fundo:"linear-gradient(135deg, #242424 0%, #161616 100%)",borda:"rgba(255,255,255,0.14)",botaoTxt:"#111111"},
};
const BANNER_CSS=`
.dcb{container-type:inline-size;width:100%;min-width:0}
.dcb-box{position:relative;display:block;width:100%;aspect-ratio:3/1;border-radius:12px;overflow:hidden;border:1px solid var(--dcb-borda);background:var(--dcb-fundo);color:#fff;text-decoration:none;text-align:left;padding:0;font:inherit;box-sizing:border-box}
.dcb--m .dcb-box{aspect-ratio:2/1}
button.dcb-box,a.dcb-box{cursor:pointer}
.dcb-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.dcb-txt{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:1.1cqw;padding:3cqw 4.5cqw;max-width:74%;box-sizing:border-box;min-width:0}
.dcb--m .dcb-txt{max-width:100%;gap:2.2cqw;padding:4.5cqw 5.5cqw}
.dcb-selo{flex:none;font-size:clamp(10px,1.05cqw,13px);font-weight:700;line-height:1.4;padding:.15em .85em;border-radius:999px;color:var(--dcb-cor);background:var(--dcb-cor-bg);border:1px solid var(--dcb-cor-bd);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.dcb--m .dcb-selo{font-size:clamp(10px,3cqw,12px)}
.dcb-titulo{flex:none;font-size:clamp(16px,2.6cqw,30px);font-weight:800;line-height:1.2;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;max-width:100%}
.dcb--m .dcb-titulo{font-size:clamp(15px,4.6cqw,22px)}
.dcb-texto{flex:0 1 auto;min-height:0;font-size:clamp(12px,1.45cqw,17px);line-height:1.45;color:#C8C8C8;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;max-width:100%}
.dcb--m .dcb-texto{font-size:clamp(12px,3.6cqw,15px)}
.dcb-botao{flex:none;font-size:clamp(12px,1.2cqw,15px);font-weight:700;line-height:1.2;padding:.55em 1.1em;border-radius:8px;color:var(--dcb-botao-txt);background:var(--dcb-cor);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.dcb--m .dcb-botao{font-size:clamp(12px,3.4cqw,14px)}
`;

const C={
  red:"#E52229",dark:"#0F0F0F",dark2:"#1A1A1A",dark3:"#242424",dark4:"#333",
  border:"rgba(255,255,255,0.08)",border2:"rgba(255,255,255,0.14)",
  text:"#FFF",textSec:"#B8B8B8",textMut:"#767676",textFaint:"#888",
  green:"#22C55E",greenBg:"rgba(34,197,94,0.08)",
  yellow:"#EAB308",neutral:"#767676",teal:"#0D9488",
  // Radius tokens
  r:{sm:8,md:12,lg:16},
  // Spacing tokens (4dp rhythm)
  sp:{xs:4,sm:8,md:16,lg:24,xl:32},
};
const fmt=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

/* ── Date of birth helpers ───────────────────────────────────────────── */
function maskDob(raw){
  const d=raw.replace(/\D/g,"").slice(0,8);
  if(d.length<=2)return d;
  if(d.length<=4)return `${d.slice(0,2)}/${d.slice(2)}`;
  return `${d.slice(0,2)}/${d.slice(2,4)}/${d.slice(4)}`;
}
function parseDob(masked){
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(masked||"");
  if(!m)return null;
  const [_,dd,mm,yyyy]=m;
  const day=parseInt(dd,10),month=parseInt(mm,10),year=parseInt(yyyy,10);
  if(month<1||month>12||day<1||day>31)return null;
  const date=new Date(year,month-1,day);
  if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)return null;
  if(date>new Date())return null;
  return date;
}
function calcAge(masked){
  const dob=parseDob(masked);
  if(!dob)return null;
  const today=new Date();
  let years=today.getFullYear()-dob.getFullYear();
  let months=today.getMonth()-dob.getMonth();
  if(today.getDate()<dob.getDate())months--;
  if(months<0){years--;months+=12;}
  if(years<0)return null;
  if(years===0)return `${months} ${months===1?"mês":"meses"}`;
  return `${years} ano${years===1?"":"s"}`;
}

// Catálogo base: src/lib/preco.js (compartilhado com o servidor)

// ── Hook: carrega catálogo do Supabase com fallback para CATALOG estático ─────
function useCatalog(previa=null) {
  const [catalog, setCatalog] = useState(CATALOG);
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetchCatalog(undefined, previa)
      .then((data) => {
        if (data && data.length > 0) {
          // Mescla dados dinâmicos com campos do CATALOG estático que não vêm do Supabase
          // (priceByQty, IMPLANT_TABLE, etc. permanecem no Wizard)
          const merged = mesclarCatalogo(data);
          setCatalog(merged);
        }
      })
      .catch(() => { /* fallback silencioso para CATALOG estático */ })
      .finally(() => setLoading(false));
  }, []);

  return { catalog, loading };
}

// ── Specialty image map (Next.js public folder) ──
const SPEC_IMGS={
  implanto:"/especialidades/implantodontia.jpg",
  estetica:"/especialidades/estetica.jpg",
  reab:"/especialidades/reabilitacao.jpg",
  dtm:"/especialidades/dtm.jpg",
  perio:"/especialidades/periodontia.jpg",
  endo:"/especialidades/endodontia.jpg",
  imp3d:"/especialidades/impressao3d.jpg",
  consult:"/especialidades/consultoria.jpg",
};


const SPEC_FILES={
  implanto:["Modelo digital da arcada (arquivo STL) (escaneamento intraoral)","DICOM da arcada (tomografia)","Dados do kit cirúrgico"],
  estetica:["Protocolo fotográfico (JPEG)","STL dos modelos (escaneamento)"],
  reab:["Protocolo fotográfico (JPEG)","Modelos digitais (STL) com registro em MIH/RC"],
  dtm:["Modelos digitais (STL) com registro em RC (JIG)"],
  perio:["Protocolo fotográfico (JPEG)","STL ou PLY dos modelos","DICOM com afastador labial"],
  endo:["STL do modelo digital","DICOM da arcada","Dados do kit a utilizar"],
  imp3d:["STL dos modelos ou arquivo 3D para impressão"],
  consult:["Protocolo fotográfico (JPEG)","STL dos modelos (opcional)"],
  ortho:["STL dos modelos (escaneamento)"],
};
// ── Specialty icon map (Lucide) ──
function SpecIcon({id,size=16,color="currentColor"}){
  const icons={
    implanto:<Stethoscope size={size} color={color}/>,
    estetica:<Sparkles size={size} color={color}/>,
    reab:<Activity size={size} color={color}/>,
    dtm:<Bone size={size} color={color}/>,
    perio:<Leaf size={size} color={color}/>,
    endo:<Microscope size={size} color={color}/>,
    imp3d:<Printer size={size} color={color}/>,
    consult:<Lightbulb size={size} color={color}/>,
    ortho:<Ruler size={size} color={color}/>,
  };
  return icons[id]||<Stethoscope size={size} color={color}/>;
}

const IMPLANT_TABLE={
  NEODENT:[
    {model:"HELIX GM Ø 3.5 / Ø 3.75",kit:"EASYGUIDE ESTREITO"},
    {model:"HELIX GM Ø 4.0 / Ø 4.3 / Ø 5.0",kit:"EASYGUIDE REGULAR"},
    {model:"HELIX GM NARROW Ø 2.9",kit:"EASYGUIDE NARROW"},
    {model:"HELIX GM Ø 3.5 – Ø 6.0 (séries GM)",kit:"GRAND MORSE NGS"},
    {model:"DRIVE GM Ø 3.5 / Ø 4.3 / Ø 5.0",kit:"GRAND MORSE NGS"},
    {model:"TITAMAX CM Ø 3.5 – Ø 4.3",kit:"CONE MORSE NGS"},
    {model:"TITAMAX CM EX Ø 3.5 – Ø 4.3",kit:"CONE MORSE NGS"},
    {model:"ALVIM CM Ø 3.5 – Ø 4.3",kit:"CONE MORSE NGS"},
    {model:"DRIVE CM Ø 3.5 – Ø 4.3",kit:"CONE MORSE NGS"},
    {model:"FACILITY Ø 2.9",kit:"CONE MORSE NGS"},
  ],
  SIN:[
    {model:"STRONG SW CM Ø 3.5 / Ø 3.8 / Ø 4.5 / Ø 5.0",kit:"STRONG SW"},
    {model:"STRONG SW HE Ø 4.1 / Ø 4.5 / Ø 5.0",kit:"STRONG SW"},
    {model:"EPIKUT CM Ø 3.5 / Ø 3.8 / Ø 4.5",kit:"EPIKUT"},
    {model:"UNITITE PRIME CM Ø 3.5 / Ø 4.3 / Ø 5.0",kit:"UNITITE"},
    {model:"UNITITE COMPACT CM Ø 4.0 / Ø 5.0 / Ø 6.0",kit:"UNITITE"},
  ],
  PLENUM:[
    {model:"SLIM (SL) Ø 3.0",kit:"PLENUM GUIDE"},
    {model:"REGULAR (RE) Ø 3.5 – Ø 6.0",kit:"PLENUM GUIDE"},
  ],
  STRAUMANN:[
    {model:"BLC / BLX",kit:"STRAUMANN GUIDED SURGERY"},
    {model:"TLC / TLX",kit:"STRAUMANN GUIDED SURGERY"},
    {model:"BLC / BLX",kit:"STRAUMANN iExcel"},
    {model:"TLC / TLX",kit:"STRAUMANN iExcel"},
  ],
  "TITANIUM FIX":[{model:"B-fix Profile Ø 3.0 / Ø 3.5 / Ø 4.0",kit:"GUIDE FIX"}],
  INTRAOSS:[
    {model:"MAX CM ADVANCED Ø 3.5 / Ø 4.3",kit:"INTRAGUIDE"},
    {model:"GRAND OSS ADVANCED Ø 3.5 / Ø 4.3",kit:"INTRAGUIDE"},
  ],
  KOPP:[
    {model:"Cone Morse Screw Platinum Ø 3.5",kit:"SMART GUIDE"},
    {model:"Cone Morse Screw Slim Ø 3.0",kit:"SMART GUIDE"},
  ],
  IMPLACIL:[
    {model:"MAESTRO CM AR Ø 3.5 / Ø 4.0",kit:"IMPLAGUIDE"},
    {model:"DUE CONE CM AR Ø 3.5 / Ø 4.0",kit:"IMPLAGUIDE"},
  ],
  "CONEXÃO":[
    {model:"SLIM Ø 2.9 (Narrow)",kit:"EXPERTGUIDE"},
    {model:"FLASH Ø 3.3 / Ø 3.5 (Narrow)",kit:"EXPERTGUIDE"},
    {model:"TORQ Ø 3.75 / Ø 4.0 (Regular)",kit:"EXPERTGUIDE"},
    {model:"EASY GRIP Ø 3.75 / Ø 4.0 / Ø 4.3 (Regular)",kit:"EXPERTGUIDE"},
    {model:"SHORT NP BL/TL Ø 3.75 / Ø 4.0 (Regular)",kit:"EXPERTGUIDE"},
  ],
};
const BRANDS=Object.keys(IMPLANT_TABLE);
// ── URL do manual de orientações sobre exames (substituir pelo link real) ──
const EXAMS_MANUAL_URL="https://drive.google.com/placeholder-manual-exames";
// ── Urgency tiers — percentage fee over service value + delivery time factor ──
// Valores de referência (ajustar conforme necessidade): Expresso +20% / Urgente +40%
// Prazo de impressão+entrega: fixo, NÃO afetado pela urgência
const PRINT_DAYS=2; // dias úteis após aprovação do cliente
const urgencyPlanDays=(baseDays,tier)=>Math.max(1,Math.round(baseDays*tier.planFactor));
const arcade=n=>SUP_ALL.includes(n)?"sup":"inf";
const WIZARD_STEPS_BASE=    ["Pré-planejamento","Dentes",     "Marca do Implante","Kit Cirúrgico","Modelo do Implante","Serviços Adicionais","Prazo","Informações do Caso"];
const WIZARD_STEPS_PLAN=    ["Pré-planejamento","Dentes",     "Marca do Implante","Kit Cirúrgico","Modelo do Implante","Serviços Adicionais","Arquivo p/ Impressão","Prazo","Informações do Caso"];
const WIZARD_STEPS_PARC=    ["Pré-planejamento","Dentes","Serviço Complementar","Marca do Implante","Kit Cirúrgico","Modelo do Implante","Serviços Adicionais","Prazo","Informações do Caso"];
const WIZARD_STEPS_PARC_PL= ["Pré-planejamento","Dentes","Serviço Complementar","Marca do Implante","Kit Cirúrgico","Modelo do Implante","Serviços Adicionais","Arquivo p/ Impressão","Prazo","Informações do Caso"];
const WIZARD_STEPS_PROTO=       ["Pré-planejamento","Arcada","Tipo de Caso","Serviço Complementar","Marca do Implante","Kit Cirúrgico","Modelo do Implante","Serviços Adicionais","Prazo","Informações do Caso"];
const WIZARD_STEPS_PROTO_PL=    ["Pré-planejamento","Arcada","Tipo de Caso","Serviço Complementar","Marca do Implante","Kit Cirúrgico","Modelo do Implante","Serviços Adicionais","Arquivo p/ Impressão","Prazo","Informações do Caso"];
const WIZARD_STEPS_STACKABLE=   ["Pré-planejamento","Arcada","Tipo de Caso","Marca do Implante","Kit Cirúrgico","Modelo do Implante","Prazo","Informações do Caso"];
const WIZARD_STEPS_STACKABLE_PL=["Pré-planejamento","Arcada","Tipo de Caso","Marca do Implante","Kit Cirúrgico","Modelo do Implante","Arquivo p/ Impressão","Prazo","Informações do Caso"];

const PREPLAN_RULES=`Consiste em realizar uma análise prévia dos exames para identificar a viabilidade de execução do serviço. Prazo: 7 dias corridos a contar do envio do Pré-planejamento pela D-CAD.

• Positiva: o serviço segue para planejamento e o valor do pré-planejamento será abatido do(s) serviço(s) principal(is).

• Negativa: será cobrado somente o pré-planejamento e o caso será arquivado.

• Sem retorno: será cobrado somente o pré-planejamento. Em caso de resposta positiva após 7 dias, o serviço será cobrado em valor total sem abatimento.

Serviço opcional.`;

const SPECIALTIES_LIST=["Clínico Geral","Implantodontia","Dentística Restauradora","Endodontia","Periodontia","Ortodontia","Prótese Dentária","Cirurgia e Traumatologia","Odontopediatria","Radiologia","Outro"];

// Componente que redireciona screen="tutorial" de volta ao dashboard
function TutorialRedirect({setScreen}){
  React.useEffect(()=>{setScreen("dashboard");},[setScreen]);
  return null;
}

// Imagens do serviço no cartão: a primeira fica ao lado do texto; as outras, miniaturas. Tocar numa imagem abre ela grande.
function abrirImagem(e,url){e.stopPropagation();e.preventDefault();window.open(url,"_blank","noopener");}
// Imagem principal ao lado (à esquerda) do texto, acompanhando a altura do cartão
function ImagemLateral({url,nome}){
  if(!url)return null;
  return(
    <div style={{position:"relative",width:"35%",maxWidth:280,minHeight:120,flexShrink:0,alignSelf:"stretch",overflow:"hidden",background:"#111"}}>
      <img src={url} alt={nome} loading="lazy" onError={e=>{e.target.parentElement.style.display="none";}}
        style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
      <span role="button" tabIndex={0} aria-label="Ver imagem ampliada" title="Ver imagem ampliada"
        onClick={e=>abrirImagem(e,url)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" ")abrirImagem(e,url);}}
        style={{position:"absolute",top:6,left:6,width:32,height:32,borderRadius:8,background:"rgba(0,0,0,0.55)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"zoom-in"}}>
        <Maximize2 size={14} color="#fff"/>
      </span>
    </div>
  );
}
function MiniaturasServico({urls,nome,cor}){
  if(!urls?.length)return null;
  return(
    <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
      {urls.map((url,i)=>(
        <img key={i} src={url} alt={`${nome} ${i+2}`} loading="lazy" role="button" tabIndex={0}
          style={{width:56,height:56,objectFit:"cover",borderRadius:6,border:`1px solid ${cor}30`,cursor:"zoom-in"}}
          onClick={e=>abrirImagem(e,url)} onKeyDown={e=>{if(e.key==="Enter")abrirImagem(e,url);}}/>
      ))}
    </div>
  );
}

/**
 * Modo prévia (Admin → Serviços → Prévia no portal): telas reais, sem login e sem criar pedido.
 * @param {{ previa?: Record<string, any> | null }} [props]
 */
export default function App({previa=null}={}) {
  const [screen,setScreen]=useState(function(){if(previa)return "previaCarregando";try{var s=localStorage.getItem("dcad_session");return s?"dashboard":"auth";}catch{return "auth";}});
  const [screenVisible,setScreenVisible]=useState(true);
  const [pendingScreen,setPendingScreen]=useState(null);
  const [authTab,setAuthTab]=useState("login");
  const [forgotPw,setForgotPw]=useState(false);
  const [forgotEmail,setForgotEmail]=useState("");
  const [forgotSent,setForgotSent]=useState(false);
  const [dentist,setDentist]=useState(function(){if(previa)return {nome:"Prévia",email:"",cadastro_completo:true,previa:true};try{var s=localStorage.getItem("dcad_session");return s?JSON.parse(s):null;}catch{return null;}});
  const inactivityTimerRef=React.useRef(null);
  const [inactivityWarning,setInactivityWarning]=useState(false);
  const [profileComplete,setProfileComplete]=useState(function(){if(previa)return true;try{var s=localStorage.getItem("dcad_session");if(s){var d=JSON.parse(s);return!!d.cadastro_completo;}return false;}catch{return false;}});
  const [profile,setProfile]=useState(function(){try{var s=localStorage.getItem("dcad_profile");if(s)return JSON.parse(s);}catch{}return{docType:"cpf",cpf:"",cnpj:"",razaoSocial:"",rua:"",numero:"",bairro:"",complemento:"",cidade:"",estado:"",cep:"",entregaIgual:true,entRua:"",entNumero:"",entBairro:"",entComplemento:"",entCidade:"",entEstado:"",entCep:""};});
  // Impressoras 3D cadastradas pelo cliente — múltiplas, relacionadas por tipo de serviço
  const [printers,setPrinters]=useState([]); // [{id,apelido,marca,modelo,resina_marca,resina_modelo,camada,exposicao,serviceTypes[]}]
  const [printerModal,setPrinterModal]=useState(null); // null | 'new' | {printer object being edited}
  const [printerForm,setPrinterForm]=useState({apelido:"",marca:"",modelo:"",resina_marca:"",resina_modelo:"",camada:"",exposicao:"",serviceTypes:[]});
  const [authBusy,setAuthBusy]=useState(false);
  const [authError,setAuthError]=useState("");
  const [loginForm,setLoginForm]=useState({email:"",senha:""});
  const [regForm,setRegForm]=useState({tipo:"dentista",nome:"",cro:"",especialidade:"",clinica:"",celular:"",temWhatsapp:false,aceitaWhatsapp:false,email:"",senha:"",confirmaSenha:"",docType:"cnpj",cpf:"",cnpj:"",razaoSocial:"",rua:"",numero:"",bairro:"",complemento:"",cidade:"",estado:"",cep:"",entregaIgual:true,entRua:"",entNumero:"",entBairro:"",entComplemento:"",entCidade:"",entEstado:"",entCep:""});
  const [patient,setPatient]=useState(previa?{id:null,nome:"Paciente (prévia)"}:null);
  const [patForm,setPatForm]=useState({nome:"",nasc:""});
  const [patSearch,setPatSearch]=useState("");
  const [cepLoading,setCepLoading]=useState(null);
  const [cepTouched,setCepTouched]=useState({});
  const [isDesktop,setIsDesktop]=useState(false);
  const [isTablet,setIsTablet]=useState(false); // 640-1023px
  const [patSaving,setPatSaving]=useState(false);
  const [savedPatients,setSavedPatients]=useState([]); // pacientes do cliente (dcad_pacientes)
  useEffect(()=>{
    if(!dentist)return;
    let cancelled=false;
    (async()=>{
      try{
        const sb=supabaseBrowser();
        const{data,error}=await sb.from("dcad_pacientes").select("id,nome,nascimento").order("criado_em",{ascending:false}).limit(200);
        if(cancelled||error||!data)return;
        const fmtNasc=d=>d?d.split("-").reverse().join("/"):"";
        setSavedPatients(data.map(p=>({id:p.id,nome:p.nome,nasc:fmtNasc(p.nascimento)})));
      }catch{}
    })();
    return()=>{cancelled=true;};
  },[dentist?.email]);
  const [specialty,setSpecialty]=useState(null);
  const [serviceType,setServiceType]=useState(null);  // 'print' | 'planOnly'
  const [selectedGroup,setSelectedGroup]=useState(null); // grupo selecionado no protocolo
  const [showDisclaimer,setShowDisclaimer]=useState(false);
  const [service,setService]=useState(null);
  const [showRules,setShowRules]=useState(false);
  const [showWhatsappPopup,setShowWhatsappPopup]=useState(false);
  const [whatsappPopupStep,setWhatsappPopupStep]=useState("main"); // "main" | "recusa"
  const [showPreplanConfirm,setShowPreplanConfirm]=useState(false);
  const [showProtoWarning,setShowProtoWarning]=useState(false);
  const [videoModal,setVideoModal]=useState(null);
  const [toast,setToast]=useState("");
  const [A,setA]=useState({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});
  const [freight,setFreight]=useState({method:null,value:0,prazo:"",loading:false,simulated:false});
  const [freightOptions,setFreightOptions]=useState(null);
  const [cepDestino,setCepDestino]=useState("");
  const [services,setServices]=useState([]);
  const [couponDiscount,setCouponDiscount]=useState(0); // absolute value off
  const [couponCode,setCouponCode]=useState(null); // código do cupom aplicado (o servidor confere de novo)
  useEffect(()=>{
    if(!dentist||!patient?.id)return;
    const itens=services;
    const total=Math.max(0,itens.reduce((t,sv)=>t+(Number(sv.total)||0),0)-(couponDiscount||0));
    const t=setTimeout(()=>{
      fetch("/api/carrinho",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({chave:String(patient.id),paciente:{id:patient.id,nome:patient.nome},itens,total})}).catch(()=>{});
    },1500);
    return()=>clearTimeout(t);
  },[services,patient?.id,couponDiscount,dentist?.email]);
  const [pendingCarts,setPendingCarts]=useState([]);
  // Carrinho salvo no servidor: retoma em qualquer aparelho e alimenta o "Carrinho perdido" do Admin
  const carrinhoLinkRef=useRef((()=>{try{return new URLSearchParams(window.location.search).get("carrinho");}catch{return null;}})());
  useEffect(()=>{
    if(!dentist)return;
    let cancelled=false;
    (async()=>{
      try{
        const{data,error}=await supabaseBrowser().from("dcad_carrinhos").select("id,chave,paciente_id,paciente_nome,itens,valor,origem,atualizado_em").eq("status","aberto").gt("qtd",0).order("atualizado_em",{ascending:false}).limit(20);
        if(cancelled||error||!data)return;
        const lista=data.map(c=>({carrinhoId:c.id,patientId:c.origem==="pagamento"?(c.paciente_id||c.chave):c.chave,patientNome:c.paciente_nome||"Não informado",services:Array.isArray(c.itens)?c.itens:[],total:Number(c.valor)||0,date:new Date(c.atualizado_em).toLocaleDateString("pt-BR")}));
        const alvo=carrinhoLinkRef.current?lista.find(c=>c.carrinhoId===carrinhoLinkRef.current):null;
        if(carrinhoLinkRef.current){
          carrinhoLinkRef.current=null;
          try{const u=new URL(window.location.href);u.searchParams.delete("carrinho");window.history.replaceState(null,"",u.pathname+u.search+u.hash);}catch{}
        }
        if(alvo&&alvo.services.length){
          setPendingCarts(lista.filter(c=>c!==alvo));
          setPatient({id:alvo.patientId,nome:alvo.patientNome});
          setServices(alvo.services);
          setScreen("resumo");
        }else{
          setPendingCarts(pc=>{
            const locais=pc.filter(x=>!lista.some(c=>c.patientId===x.patientId));
            return [...locais,...lista];
          });
        }
      }catch{}
    })();
    return()=>{cancelled=true;};
  },[dentist?.email]);
  const [pendingPayments,setPendingPayments]=useState([]); // orders where checkout was opened but payment not yet confirmed
  const [undoService,setUndoService]=useState(null);
  const [confirmDeleteId,setConfirmDeleteId]=useState(null);
  const [showStackableInfo,setShowStackableInfo]=useState(false);
  const [loadingBtn,setLoadingBtn]=useState(false);
  // Tutorial de onboarding
  const [showTutorial,setShowTutorial]=useState(false);
  const [tutorialStep,setTutorialStep]=useState(0);
  const [tutorialNeverShow,setTutorialNeverShow]=useState(()=>{try{return localStorage.getItem("dcad_tutorial_done")==="1";}catch{return false;}});
  const [tutorialScrollStep,setTutorialScrollStep]=useState(0);
  const tutorialShownRef=React.useRef(false); // prevents loop: shown only once per session
  function setTutorialNeverShowAndSave(val){setTutorialNeverShow(val);try{if(val)localStorage.setItem("dcad_tutorial_done","1");else localStorage.removeItem("dcad_tutorial_done");}catch{}}
  // Popup de primeiro acesso
  const [showFirstAccessPopup,setShowFirstAccessPopup]=useState(false);
  const [firstAccessNeverShow,setFirstAccessNeverShow]=useState(false);
  const firstAccessShownRef=React.useRef(false);
  const TUTORIAL_VIDEO_URL=""; // Cole aqui a URL do vídeo (YouTube embed ou MP4)
  // Serviços frequentes (localStorage)
  const [frequentServices,setFrequentServices]=useState(()=>{
    try{return JSON.parse(localStorage.getItem("dcad_freq")||"[]");}catch{return[];}
  });
  // Carrossel de novidades — sempre visível
  const [carouselIdx,setCarouselIdx]=useState(0);
  const [carouselPaused,setCarouselPaused]=useState(false);
  const [editingId,setEditingId]=useState(null); // id of service being edited
  const [editingOriginal,setEditingOriginal]=useState(null); // original service snapshot for cancel
  const [showPass,setShowPass]=useState(false);
  // ── Perfil / avatar ──
  const [avatarUrl,setAvatarUrl]=useState(function(){try{var s=localStorage.getItem("dcad_session");if(s){var d=JSON.parse(s);return d.avatar_url||null;}return null;}catch{return null;}});
  const [showProfileModal,setShowProfileModal]=useState(false);
  const [profileForm,setProfileForm]=useState({nome:"",croNum:"",croUf:"",especialidade:"",clinica:"",celular:""});
  const [profileSaved,setProfileSaved]=useState(false);
  const [profileSaving,setProfileSaving]=useState(false);
  const [showWebcam,setShowWebcam]=useState(false);
  const webcamVideoRef=React.useRef(null);
  const webcamStreamRef=React.useRef(null);
  const [lastConfig,setLastConfig]=useState({}); // {[specialtyId]: {brand,kit,model}} // {service, timer} // carts awaiting payment
  // Pedidos reais do cliente (tabela orders — o banco só devolve os do próprio dentista)
  const [realOrders,setRealOrders]=useState([]);
  useEffect(()=>{
    if(!dentist||screen!=="dashboard")return;
    let cancelled=false;
    (async()=>{
      try{
        const sb=supabaseBrowser();
        const{data,error}=await sb.from("ordens_servico").select("id,numero,status,servicos,paciente_nome,valor_total,pagamento_status,criado_em").order("criado_em",{ascending:false}).limit(50);
        if(!cancelled&&!error&&data)setRealOrders(data);
      }catch{}
    })();
    return()=>{cancelled=true;};
  },[dentist?.email,screen]);
  const set=(k,v)=>setA(a=>({...a,[k]:v}));

  // ── Catálogo dinâmico (Supabase) com fallback para CATALOG estático ─────
  const { catalog, loading: catalogLoading } = useCatalog(previa);
  // Prévia: abre direto na especialidade do serviço em prévia
  useEffect(()=>{
    if(!previa||catalogLoading||screen!=="previaCarregando")return;
    const sp=catalog.find(x=>x.services?.some(sv=>sv.previa));
    const sv=sp?.services.find(x=>x.previa);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if(!sp||!sv){setScreen("previaErro");return;}
    setSpecialty(sp);
    if(["imp3d","consult"].includes(sp.id)){setServiceType(sp.id==="imp3d"?"print":null);setService(sv);setScreen(0);}
    else setScreen("serviceType");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[previa,catalogLoading,catalog,screen]);

  // Mostrar popup de primeiro acesso (substitui redirect automático para tutorial)
  useEffect(()=>{
    if(TUTORIAL_ATIVO&&screen==="dashboard"&&dentist){
      try{
        if(!firstAccessShownRef.current){
          firstAccessShownRef.current=true;
          const seen=localStorage.getItem("dcad_first_access_shown")==="1";
          if(!seen){setTimeout(()=>{setShowFirstAccessPopup(true);},400);}
        }
      }catch{}
    }
  },[screen,dentist]);

  // Carrossel — avançar automaticamente a cada 4s
  // Banners do dashboard: o banco só devolve os ativos e dentro do período (Portal Admin → Comunicação)
  const [banners,setBanners]=useState([]);
  const [bannerServico,setBannerServico]=useState(null); // id (servicos.id) do serviço aberto por um banner
  useEffect(()=>{
    if(!dentist||screen!=="dashboard")return;
    let cancelled=false;
    (async()=>{
      try{
        const sb=supabaseBrowser();
        const{data,error}=await sb.from("dcad_banners").select("id,modelo,selo,titulo,texto,botao_rotulo,tema,imagem_url,imagem_mobile_url,imagem_alt,link_tipo,link_servico_id,link_url").order("ordem").order("criado_em");
        if(!cancelled&&!error&&data){setBanners(data);setCarouselIdx(i=>i<data.length?i:0);}
      }catch{}
    })();
    return()=>{cancelled=true;};
  },[dentist?.email,screen]);
  useEffect(()=>{
    if(carouselPaused||banners.length<=1) return;
    const t=setInterval(()=>setCarouselIdx(i=>(i+1)%banners.length),6000);
    return()=>clearInterval(t);
  },[carouselPaused,banners.length]);

  // Banner com link para serviço: abre a especialidade e, ao chegar na lista, o próprio serviço
  function abrirServicoDoBanner(servicoId){
    const sp=catalog.find(c=>c.services?.some(sv=>String(sv._supabaseId)===String(servicoId)));
    if(!sp){setToast("Este serviço não está disponível no momento.");return;}
    setSpecialty(sp);setService(null);setSelectedGroup(null);setServiceType(null);
    setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});
    if(["imp3d","consult"].includes(sp.id)){
      const sv=sp.services.find(x=>String(x._supabaseId)===String(servicoId));
      setServiceType(sp.id==="imp3d"?"print":null);
      setService(sv);setScreen(0);
    }else{
      setBannerServico(servicoId);setScreen("serviceType");
    }
  }
  useEffect(()=>{
    if(screen==="dashboard"&&bannerServico){setBannerServico(null);return;}
    if(screen!=="services"||!bannerServico||!specialty)return;
    const sv=specialty.services?.find(x=>String(x._supabaseId)===String(bannerServico));
    setBannerServico(null);
    if(!sv)return;
    const isPlannedMode=serviceType==="planOnly";
    setService({...sv,...(isPlannedMode&&sv.planOnly?sv.planOnly:{})});
    setScreen(0);
  },[screen,bannerServico,specialty,serviceType]);

  // Registrar serviço frequente ao adicionar ao carrinho
  function trackFrequentService(sv){
    setFrequentServices(prev=>{
      const updated=[...prev];
      const idx=updated.findIndex(f=>f.id===sv.id);
      if(idx>=0) updated[idx]={...updated[idx],count:(updated[idx].count||0)+1};
      else updated.push({id:sv.id,name:sv.name,specialty:sv.specialty,price:sv.price,specialtyColor:specialty?.color,count:1});
      const sorted=updated.sort((a,b)=>(b.count||0)-(a.count||0)).slice(0,5);
      try{localStorage.setItem("dcad_freq",JSON.stringify(sorted));}catch{}
      return sorted;
    });
  }

  function toggleTooth(n){
    setA(a=>{
      if(a.teeth.includes(n)) return {...a,teeth:a.teeth.filter(t=>t!==n)};
      const arc=arcade(n);
      const teethInArc=a.teeth.filter(t=>arcade(t)===arc).length;
      const maxPerArc=service?.priceByQty?8:(service?.exactQty||service?.maxTeeth||1);
      if(teethInArc>=maxPerArc) return a;
      return {...a,teeth:[...a.teeth,n]};
    });
  }
  const kitsFor=b=>b?[...new Set((IMPLANT_TABLE[b]||[]).map(r=>r.kit))]:[];
  const modelsFor=(b,k)=>b&&k?(IMPLANT_TABLE[b]||[]).filter(r=>r.kit===k).map(r=>r.model).filter(Boolean):[];

  // ── Discount: must be defined BEFORE calcTotal ─────────────────────────
  const accountType=dentist?.accountType||"dentista";
  const accountStatus=dentist?.accountStatus||"active";
  const discount=descontoDaConta(accountType,accountStatus);
  const applyDiscount=v=>parseFloat((v*(1-discount)).toFixed(2));

  // Preço: mesma conta feita no servidor ao registrar o pedido (src/lib/preco.js)
  function calcTotal(sv){
    return calcularPrecoItem({service,serviceType,discount},sv);
  }
  /* ── Correios freight calculation ──────────────────────────────────────
     * In production: call Correios REST API (OAuth2 token required)
     * POST https://api.correios.com.br/preco/v1/nacional/{contrato}
     * Headers: Authorization: Bearer {token}
     * Body: { cepOrigem, cepDestino, peso, comprimento, altura, largura }
     * ─────────────────────────────────────────────────────────────────── */
  async function calcularFrete(cepInput) {
    setFreight(f=>({...f,loading:true,method:null,value:0}));
    setFreightOptions(null);
    await new Promise(r=>setTimeout(r,1200)); // simulate API latency
    // TODO: replace with real Correios API call
    const base=Math.random()*8+14; // PAC: R$14-22
    const options={
      pac:{prazo:"5 a 8 dias úteis",valor:parseFloat(base.toFixed(2)),codigo:"03298"},
      sedex:{prazo:"1 a 2 dias úteis",valor:parseFloat((base*2.1).toFixed(2)),codigo:"03220"},
    };
    setFreightOptions(options);
    setFreight(f=>({...f,loading:false,simulated:true}));
  }

  async function buscarCEP(cep, onSuccess, fieldKey){
    const nums = cep.replace(/\D/g,"");
    if(nums.length!==8){setToast("CEP inválido. Digite 8 dígitos.");return;}
    setCepLoading(fieldKey);
    try{
      const res = await fetch(`https://viacep.com.br/ws/${nums}/json/`);
      const data = await res.json();
      if(data.erro){setToast("CEP não encontrado. Verifique e tente novamente.");}
      else{onSuccess(data);setToast("");}
    }catch(e){
      setToast("Erro ao buscar CEP. Verifique sua conexão.");
    }finally{
      setCepLoading(null);
    }
  }

  /* Itens inclusos dispensados no resumo (só Plan. + Impressão): desconto fixo por item, preço refeito */
  function alternarDispensa(sv,itemId){
    const svc=catalog.flatMap(c=>c.services||[]).find(s=>s._supabaseId&&String(s._supabaseId)===String(sv.servicoId));
    if(!svc||sv.serviceType!=="print")return;
    const atual=sv.dispensados||[];
    const novo={...sv,dispensados:atual.includes(itemId)?atual.filter(x=>x!==itemId):[...atual,itemId]};
    novo.total=calcularPrecoItem({service:svc,serviceType:sv.serviceType,discount},novo)+(sv.freight?.value||0);
    setServices(s=>s.map(x=>x.id===sv.id?novo:x));
  }
  function finalize(){
    const freightVal=serviceType==="print"?freight.value:0;
    // Ao editar um item do carrinho, mantém os itens que o cliente já tinha dispensado
    const dispensaveis=serviceType==="print"?(service?.inclusosDispensaveis||[]):[];
    const dispensados=(editingOriginal?.dispensados||[]).filter(id=>dispensaveis.some(i=>i.id===id));
    const svcName=service?.name||(specialty?.name+" — Serviço");
    const svc={id:editingId||Date.now(),servicoId:service?._supabaseId||null,generico:!!service?.generico,specialty:specialty?.name,name:svcName+(!service?.generico&&A.teeth.length>1?" (2 dentes)":""),teeth:[...A.teeth],arch:{...A.arch},implantQty:A.implantQty,dsd3dAddon:A.dsd3dAddon,brand:A.brand,kit:A.kit,model:A.model||(A.modelText||"Não especificado"),comps:{...A.comps},observacoes:A.observacoes,urgency:A.urgency,slicedFile:A.slicedFile,printerId:A.printerId||null,serviceType,
      etapas:Object.fromEntries(Object.entries(A.etapas||{}).filter(([id,v])=>etapasDef[id]&&v?.length)),
      etapasResumo:Object.entries(A.etapas||{}).filter(([id,v])=>etapasDef[id]&&v?.length).map(([id,v])=>({titulo:etapasDef[id].titulo,respostas:v.map(o=>etapasDef[id].opcoes.find(x=>x.id===o)?.rotulo).filter(Boolean)})),
      dispensaveis,dispensados,
      freight:freightVal>0?{...freight}:null,total:calcTotal({...A,dispensados})+freightVal};
    setServices(s=>[...s,svc]);
    if(service){trackFrequentService({...service,specialty:specialty?.name,specialtyColor:specialty?.color});}
    setEditingId(null);
    setEditingOriginal(null);
    if(specialty?.id && A.brand){
      setLastConfig(prev=>({...prev,[specialty.id]:{brand:A.brand,kit:A.kit,model:A.model,modelText:A.modelText}}));
    }
    setScreen("resumo");
  }
  function registerPendingPayment({orderId,checkoutUrl,amount,servicesList}){
    const list=servicesList&&servicesList.length?servicesList:services;
    setPendingPayments(pp=>[{id:orderId,checkoutUrl,patientNome:patient?.nome||"Não informado",servicesSummary:list.map(s=>s.name).join(", ")||"Pré-planejamento",total:amount,date:new Date().toLocaleDateString("pt-BR")},...pp]);
    setServices([]);
  }
  function addNew(){
    setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});
    setFreight({method:null,value:0,prazo:"",loading:false,simulated:false});
    setFreightOptions(null);
    setCepDestino("");
    setSpecialty(null);setService(null);setScreen("dashboard");
  }
  function resetAll(){
    try{localStorage.removeItem("dcad_session");localStorage.removeItem("dcad_profile");}catch{}
    if(inactivityTimerRef.current)clearTimeout(inactivityTimerRef.current);
    setInactivityWarning(false);
    setDentist(null);setPatient(null);setServices([]);addNew();setScreen("auth");
    setProfile({docType:"cpf",cpf:"",cnpj:"",razaoSocial:"",rua:"",numero:"",bairro:"",complemento:"",cidade:"",estado:"",cep:"",entregaIgual:true,entRua:"",entNumero:"",entBairro:"",entComplemento:"",entCidade:"",entEstado:"",entCep:""});
    setProfileComplete(false);
  }

  // ── Inatividade: logout automático após 5min sem interação ──
  const INACTIVITY_LIMIT=5*60*1000; // 5 min
  const INACTIVITY_WARN=4*60*1000;  // aviso 1min antes

  function resetInactivityTimer(){
    if(previa)return;
    if(inactivityTimerRef.current)clearTimeout(inactivityTimerRef.current);
    setInactivityWarning(false);
    inactivityTimerRef.current=setTimeout(function(){
      setInactivityWarning(true);
      inactivityTimerRef.current=setTimeout(function(){
        resetAll();
      },INACTIVITY_LIMIT-INACTIVITY_WARN);
    },INACTIVITY_WARN);
  }

  // Persistir sessão no localStorage
  React.useEffect(function(){
    try{
      if(previa)return;
      if(dentist){localStorage.setItem("dcad_session",JSON.stringify(dentist));}
      else{localStorage.removeItem("dcad_session");localStorage.removeItem("dcad_profile");}
    }catch{}
  },[dentist]);

  // Persistir dados de faturamento/entrega no localStorage
  React.useEffect(function(){
    try{if(dentist&&(profile.rua||profile.cep||profile.cpf||profile.cnpj))localStorage.setItem("dcad_profile",JSON.stringify(profile));}catch{}
  },[profile,dentist]);

  // Ao restaurar sessão do localStorage, buscar dados frescos do banco
  const sessionRestoredRef=React.useRef(false);
  React.useEffect(function(){
    if(!dentist||!dentist.email||sessionRestoredRef.current)return;
    sessionRestoredRef.current=true;
    // Só busca dados frescos se veio do localStorage (sem trigger de login)
    var fromStorage=false;try{var s=localStorage.getItem("dcad_session");fromStorage=!!s&&!dentist._freshLoad;}catch{}
    if(!fromStorage)return;
    (async function(){
      try{
        const sb=supabaseBrowser();
        const{data:cliente}=await sb.from("dcad_clientes").select("*").eq("email",dentist.email).maybeSingle();
        if(cliente){
          setDentist(function(d){return{...d,nome:cliente.nome,cro:cliente.cro||"",clinica:cliente.nome_clinica||"",especialidade:cliente.especialidade||"",celular:cliente.celular||"",avatar_url:cliente.avatar_url||"",cadastro_completo:!!cliente.cadastro_completo,_freshLoad:true};});
          if(cliente.avatar_url)setAvatarUrl(cliente.avatar_url);
          setProfileComplete(!!cliente.cadastro_completo);
          var croPartes=(cliente.cro||"").split("-");var croUfR=croPartes.length>1?croPartes[0]:"";var croNumR=croPartes.length>1?croPartes.slice(1).join("-"):croPartes[0];
          setProfileForm({nome:cliente.nome,croNum:croNumR,croUf:croUfR,especialidade:cliente.especialidade||"",clinica:cliente.nome_clinica||"",celular:cliente.celular||""});
          // Restaurar dados de faturamento/entrega do banco
          var end=cliente.endereco||{};var endEnt=cliente.endereco_entrega||{};
          var isSameAddr=JSON.stringify(end)===JSON.stringify(endEnt);
          setProfile(function(p){return{...p,
            docType:cliente.tipo_pessoa==="juridica"?"cnpj":"cpf",
            cpf:cliente.cpf||"",
            cnpj:cliente.cnpj||"",
            razaoSocial:cliente.nome_fantasia||"",
            rua:end.rua||"",numero:end.numero||"",bairro:end.bairro||"",complemento:end.complemento||"",cidade:end.cidade||"",estado:end.estado||"",cep:end.cep||"",
            entregaIgual:isSameAddr,
            entRua:endEnt.rua||"",entNumero:endEnt.numero||"",entBairro:endEnt.bairro||"",entComplemento:endEnt.complemento||"",entCidade:endEnt.cidade||"",entEstado:endEnt.estado||"",entCep:endEnt.cep||"",
          };});
        }
      }catch{}
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[!!dentist]);

  React.useEffect(function(){
    if(!dentist)return;
    var events=["mousemove","mousedown","keydown","touchstart","scroll","click"];
    function onActivity(){resetInactivityTimer();}
    events.forEach(function(e){window.addEventListener(e,onActivity,{passive:true});});
    resetInactivityTimer();
    return function(){
      events.forEach(function(e){window.removeEventListener(e,onActivity);});
      if(inactivityTimerRef.current)clearTimeout(inactivityTimerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[!!dentist]);

  function closeProfileModal(){
    if(webcamStreamRef.current){webcamStreamRef.current.getTracks().forEach(function(t){t.stop();});webcamStreamRef.current=null;}
    setShowWebcam(false);
    setShowProfileModal(false);
  }

  const isProto=!!service?.usesArch;
  const isStackable=service?.id==="stackable";
  const isParcial=service?.id==="cgparc";
  const hasPlanSliced=serviceType==="planOnly"&&service?.planOnly?.offersSlicedFile;

  // ── Etapas ligadas no Admin (Serviços → Wizard / Fluxo) ──────────────────
  // Fora da Implantodontia o pedido segue só as etapas ligadas: pré-planejamento, dentes/arcada (campo Fluxo),
  // arquivo fatiado, prazo/urgência, informações do caso e frete.
  const isGenerico=!!service?.generico;
  const temPasso=k=>service?.steps?(service.steps[k]===true):true;
  // Ordem das etapas do meio (Admin → Wizard / Fluxo) e etapas personalizadas ('e:<id>')
  const etapasDef=service?.etapasPers||{};
  const ordemSv=(service?.ordemEtapas?.length?service.ordemEtapas:(isGenerico?["sel","fatiado","prazo"]:["implante","fatiado","prazo"]))
    .filter(k=>!k.startsWith("e:")||etapasDef[k.slice(2)]);
  const ehEtapaPers=k=>typeof k==="string"&&k.startsWith("e:");
  const ROTULO_PASSO={0:"Pré-planejamento",gSel:service?.fluxo==="arch"?"Arcada":"Dentes",slicedFile:"Arquivo p/ Impressão",6:"Prazo",7:"Informações do Caso",8:"Frete"};
  const rotuloPasso=k=>ehEtapaPers(k)?(etapasDef[k.slice(2)]?.titulo||"Etapa"):ROTULO_PASSO[k];
  const seqGenerica=isGenerico?[
    temPasso("preplan")?0:null,
    ...ordemSv.map(k=>k==="sel"?(service?.fluxo==="arch"||service?.fluxo==="odonto"?"gSel":null)
      :k==="fatiado"?(hasPlanSliced?"slicedFile":null)
      :k==="prazo"?(temPasso("urgencia")?6:null)
      :ehEtapaPers(k)?k:null),
    7,
    serviceType==="print"&&temPasso("frete")?8:null,
  ].filter(x=>x!==null):[];
  // Implantes: personalizadas antes do bloco (dentes → … → adicionais) e depois dele
  const iBloco=ordemSv.indexOf("implante");
  const etapasAntes=isGenerico?[]:ordemSv.filter((k,i)=>ehEtapaPers(k)&&iBloco>=0&&i<iBloco);
  const etapasDepois=isGenerico?[]:ordemSv.filter((k,i)=>ehEtapaPers(k)&&(iBloco<0||i>iBloco));
  /** Saída do bloco dos implantes: personalizadas "depois", depois arquivo fatiado/prazo */
  function sairBloco(destino){
    if(etapasDepois.length){setScreen(etapasDepois[0]);return;}
    setScreen(destino);
  }
  function destinoAposBloco(){return serviceType==="planOnly"&&service?.planOnly?.offersSlicedFile&&!isStackable?"slicedFile":6;}
  function voltarAntesDoBloco1(){
    if(etapasAntes.length){setScreen(etapasAntes[etapasAntes.length-1]);return;}
    if(temPasso("preplan"))setScreen(0);else voltarDoInicio();
  }
  function proxEtapa(k){
    if(isGenerico){proxGen(k);return;}
    const ia=etapasAntes.indexOf(k);
    if(ia>=0){setScreen(etapasAntes[ia+1]??1);return;}
    const id=etapasDepois.indexOf(k);
    setScreen(etapasDepois[id+1]??destinoAposBloco());
  }
  function antEtapa(k){
    if(isGenerico){antGen(k);return;}
    const ia=etapasAntes.indexOf(k);
    if(ia>=0){if(ia>0)setScreen(etapasAntes[ia-1]);else if(temPasso("preplan"))setScreen(0);else voltarDoInicio();return;}
    const id=etapasDepois.indexOf(k);
    if(id>0){setScreen(etapasDepois[id-1]);return;}
    setScreen(isStackable?4:5);
  }
  function voltarDoInicio(){
    if(["imp3d","consult"].includes(specialty?.id)){setScreen("specialties");setSpecialty(null);}
    else if(selectedGroup){setScreen("serviceSubcat");}
    else{setScreen("services");}
  }
  function irParaFrete(){
    const _cep=(profile?.entregaIgual===false?profile.entCep:profile.cep)||"";
    setCepDestino(_cep);if(_cep.replace(/\D/g,"").length>=8)calcularFrete(_cep.replace(/\D/g,""));
    setScreen(8);
  }
  function proxGen(atual){
    const n=seqGenerica[seqGenerica.indexOf(atual)+1];
    if(n===undefined){finalize();return;}
    if(n===8){irParaFrete();return;}
    setScreen(n);
  }
  function antGen(atual){
    const i=seqGenerica.indexOf(atual);
    if(i<=0){voltarDoInicio();return;}
    setScreen(seqGenerica[i-1]);
  }
  // Pré-planejamento desligado no Admin: pula direto para a próxima etapa
  useEffect(()=>{
    if(screen!==0||!service||temPasso("preplan"))return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if(isGenerico)setScreen(seqGenerica[0]??7);
    else setScreen(etapasAntes[0]??1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[screen,service]);

  const PASSOS0=(()=>{
    if(isGenerico)return[...seqGenerica.map(rotuloPasso),"Pagamento"];
    let base;
    if(isStackable)    base=hasPlanSliced?WIZARD_STEPS_STACKABLE_PL:WIZARD_STEPS_STACKABLE;
    else if(isProto)   base=hasPlanSliced?WIZARD_STEPS_PROTO_PL:WIZARD_STEPS_PROTO;
    else if(isParcial){
      const anteriorSup=[11,12,13,21,22,23];
      const parcialHasCompl=A.teeth.some(t=>anteriorSup.includes(t));
      base=parcialHasCompl?(hasPlanSliced?WIZARD_STEPS_PARC_PL:WIZARD_STEPS_PARC):(hasPlanSliced?WIZARD_STEPS_PLAN:WIZARD_STEPS_BASE);
    }
    else               base=hasPlanSliced?WIZARD_STEPS_PLAN:WIZARD_STEPS_BASE;
    return serviceType==="print"?[...base,"Frete","Pagamento"]:[...base,"Pagamento"];
  })();
  // Implantes: etapas personalizadas entram na barra de progresso (antes = após o pré-planejamento; depois = antes de arquivo/prazo)
  const posDepois=(()=>{const a=PASSOS0.indexOf("Arquivo p/ Impressão"),b=PASSOS0.indexOf("Prazo");return a>=0?a:b>=0?b:PASSOS0.length-1;})();
  const WIZARD_STEPS=isGenerico?PASSOS0:[...PASSOS0.slice(0,1),...etapasAntes.map(rotuloPasso),...PASSOS0.slice(1,posDepois),...etapasDepois.map(rotuloPasso),...PASSOS0.slice(posDepois)];
  const stepNum0=(()=>{
    const WIZARD_STEPS=PASSOS0;
    if(screen==="resumo") return WIZARD_STEPS.length-1;
    if(isGenerico){const i=seqGenerica.indexOf(screen);return i>=0?i:-1;}
    if(screen==="slicedFile") return WIZARD_STEPS.indexOf("Arquivo p/ Impressão");
    if(screen==="implantQty") return WIZARD_STEPS.indexOf("Tipo de Caso");
    if(screen==="protoCompl") return WIZARD_STEPS.indexOf("Serviço Complementar");
    if(typeof screen==="number"){
      const slicedOffset=hasPlanSliced?1:0;
      if(screen<=1) return screen;
      if(isStackable){
        // Array: Pré-plan(0) Arcada(1) TipoCaso(2) Marca(3) Kit(4) Modelo(5) Prazo(6) Info(7) [Arquivo(7)] Frete(8) Pagamento
        const prazIdx=WIZARD_STEPS.indexOf("Prazo");
        if(screen===5) return prazIdx; // tela informativa Adicionais → badge Prazo
        if(screen<=4) return screen+1; // Marca=3, Kit=4, Modelo=5 → +1 por TipoCaso
        if(screen===6) return prazIdx; // Prazo
        if(screen===7) return prazIdx+1+slicedOffset; // Informações
        if(screen===8) return prazIdx+2+slicedOffset; // Frete
        return WIZARD_STEPS.length-1; // Pagamento
      } else if(isProto){
        if(screen<=5) return screen+2;
        return screen+2+slicedOffset;
      } else if(isParcial){
        // Parcial: ServCompl só inserido se dentes anteriores superiores foram selecionados
        const anteriorSup=[11,12,13,21,22,23];
        const parcialHasCompl=A.teeth.some(t=>anteriorSup.includes(t));
        const parcialOffset=parcialHasCompl?1:0;
        if(screen<=5) return screen+parcialOffset;
        return screen+parcialOffset+slicedOffset;
      } else {
        if(screen<=5) return screen;
        return screen+slicedOffset;
      }
    }
    return -1;
  })();
  const stepNum=(()=>{
    if(isGenerico||screen==="resumo")return screen==="resumo"?WIZARD_STEPS.length-1:stepNum0;
    if(etapasAntes.includes(screen))return 1+etapasAntes.indexOf(screen);
    if(etapasDepois.includes(screen))return posDepois+etapasAntes.length+etapasDepois.indexOf(screen);
    if(stepNum0<0)return -1;
    return stepNum0+(stepNum0>=1?etapasAntes.length:0)+(stepNum0>=posDepois?etapasDepois.length:0);
  })();
  const doubleGuide=A.teeth.length===2;
  const totalAllBase=services.reduce((s,sv)=>s+sv.total,0);
  const totalAll=Math.max(0,parseFloat((totalAllBase-couponDiscount).toFixed(2)));
  const FRETE_GRATIS_MIN=1000;
  // Screen transition fade
  useEffect(()=>{
    if(pendingScreen===null) return;
    setScreenVisible(false);
    const t=setTimeout(()=>{
      setScreen(pendingScreen);
      setPendingScreen(null);
      setScreenVisible(true);
    },120);
    return ()=>clearTimeout(t);
  },[pendingScreen]);

  // Wrap setScreen for animation
  const goTo=(s)=>{
    if(s===screen){return;}
    // Skip animation for same-screen updates
    const noAnim=["auth","dashboard"].includes(s)||["auth","dashboard"].includes(screen);
    if(noAnim){setScreen(s);return;}
    setPendingScreen(s);
  };

  useEffect(()=>{
    const check=()=>{setIsDesktop(window.innerWidth>=1024);setIsTablet(window.innerWidth>=640&&window.innerWidth<1024);};
    check();
    window.addEventListener("resize",check);
    return ()=>window.removeEventListener("resize",check);
  },[]);
  const deliveryCity=(profile?.entregaIgual===false?profile.entCidade:profile?.cidade)||"";
  const cepNums=cepDestino.replace(/\D/g,"");
  const isSaoLuisByCEP=cepNums.length>=3&&/^650/.test(cepNums);
  const isSaoLuisByCity=/s[aã]o[\s-]*lu[ií]s/i.test(deliveryCity);
  const isSaoLuis=isSaoLuisByCEP||isSaoLuisByCity;
  const freteGratis=calcTotal(A)>=FRETE_GRATIS_MIN||isSaoLuis;

  const W={width:"100%",boxSizing:"border-box",padding:isDesktop?"28px 40px":"24px 16px"};

  return (
    <div style={{minHeight:"100vh",background:C.dark,fontFamily:"system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",color:C.text,position:"relative"}}>

      {/* ── FLOATING SUBTOTAL BAR (mobile) ── */}
      {!isDesktop&&specialty&&service&&screen!=="resumo"&&screen!=="checkout"&&screen!=="auth"&&screen!=="dashboard"&&calcTotal(A)>0&&(
        <div style={{position:"sticky",top:0,zIndex:50,background:"rgba(17,17,17,0.95)",backdropFilter:"blur(8px)",borderBottom:`1px solid ${C.border}`,padding:"8px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:12,color:C.textSec}}>{service?.name}</span>
          <span style={{fontSize:15,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
        </div>
      )}

      {/* ── GLOBAL FOCUS RING ── */}
      <style>{`
*:focus-visible{outline:2px solid #E52229 !important;outline-offset:3px;border-radius:4px;}
button,a,[role="button"]{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;}
button:active{opacity:.82;transform:scale(.98);}
input,textarea,select{touch-action:manipulation;}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important;}}
@keyframes spin{to{transform:rotate(360deg);}}
.dc-head{gap:10px}
.dc-head-esq,.dc-head-dir{min-width:0}
.dc-head-pac{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:640px){
  .dc-head{padding:0 12px!important}
  .dc-head-portal,.dc-head-dash-txt,.dc-head-pac-rot{display:none}
  .dc-head-dir{gap:6px!important}
  .dc-head-pac{max-width:28vw;font-size:12px}
  .dc-head-desc{display:none}
}
@media(max-width:380px){.dc-head-pac{display:none}}
    `}</style>

      {/* ── DISCLAIMER MODAL — standalone ── */}
      {showDisclaimer&&(
        <div onClick={()=>setShowDisclaimer(false)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:60,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:"1px solid rgba(255,165,0,0.4)",borderRadius:12,padding:24,maxWidth:480,width:"100%"}}>
            <div style={{fontSize:26,marginBottom:12}}><AlertTriangle size={26} color={C.yellow}/></div>
            <div style={{fontSize:15,fontWeight:800,marginBottom:10}}>Atenção — Impressão pelo cliente</div>
            <div style={{fontSize:13,color:"#FCD34D",lineHeight:1.7,marginBottom:16}}>
              A D-CAD não se responsabiliza por falhas de impressão, erros de calibração ou quaisquer outros fatores relacionados ao processo de impressão 3D realizado pelo cliente.
            </div>
            <div style={{fontSize:12,color:C.textSec,lineHeight:1.6,marginBottom:20}}>
              Ao continuar, você confirma que está ciente desta condição e que a D-CAD entregará apenas os arquivos digitais do planejamento.
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setShowDisclaimer(false)} style={{flex:1,padding:"11px 0",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:13,cursor:"pointer"}}>
                Voltar
              </button>
              <button onClick={()=>{setShowDisclaimer(false);setServiceType("planOnly");setScreen("services");}} style={{flex:1,padding:"11px 0",background:"rgba(234,179,8,0.15)",border:"1px solid rgba(234,179,8,0.4)",borderRadius:12,color:"#FCD34D",fontSize:13,fontWeight:700,cursor:"pointer"}}>
                Entendido — continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── PRINTER MODAL ── */}
      {printerModal&&(
        <div onClick={()=>setPrinterModal(null)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:65,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:"1px solid rgba(13,148,136,0.4)",borderRadius:12,padding:24,maxWidth:480,width:"100%",maxHeight:"85vh",overflowY:"auto"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{fontSize:15,fontWeight:800}}>{printerModal==="new"?"Nova impressora":"Editar impressora"}</div>
              <button onClick={()=>setPrinterModal(null)} style={{background:"none",border:"none",color:C.textSec,cursor:"pointer"}}><XIcon size={18}/></button>
            </div>
            {/* Campos */}
            {[["apelido","Apelido / Nome interno","Ex: Impressora guias"],["marca","Marca da impressora *","Ex: Creality, Phrozen, Anycubic"],["modelo","Modelo *","Ex: Halot One, Sonic Mini 8K"],["resina_marca","Marca da resina *","Ex: Saremco, Keystone, SprintRay"],["resina_modelo","Modelo da resina *","Ex: Guide Clear, Model Resin Pro"]].map(([k,label,ph])=>(
              <div key={k} style={{marginBottom:12}}>
                <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>{label.toUpperCase()}</label>
                <input value={printerForm[k]} onChange={e=>setPrinterForm(f=>({...f,[k]:e.target.value}))} placeholder={ph}
                  style={{width:"100%",background:C.dark3,border:`1px solid ${printerForm[k]?"rgba(13,148,136,0.4)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
              </div>
            ))}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
              <div>
                <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>ALTURA DE CAMADA (mm) *</label>
                <input value={printerForm.camada} onChange={e=>setPrinterForm(f=>({...f,camada:e.target.value}))} placeholder="Ex: 0.05" type="number" step="0.01" min="0.01"
                  style={{width:"100%",background:C.dark3,border:`1px solid ${printerForm.camada?"rgba(13,148,136,0.4)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
              </div>
              <div>
                <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>TEMPO DE EXPOSIÇÃO (s) *</label>
                <input value={printerForm.exposicao} onChange={e=>setPrinterForm(f=>({...f,exposicao:e.target.value}))} placeholder="Ex: 8" type="number" step="0.5" min="0.5"
                  style={{width:"100%",background:C.dark3,border:`1px solid ${printerForm.exposicao?"rgba(13,148,136,0.4)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
              </div>
            </div>
            <div style={{marginBottom:18}}>
              <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:8,letterSpacing:.5}}>TIPOS DE SERVIÇO ONDE USAR ESTA IMPRESSORA</label>
              {["Guia Cirúrgico","Placa Oclusal","Modelo de Estudo","Perioguide","Guia Endodôntico","Outros"].map(st=>{
                const sel=printerForm.serviceTypes.includes(st);
                return(
                  <button key={st} onClick={()=>setPrinterForm(f=>({...f,serviceTypes:sel?f.serviceTypes.filter(x=>x!==st):[...f.serviceTypes,st]}))}
                    style={{display:"inline-flex",alignItems:"center",gap:8,background:sel?"rgba(13,148,136,0.15)":"rgba(255,255,255,0.04)",border:`1px solid ${sel?"rgba(13,148,136,0.4)":C.border}`,borderRadius:16,padding:"5px 12px",cursor:"pointer",color:sel?"#0D9488":C.textSec,fontSize:12,fontWeight:sel?700:400,marginRight:6,marginBottom:6}}>
                    {sel&&<Check size={11}/>} {st}
                  </button>
                );
              })}
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setPrinterModal(null)} style={{flex:1,padding:"11px 0",background:"transparent",border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:13,cursor:"pointer"}}>Cancelar</button>
              <button disabled={!printerForm.marca||!printerForm.modelo||!printerForm.resina_marca||!printerForm.resina_modelo||!printerForm.camada||!printerForm.exposicao}
                onClick={()=>{
                  const saved={...printerForm,id:printerModal==="new"?"pr"+Date.now():printerModal.id};
                  setPrinters(ps=>printerModal==="new"?[...ps,saved]:ps.map(p=>p.id===saved.id?saved:p));
                  setPrinterModal(null);
                }}
                style={{flex:2,padding:"11px 0",background:"rgba(13,148,136,0.15)",border:"1px solid rgba(13,148,136,0.4)",borderRadius:12,color:"#0D9488",fontSize:13,fontWeight:700,cursor:"pointer",opacity:(!printerForm.marca||!printerForm.modelo||!printerForm.resina_marca||!printerForm.resina_modelo||!printerForm.camada||!printerForm.exposicao)?0.4:1}}>
                {printerModal==="new"?"Salvar impressora":"Atualizar impressora"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION MODAL ── */}
      {confirmDeleteId&&(
        <div onClick={()=>setConfirmDeleteId(null)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:70,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:"1px solid rgba(229,34,41,0.35)",borderRadius:16,padding:28,maxWidth:400,width:"100%"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
              <div style={{width:52,height:52,borderRadius:12,background:"rgba(229,34,41,0.1)",border:"1px solid rgba(229,34,41,0.3)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <Trash2 size={26} color={C.red}/>
              </div>
            </div>
            <div style={{fontSize:16,fontWeight:800,textAlign:"center",marginBottom:8,color:"#fff"}}>Remover serviço</div>
            <div style={{fontSize:13,color:C.textSec,lineHeight:1.7,textAlign:"center",marginBottom:24}}>
              Tem certeza que deseja remover este serviço do pedido? Esta ação não poderá ser desfeita.
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setConfirmDeleteId(null)}
                style={{flex:1,padding:"13px 0",background:"none",border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:14,fontWeight:600,cursor:"pointer"}}>
                Cancelar
              </button>
              <button onClick={()=>{
                  if(confirmDeleteId==="preplan"){setA(a=>({...a,preplan:null}));}
                  else{setServices(s=>s.filter(x=>x.id!==confirmDeleteId));}
                  setConfirmDeleteId(null);
                }}
                style={{flex:1,padding:"13px 0",background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.4)",borderRadius:12,color:C.red,fontSize:14,fontWeight:700,cursor:"pointer"}}>
                Sim, remover
              </button>
            </div>
          </div>
        </div>
      )}

      {showStackableInfo&&(
        <div onClick={()=>{setShowStackableInfo(false);setScreen(7);}} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:70,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:"1px solid rgba(229,34,41,0.28)",borderRadius:16,padding:28,maxWidth:420,width:"100%"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
              <div style={{width:52,height:52,borderRadius:12,background:"rgba(229,34,41,0.10)",border:"1px solid rgba(229,34,41,0.25)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <Wrench size={26} color={C.textSec}/>
              </div>
            </div>
            <div style={{fontSize:16,fontWeight:800,textAlign:"center",marginBottom:8}}>Stackable Guide / Guias Empilháveis</div>
            <div style={{fontSize:13,color:C.textSec,lineHeight:1.7,textAlign:"center",marginBottom:16}}>Serviço alterado. O Stackable Guide já inclui todos os adicionais do protocolo.</div>
            <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:12,padding:"12px 14px",marginBottom:20}}>
              <div style={{fontSize:13,fontWeight:700,color:C.textSec,marginBottom:8,letterSpacing:.5}}>✓ INCLUSO NO SERVIÇO</div>
              {["Guia cirúrgico empilhável (inferior + superior)","Prótese Protocolo Provisória para Captura","Relatório cirúrgico em PDF","Vídeo de planejamento para aprovação"].map((item,i)=>(
                <div key={i} style={{fontSize:12,color:C.text,display:"flex",alignItems:"flex-start",gap:8,marginBottom:5}}>
                  <span style={{color:C.textSec,flexShrink:0}}>✓</span>{item}
                </div>
              ))}
            </div>
            <button onClick={()=>{setShowStackableInfo(false);setScreen(7);}}
              style={{width:"100%",padding:"13px 0",background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.35)",borderRadius:12,color:C.textSec,fontSize:14,fontWeight:700,cursor:"pointer"}}>
              Continuar → Informações do caso
            </button>
          </div>
        </div>
      )}
      {/* ── PROTOCOLO WARNING MODAL (sem DSD 3D) ── */}
      {showProtoWarning&&(
        <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:70,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div style={{background:C.dark2,border:"1px solid rgba(234,179,8,0.4)",borderRadius:16,padding:28,maxWidth:460,width:"100%"}}>
            {/* Ícone */}
            <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
              <div style={{width:52,height:52,borderRadius:12,background:"rgba(234,179,8,0.1)",border:"1px solid rgba(234,179,8,0.35)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <AlertTriangle size={26} color={C.yellow}/>
              </div>
            </div>
            {/* Título */}
            <div style={{fontSize:16,fontWeight:800,textAlign:"center",marginBottom:12,color:"#fff"}}>
              Atenção — Referência Protética
            </div>
            {/* Texto específico por serviço */}
            <div style={{fontSize:13,color:C.textSec,lineHeight:1.75,textAlign:"center",marginBottom:20,padding:"0 4px"}}>
              {service?.id==="proto_total"
                ?"O posicionamento dos implantes levará em consideração a prótese atual do paciente como referência protética."
                :service?.id==="proto_parc"
                  ?"O posicionamento dos implantes levará em consideração os dentes remanescentes e a disponibilidade óssea, sem considerar a posição dos dentes da futura prótese."
                  :"O posicionamento dos implantes terá como referência a disponibilidade óssea e um enceramento diagnóstico genérico, sem considerar características anatômicas e estéticas do paciente."}
            </div>
            {/* Botões */}
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              <button onClick={()=>{setShowProtoWarning(false);setScreen(2);}}
                style={{width:"100%",padding:"13px 0",background:"rgba(234,179,8,0.12)",border:"1px solid rgba(234,179,8,0.4)",borderRadius:12,color:C.yellow,fontSize:14,fontWeight:700,cursor:"pointer"}}>
                Entendido — continuar sem o planejamento
              </button>
              <button onClick={()=>{setShowProtoWarning(false);setA(a=>({...a,dsd3dAddon:true}));}}
                style={{width:"100%",padding:"13px 0",background:"rgba(34,197,94,0.08)",border:"1px solid rgba(34,197,94,0.25)",borderRadius:12,color:C.green,fontSize:13,fontWeight:600,cursor:"pointer"}}>
                Adicionar o Planejamento Digital do Sorriso 3D
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── PRE-PLANNING CONFIRMATION MODAL ── */}
      {showPreplanConfirm&&(
        <div onClick={()=>setShowPreplanConfirm(false)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:60,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:"1px solid rgba(234,179,8,0.4)",borderRadius:12,padding:24,maxWidth:500,width:"100%",maxHeight:"80vh",overflowY:"auto"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:10}}><Search size={26} color={C.yellow}/></div>
            <div style={{fontSize:16,fontWeight:800,marginBottom:12,textAlign:"center"}}>Regras do Pré-planejamento</div>
            <pre style={{fontSize:13,color:C.text,lineHeight:1.8,whiteSpace:"pre-wrap",fontFamily:"inherit",margin:"0 0 14px 0",background:"rgba(234,179,8,0.06)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:12,padding:"12px 14px"}}>{PREPLAN_RULES}</pre>
            <div style={{fontSize:13,color:C.textSec,lineHeight:1.6,marginBottom:20}}>
              Ao confirmar, você concorda com as regras acima e será direcionado para preencher as informações do caso — etapa obrigatória para o pré-planejamento.
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setShowPreplanConfirm(false)} style={{flex:1,padding:"11px 0",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:13,cursor:"pointer"}}>
                Voltar
              </button>
              <button onClick={()=>{setShowPreplanConfirm(false);set("preplan","sim");setScreen(7);}} style={{flex:1,padding:"11px 0",background:"rgba(234,179,8,0.15)",border:"1px solid rgba(234,179,8,0.4)",borderRadius:12,color:"#FCD34D",fontSize:13,fontWeight:700,cursor:"pointer"}}>
                Entendido — confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── WHATSAPP CONSENT POPUP ── */}
      {showWhatsappPopup&&(
        <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.88)",zIndex:80,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:`1px solid ${whatsappPopupStep==="recusa"?"rgba(239,68,68,0.35)":"rgba(34,197,94,0.35)"}`,borderRadius:14,padding:24,maxWidth:500,width:"100%",maxHeight:"92vh",overflowY:"auto",transition:"border-color .3s"}}>

            {/* ── TELA PRINCIPAL: benefícios + termo ── */}
            {whatsappPopupStep==="main"&&(<>
              {/* Ícone + título */}
              <div style={{display:"flex",justifyContent:"center",marginBottom:10}}>
                <div style={{width:52,height:52,borderRadius:26,background:"rgba(34,197,94,0.12)",border:"1px solid rgba(34,197,94,0.3)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" fill="#22c55e"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.978-1.306A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" stroke="#22c55e" strokeWidth="1.5" fill="none"/></svg>
                </div>
              </div>
              <div style={{fontSize:17,fontWeight:800,marginBottom:3,textAlign:"center"}}>Fique sempre por dentro!</div>
              <div style={{fontSize:13,color:C.textSec,textAlign:"center",marginBottom:16,lineHeight:1.5}}>Autorize o WhatsApp e aproveite todos os benefícios exclusivos da D-CAD</div>

              {/* Bloco de benefícios em destaque */}
              <div style={{background:"linear-gradient(135deg,rgba(34,197,94,0.1) 0%,rgba(34,197,94,0.04) 100%)",border:"1px solid rgba(34,197,94,0.3)",borderRadius:12,padding:"14px 16px",marginBottom:14}}>
                <div style={{fontSize:11,fontWeight:700,color:"#22c55e",letterSpacing:1,marginBottom:10}}>O QUE VOCÊ RECEBE</div>
                {[
                  {icon:"📋",title:"Status em tempo real",desc:"Atualizações automáticas do seu pedido — receba quando entra em produção, quando está pronto e quando sai para entrega"},
                  {icon:"🚀",title:"Novidades e lançamentos",desc:"Seja o primeiro a saber sobre novos serviços, tecnologias e recursos disponíveis na D-CAD"},
                  {icon:"💰",title:"Promoções exclusivas",desc:"Ofertas e condições especiais enviadas diretamente para você antes de qualquer divulgação"},
                  {icon:"📚",title:"Conteúdo educativo",desc:"Dicas clínicas, tutoriais de odontologia digital e materiais técnicos para aprimorar seus resultados"},
                ].map((b,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:i<3?10:0}}>
                    <span style={{fontSize:18,lineHeight:1,flexShrink:0,marginTop:1}}>{b.icon}</span>
                    <div>
                      <div style={{fontSize:12,fontWeight:700,color:"#fff",marginBottom:2}}>{b.title}</div>
                      <div style={{fontSize:11,color:C.textSec,lineHeight:1.5}}>{b.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Termo LGPD colapsado */}
              <div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",marginBottom:12,fontSize:11,color:C.textSec,lineHeight:1.7}}>
                <div style={{fontWeight:700,color:C.text,marginBottom:6,fontSize:11,letterSpacing:.5}}>TERMO DE AUTORIZAÇÃO — LGPD ({TERMO_WHATSAPP_VERSAO})</div>
                <p style={{margin:"0 0 6px"}}><b style={{color:C.text}}>Controladora:</b> D-CAD Dental Digital Solutions — São Luís/MA — dcadsolutions@gmail.com</p>
                <p style={{margin:"0 0 6px"}}><b style={{color:C.text}}>Base legal:</b> consentimento livre, informado e inequívoco (LGPD Art. 7º I e Art. 8º; CDC Art. 6º III; Marco Civil da Internet Lei 12.965/2014).</p>
                <p style={{margin:"0 0 6px"}}><b style={{color:C.text}}>Dados utilizados:</b> número de celular — exclusivamente para as comunicações descritas acima, por plataformas operadas pela D-CAD. Não compartilhado com terceiros.</p>
                <p style={{margin:"0"}}><b style={{color:C.text}}>Revogação:</b> a qualquer momento, sem ônus, via dcadsolutions@gmail.com (LGPD Art. 8º §5º). Ao aceitar, data/hora e versão do termo serão registradas como prova do consentimento.</p>
              </div>

              {/* Botões */}
              <div style={{display:"flex",gap:10}}>
                <button type="button"
                  onClick={()=>setWhatsappPopupStep("recusa")}
                  style={{flex:1,padding:"11px 0",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:10,color:C.textSec,fontSize:13,cursor:"pointer"}}>
                  Recusar
                </button>
                <button type="button"
                  onClick={()=>{setShowWhatsappPopup(false);setWhatsappPopupStep("main");setRegForm(f=>({...f,aceitaWhatsapp:true,temWhatsapp:true}));}}
                  style={{flex:2,padding:"11px 0",background:"rgba(34,197,94,0.18)",border:"1px solid rgba(34,197,94,0.55)",borderRadius:10,color:"#22c55e",fontSize:13,fontWeight:700,cursor:"pointer"}}>
                  ✓ Autorizar comunicações
                </button>
              </div>
            </>)}

            {/* ── TELA DE CONFIRMAÇÃO DE RECUSA ── */}
            {whatsappPopupStep==="recusa"&&(<>
              <div style={{display:"flex",justifyContent:"center",marginBottom:10}}>
                <div style={{width:52,height:52,borderRadius:26,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>😕</div>
              </div>
              <div style={{fontSize:16,fontWeight:800,marginBottom:4,textAlign:"center"}}>Tem certeza?</div>
              <div style={{fontSize:13,color:C.textSec,textAlign:"center",marginBottom:16,lineHeight:1.5}}>Ao recusar, você <b style={{color:"#f87171"}}>não receberá</b> pelo WhatsApp:</div>

              {/* O que o cliente perde */}
              <div style={{background:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:12,padding:"12px 16px",marginBottom:16}}>
                {[
                  "📋 Atualizações automáticas do status dos seus pedidos (produção, pronto, entregue)",
                  "🚀 Avisos sobre novos serviços e lançamentos da D-CAD",
                  "💰 Promoções e condições especiais exclusivas para clientes",
                  "📚 Materiais educativos e dicas de odontologia digital",
                  "⚡ Comunicados urgentes sobre seus casos em andamento",
                ].map((item,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:i<4?8:0,fontSize:12,color:C.textSec,lineHeight:1.5}}>
                    <span style={{flexShrink:0}}>{item.split(" ")[0]}</span>
                    <span>{item.split(" ").slice(1).join(" ")}</span>
                  </div>
                ))}
              </div>

              <div style={{fontSize:12,color:C.textSec,textAlign:"center",marginBottom:16,lineHeight:1.6,padding:"0 4px"}}>
                Você pode alterar essa preferência a qualquer momento no seu perfil.
              </div>

              {/* Botões */}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                <button type="button"
                  onClick={()=>{setShowWhatsappPopup(false);setWhatsappPopupStep("main");setRegForm(f=>({...f,aceitaWhatsapp:true,temWhatsapp:true}));}}
                  style={{width:"100%",padding:"13px 0",background:"rgba(34,197,94,0.18)",border:"1px solid rgba(34,197,94,0.55)",borderRadius:10,color:"#22c55e",fontSize:14,fontWeight:700,cursor:"pointer"}}>
                  ✓ Mudei de ideia — autorizar comunicações
                </button>
                <button type="button"
                  onClick={()=>{setShowWhatsappPopup(false);setWhatsappPopupStep("main");setRegForm(f=>({...f,aceitaWhatsapp:false}));}}
                  style={{width:"100%",padding:"11px 0",background:"transparent",border:`1px solid ${C.border}`,borderRadius:10,color:C.textSec,fontSize:12,cursor:"pointer"}}>
                  Confirmar recusa — não quero receber comunicações
                </button>
              </div>
            </>)}

          </div>
        </div>
      )}

      {/* ── MODALS ── */}
      {(showRules||videoModal)&&(
        <div onClick={()=>{setShowRules(false);setVideoModal(null);}} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.82)",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          {showRules&&(
            <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:24,maxWidth:500,width:"100%",maxHeight:"70vh",overflowY:"auto"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <span style={{fontSize:15,fontWeight:800}}>Regras do Pré-planejamento</span>
                <button onClick={()=>setShowRules(false)} style={{background:"none",border:"none",color:C.textSec,fontSize:22,cursor:"pointer",padding:0,lineHeight:1}}>×</button>
              </div>
              <pre style={{fontSize:13,color:C.text,lineHeight:1.8,whiteSpace:"pre-wrap",fontFamily:"inherit",margin:0}}>{PREPLAN_RULES}</pre>
              <button onClick={()=>setShowRules(false)} style={{marginTop:16,width:"100%",padding:11,background:C.red,border:"none",borderRadius:12,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>Fechar</button>
            </div>
          )}
          {videoModal&&(
            <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,width:"100%",maxWidth:520,overflow:"hidden"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",borderBottom:`1px solid ${C.border}`}}>
                <div><div style={{fontWeight:800,fontSize:14}}>{videoModal.title}</div><div style={{fontSize:13,color:C.textSec}}>Vídeo explicativo</div></div>
                <button onClick={()=>setVideoModal(null)} style={{background:"none",border:"none",color:C.textSec,fontSize:22,cursor:"pointer",padding:0}}>×</button>
              </div>
              <div style={{padding:"32px 20px",textAlign:"center"}}>
                <div style={{fontSize:38,marginBottom:10}}></div>
                <div style={{fontWeight:700,fontSize:15,marginBottom:8}}>Vídeo em breve</div>
                <div style={{fontSize:13,color:C.textSec,lineHeight:1.6}}>O vídeo explicativo deste serviço está sendo produzido.</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MODAL DE PERFIL ── */}
      {showProfileModal&&dentist&&(
        <div onClick={e=>{if(e.target===e.currentTarget){closeProfileModal();}}} style={{position:"fixed",inset:0,zIndex:300,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",padding:"16px"}}>
          <div style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:20,width:"100%",maxWidth:480,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(0,0,0,0.6)"}}>
            {/* Header do modal */}
            <div style={{padding:"20px 20px 0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div>
                <h2 style={{margin:0,fontSize:18,fontWeight:700,color:C.text}}>Meu Perfil</h2>
                <p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>{dentist.email}</p>
              </div>
              <button onClick={closeProfileModal}
                style={{background:"none",border:`1px solid ${C.border}`,color:C.textSec,fontSize:18,width:32,height:32,borderRadius:8,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1}}>✕</button>
            </div>

            {/* Avatar / Foto */}
            <div style={{padding:"20px 20px 0",display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
              <div style={{width:80,height:80,borderRadius:"50%",border:`3px solid ${C.red}`,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",background:C.dark3,fontSize:28,fontWeight:700,color:C.red,flexShrink:0}}>
                {avatarUrl?<img src={avatarUrl} alt="foto de perfil" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:dentist.nome.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}
              </div>
              {/* Webcam preview */}
              {showWebcam&&(
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,width:"100%"}}>
                  <video ref={webcamVideoRef} autoPlay playsInline muted style={{width:"100%",maxWidth:320,borderRadius:12,border:`1px solid ${C.border}`,background:"#000"}}/>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={async()=>{
                      const video=webcamVideoRef.current;
                      if(!video)return;
                      const canvas=document.createElement("canvas");
                      canvas.width=video.videoWidth;canvas.height=video.videoHeight;
                      canvas.getContext("2d").drawImage(video,0,0);
                      canvas.toBlob(async(blob)=>{
                        if(!blob)return;
                        const sb=window._sb||(await import("../lib/supabase").then(m=>m.supabase));
                        const ext="jpg";
                        const fileName=`avatar_${dentist.email.replace(/[^a-z0-9]/gi,"_")}_${Date.now()}.${ext}`;
                        const {data:up,error:upErr}=await sb.storage.from("avatars").upload(fileName,blob,{contentType:"image/jpeg",upsert:true});
                        if(!upErr){
                          const {data:{publicUrl}}=sb.storage.from("avatars").getPublicUrl(fileName);
                          setAvatarUrl(publicUrl);
                          setDentist(function(d){return{...d,avatar_url:publicUrl};});
                          await sb.from("dcad_clientes").update({avatar_url:publicUrl}).eq("email",dentist.email);
                          setToast("📸 Foto capturada e salva!");
                        } else {
                          setToast("Erro ao salvar foto: "+upErr.message);
                        }
                        if(webcamStreamRef.current){webcamStreamRef.current.getTracks().forEach(function(t){t.stop();});webcamStreamRef.current=null;}
                        setShowWebcam(false);
                      },"image/jpeg",0.85);
                    }} style={{...btnStyle(C.red),padding:"8px 18px",fontSize:13}}>📸 Capturar foto</button>
                    <button onClick={()=>{if(webcamStreamRef.current){webcamStreamRef.current.getTracks().forEach(function(t){t.stop();});webcamStreamRef.current=null;}setShowWebcam(false);}}
                      style={{background:"none",border:`1px solid ${C.border}`,color:C.textSec,padding:"8px 14px",borderRadius:10,fontSize:13,cursor:"pointer"}}>Cancelar</button>
                  </div>
                </div>
              )}
              {!showWebcam&&(
                <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center"}}>
                  {/* Upload de arquivo */}
                  <label style={{display:"flex",alignItems:"center",gap:6,background:C.dark3,border:`1px solid ${C.border}`,color:C.textSec,padding:"7px 14px",borderRadius:10,fontSize:12,cursor:"pointer",fontWeight:600}}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    Carregar foto
                    <input type="file" accept="image/*" style={{display:"none"}} onChange={async e=>{
                      const file=e.target.files?.[0];if(!file)return;
                      const reader=new FileReader();
                      reader.onload=async ev=>{
                        const dataUrl=ev.target.result;
                        // Upload Supabase Storage
                        try{
                          const sb=(await import("../lib/supabase")).supabase;
                          const ext=file.name.split(".").pop()||"jpg";
                          const fileName=`avatar_${dentist.email.replace(/[^a-z0-9]/gi,"_")}_${Date.now()}.${ext}`;
                          const {error:upErr}=await sb.storage.from("avatars").upload(fileName,file,{contentType:file.type,upsert:true});
                          if(!upErr){
                            const {data:{publicUrl}}=sb.storage.from("avatars").getPublicUrl(fileName);
                            setAvatarUrl(publicUrl);
                            setDentist(function(d){return{...d,avatar_url:publicUrl};});
                            await sb.from("dcad_clientes").update({avatar_url:publicUrl}).eq("email",dentist.email);
                            setToast("📸 Foto atualizada e salva!");
                          } else {
                            setToast("Erro ao salvar foto: "+upErr.message);
                          }
                        }catch(err){setToast("Erro ao salvar foto: "+(err.message||"tente novamente"));}
                      };
                      reader.readAsDataURL(file);
                    }}/>
                  </label>
                  {/* Webcam / câmera */}
                  <button onClick={async()=>{
                    try{
                      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
                      webcamStreamRef.current=stream;
                      setShowWebcam(true);
                      setTimeout(()=>{if(webcamVideoRef.current)webcamVideoRef.current.srcObject=stream;},100);
                    }catch{setToast("Câmera não disponível neste dispositivo/browser.");}
                  }} style={{display:"flex",alignItems:"center",gap:6,background:C.dark3,border:`1px solid ${C.border}`,color:C.textSec,padding:"7px 14px",borderRadius:10,fontSize:12,cursor:"pointer",fontWeight:600}}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                    {typeof window!=="undefined"&&/Mobi|Android/i.test(navigator.userAgent)?"Câmera":"Webcam"}
                  </button>
                  {avatarUrl&&<button onClick={async()=>{
                    setAvatarUrl(null);
                    setDentist(function(d){return{...d,avatar_url:""};});
                    try{const sb=supabaseBrowser();await sb.from("dcad_clientes").update({avatar_url:null}).eq("email",dentist.email);}catch{}
                    setToast("Foto removida.");
                  }} style={{background:"none",border:`1px solid rgba(229,34,41,0.3)`,color:C.red,padding:"7px 14px",borderRadius:10,fontSize:12,cursor:"pointer"}}>Remover</button>}
                </div>
              )}
            </div>

            {/* Dados pessoais */}
            <div style={{padding:"20px 20px"}}>
              <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:1.2,marginBottom:12}}>DADOS PESSOAIS</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <div>
                  <label style={{fontSize:12,color:C.textSec,marginBottom:4,display:"block"}}>Nome completo *</label>
                  <input value={profileForm.nome} onChange={function(e){setProfileForm(function(p){return{...p,nome:e.target.value};});}}
                    placeholder="Dr. Nome Sobrenome"
                    style={{width:"100%",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"}}/>
                </div>
                <div>
                  <label style={{fontSize:12,color:C.textSec,marginBottom:4,display:"block"}}>CRO *</label>
                  <div style={{display:"flex",gap:8}}>
                    <div style={{flex:"0 0 90px"}}>
                      <select value={profileForm.croUf} onChange={function(e){setProfileForm(function(p){return{...p,croUf:e.target.value};});}}
                        style={{width:"100%",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 10px",color:profileForm.croUf?C.text:C.textSec,fontSize:14,outline:"none",boxSizing:"border-box",appearance:"none",textAlign:"center"}}>
                        <option value="">UF</option>
                        {["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"].map(function(uf){return <option key={uf} value={uf}>{uf}</option>;})}
                      </select>
                    </div>
                    <input value={profileForm.croNum} onChange={function(e){setProfileForm(function(p){return{...p,croNum:e.target.value};});}}
                      placeholder="Número"
                      style={{flex:1,background:C.dark3,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"}}/>
                  </div>
                </div>
                {[
                  {label:"Telefone / Celular",key:"celular",placeholder:"(00) 00000-0000"},
                  {label:"Nome da clínica",key:"clinica",placeholder:"Clínica Dental"},
                ].map(function(f){return(
                  <div key={f.key}>
                    <label style={{fontSize:12,color:C.textSec,marginBottom:4,display:"block"}}>{f.label}</label>
                    <input value={profileForm[f.key]} onChange={function(e){setProfileForm(function(p){return{...p,[f.key]:e.target.value};});}}
                      placeholder={f.placeholder}
                      style={{width:"100%",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"}}/>
                  </div>
                );})}
                <div>
                  <label style={{fontSize:12,color:C.textSec,marginBottom:4,display:"block"}}>Especialidade</label>
                  <select value={profileForm.especialidade} onChange={e=>setProfileForm(p=>({...p,especialidade:e.target.value}))}
                    style={{width:"100%",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",color:profileForm.especialidade?C.text:C.textSec,fontSize:14,outline:"none",boxSizing:"border-box",appearance:"none"}}>
                    <option value="">Selecionar especialidade</option>
                    {SPECIALTIES_LIST.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Mensagem de sucesso inline */}
              {profileSaved&&(
                <div style={{marginTop:14,background:"rgba(34,197,94,0.1)",border:"1px solid rgba(34,197,94,0.3)",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:8}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  <span style={{color:"#22c55e",fontSize:13,fontWeight:600}}>Alterações salvas com sucesso!</span>
                </div>
              )}

              {/* Botão salvar */}
              <button disabled={profileSaving||!profileForm.nome.trim()||!profileForm.croNum.trim()||!profileForm.croUf} onClick={async function(){
                setProfileSaving(true);
                setProfileSaved(false);
                try{
                  var croFull=profileForm.croUf+"-"+profileForm.croNum.trim();
                  const sb=supabaseBrowser();
                  const {error:saveErr}=await sb.from("dcad_clientes").update({
                    nome:profileForm.nome.trim(),
                    cro:croFull,
                    especialidade:profileForm.especialidade||null,
                    nome_clinica:profileForm.clinica.trim()||null,
                    celular:profileForm.celular.trim()||null,
                  }).eq("email",dentist.email);
                  if(saveErr){setToast("Erro ao salvar: "+saveErr.message);}
                  else{
                    setDentist(function(d){return{...d,nome:profileForm.nome.trim(),cro:croFull,especialidade:profileForm.especialidade||"",clinica:profileForm.clinica.trim(),celular:profileForm.celular.trim()};});
                    setProfileSaved(true);
                  }
                }catch(e){setToast("Erro ao salvar: "+(e.message||"tente novamente"));}
                setProfileSaving(false);
              }} style={{...btnStyle(C.red),width:"100%",marginTop:12,padding:"12px",fontSize:14,opacity:(profileSaving||!profileForm.nome.trim()||!profileForm.croNum.trim()||!profileForm.croUf)?0.6:1}}>
                {profileSaving?"Salvando...":"Salvar alterações"}
              </button>

              {/* Link para dados de faturamento */}
              <button onClick={function(){setShowProfileModal(false);setScreen("profile");}}
                style={{width:"100%",marginTop:8,background:"none",border:`1px solid ${C.border}`,color:C.textSec,fontSize:13,padding:"10px",borderRadius:10,cursor:"pointer"}}>
                Dados de faturamento e entrega →
              </button>

              {/* Aceite das comunicações pelo WhatsApp (grava na hora, pelo servidor) */}
              <ConsentimentoWhatsapp tema="escuro"/>
            </div>
          </div>
        </div>
      )}

      {/* ── AVISO DE INATIVIDADE ── */}
      {inactivityWarning&&dentist&&(
        <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",zIndex:9999,background:"#1a1a1a",border:"1px solid rgba(229,34,41,0.6)",borderRadius:14,padding:"14px 20px",display:"flex",alignItems:"center",gap:14,boxShadow:"0 8px 32px rgba(0,0,0,0.6)",maxWidth:360,width:"calc(100% - 32px)"}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E52229" strokeWidth="2" style={{flexShrink:0}}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div style={{flex:1}}>
            <div style={{color:"#fff",fontSize:13,fontWeight:600}}>Sessão expirando em 1 minuto</div>
            <div style={{color:"rgba(255,255,255,0.5)",fontSize:12,marginTop:2}}>Clique em qualquer lugar para continuar</div>
          </div>
          <button onClick={function(){resetInactivityTimer();}} style={{background:"rgba(229,34,41,0.15)",border:"1px solid rgba(229,34,41,0.4)",color:"#E52229",fontSize:12,fontWeight:700,padding:"6px 12px",borderRadius:8,cursor:"pointer",flexShrink:0}}>Continuar</button>
        </div>
      )}

      {/* ── TOAST ── */}
      {/* ── WHATSAPP FLOATING HELP BUTTON ── */}
      {dentist&&screen!=="auth"&&screen!=="dashboard"&&(
        <a href={`https://wa.me/5598985425982?text=${encodeURIComponent(`Olá! Sou ${dentist.nome} (${dentist.cro}). Preciso de ajuda com: ${specialty?specialty.name+' — ':''} ${service?service.name:''}`)}`}
          target="_blank" rel="noopener noreferrer"
          aria-label="Ajuda via WhatsApp"
          style={{position:"fixed",bottom:24,right:24,zIndex:150,width:48,height:48,borderRadius:16,background:"#22C55E",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 16px rgba(34,197,94,0.4)",textDecoration:"none",transition:"transform .2s"}}
          onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"}
          onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
          <MessageCircle size={22} color="#fff"/>
        </a>
      )}

      {undoService&&(
        <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",zIndex:200,background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 16px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 4px 24px rgba(0,0,0,0.5)",whiteSpace:"nowrap"}}>
          <Trash2 size={14} color={C.textSec}/>
          <span style={{fontSize:13,color:C.textSec}}>Serviço removido</span>
          <button onClick={()=>{setServices(s=>[...s,undoService.service]);clearTimeout(undoService.timer);setUndoService(null);}}
            style={{display:"flex",alignItems:"center",gap:5,background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.25)",borderRadius:8,padding:"5px 10px",color:C.textSec,fontSize:12,fontWeight:700,cursor:"pointer"}}>
            <Undo2 size={12}/> Desfazer
          </button>
          <button onClick={()=>{clearTimeout(undoService.timer);setUndoService(null);}} aria-label="Fechar" style={{background:"none",border:"none",color:C.textSec,cursor:"pointer",padding:2,display:"flex",alignItems:"center"}}>
            <XIcon size={14}/>
          </button>
        </div>
      )}
      {toast&&(
        <div role="alert" aria-live="polite" aria-atomic="true"
          onClick={()=>setToast("")}
          style={{position:"fixed",bottom:"max(24px,env(safe-area-inset-bottom,24px))",left:"50%",transform:"translateX(-50%)",background:C.dark3,border:`1px solid ${C.border2}`,color:C.text,padding:"12px 20px",borderRadius:12,fontSize:13,fontWeight:600,zIndex:100,cursor:"pointer",whiteSpace:"normal",width:"max-content",boxShadow:"0 4px 20px rgba(0,0,0,0.5)",maxWidth:"calc(100vw - 32px)",textAlign:"center"}}>
          {toast} <span aria-hidden="true" style={{opacity:.5,marginLeft:6}}>×</span>
        </div>
      )}

      {previa&&(
        <div role="status" style={{background:C.red,color:"#fff",textAlign:"center",fontSize:13,fontWeight:700,padding:"8px 16px"}}>
          MODO PRÉVIA — como o cliente verá este serviço. Nenhum pedido é criado.
        </div>
      )}
      {(screen==="previaCarregando"||screen==="previaErro")&&(
        <div style={{maxWidth:520,margin:"80px auto",padding:"0 16px",textAlign:"center",color:C.textSec,fontSize:15}}>
          {screen==="previaCarregando"?"Carregando a prévia…":"Não foi possível montar a prévia deste serviço. Volte ao Admin e tente de novo."}
        </div>
      )}

      {/* ── HEADER ── oculto na tela de auth (login/cadastro) pois ela tem seu próprio logo */}
      {screen!=="auth"&&(<div className="dc-head" style={{background:C.dark2,borderBottom:`1px solid ${C.border}`,padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:52,zIndex:10}}>
        <div className="dc-head-esq" style={{display:"flex",alignItems:"center",gap:8}}>
          <img src={DCAD_LOGO} alt="D-CAD Dental Digital Solutions" style={{height:28,width:"auto",display:"block"}}/>
          <span className="dc-head-portal" style={{fontWeight:600,fontSize:12,color:C.textSec,marginLeft:2}}>Portal</span>
          {/* Botão voltar ao dashboard — visível em qualquer tela exceto auth/dashboard/pending */}
          {dentist&&screen!=="auth"&&screen!=="dashboard"&&screen!=="pending"&&(
            <button onClick={()=>setScreen("dashboard")} aria-label="Voltar ao dashboard" title="Dashboard"
              style={{display:"flex",alignItems:"center",gap:5,background:"none",border:`1px solid ${C.border}`,color:C.textSec,fontSize:13,padding:"4px 10px",minHeight:32,borderRadius:8,cursor:"pointer",marginLeft:4,flexShrink:0}}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              <span className="dc-head-dash-txt">Dashboard</span>
            </button>
          )}
        </div>
        {dentist&&(
          <div className="dc-head-dir" style={{display:"flex",alignItems:"center",gap:8}}>
            {patient&&<span className="dc-head-pac" title={`Paciente: ${patient.nome}`} style={{fontSize:12,color:C.textSec}}><span className="dc-head-pac-rot">Paciente: </span><b style={{color:C.text}}>{patient.nome}</b></span>}
            {discount>0&&<span className="dc-head-desc" style={{fontSize:12,fontWeight:700,background:"rgba(34,197,94,0.15)",color:C.green,padding:"3px 9px",borderRadius:16}}>15% desconto</span>}
            <div style={{width:32,height:32,borderRadius:"50%",background:avatarUrl?"transparent":C.dark3,border:`2px solid ${C.red}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:C.red,padding:0,overflow:"hidden",flexShrink:0}}>
              {avatarUrl?<img src={avatarUrl} alt="avatar" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:dentist.nome.split(" ").map(function(w){return w[0];}).join("").slice(0,2).toUpperCase()}
            </div>
            <button onClick={function(){var croPartes=(dentist.cro||"").split("-");var croUf=croPartes.length>1?croPartes[0]:"";var croNum=croPartes.length>1?croPartes.slice(1).join("-"):croPartes[0];setProfileForm({nome:dentist.nome,croNum:croNum,croUf:croUf,especialidade:dentist.especialidade||"",clinica:dentist.clinica||"",celular:dentist.celular||""});setProfileSaved(false);setShowProfileModal(true);}}
              style={{background:"none",border:`1px solid ${C.border}`,color:C.textSec,fontSize:13,padding:"4px 10px",borderRadius:8,cursor:"pointer",fontWeight:600,flexShrink:0,minHeight:32}}>PERFIL</button>
            <button onClick={resetAll} style={{background:"rgba(229,34,41,0.1)",border:`1px solid ${C.red}`,color:C.red,fontSize:13,padding:"4px 10px",borderRadius:8,cursor:"pointer",fontWeight:600,flexShrink:0,minHeight:32}}>Sair</button>
          </div>
        )}
      </div>)}

      {/* ── EDITING BANNER ── */}
      {editingId&&(
        <div style={{background:"rgba(229,34,41,0.10)",borderBottom:"1px solid rgba(229,34,41,0.18)",padding:"7px 20px",display:"flex",alignItems:"center",gap:8,fontSize:12,color:C.textSec}}>
          <FileText size={14}/>
          <span>Modo de edição — reconfigure o serviço e avance até o final para salvar</span>
          <button onClick={()=>{
            // Restaura o serviço original no carrinho e cancela a edição
            if(editingOriginal){
              setServices(s=>[...s,editingOriginal]);
              setEditingOriginal(null);
            }
            setEditingId(null);
            setScreen("resumo");
          }} style={{marginLeft:"auto",background:"none",border:"none",color:C.textSec,fontSize:13,cursor:"pointer",textDecoration:"underline"}}>Cancelar edição</button>
        </div>
      )}

      {/* ── BREADCRUMB ── */}
      {dentist&&patient&&screen!=="auth"&&screen!=="patient"&&screen!=="pending"&&(
        <div style={{background:C.dark2,padding:"6px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:5,fontSize:13,color:C.textSec}}>
          <span style={{cursor:"pointer"}} onClick={()=>{setScreen("specialties");setSpecialty(null);setService(null);}}>Especialidades</span>
          {specialty&&<><span>›</span><span style={{cursor:"pointer"}} onClick={()=>{setScreen("services");setService(null);}}>{specialty.name}</span></>}
          {service&&<><span>›</span><span style={{color:C.text}}>{service.name}</span></>}
        </div>
      )}

      {/* ── WIZARD PROGRESS ── */}
      {stepNum>=0&&(
        <div style={{background:C.dark2,padding:"8px 20px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
            <div style={{flex:1,height:3,background:C.dark3,borderRadius:8,overflow:"hidden"}}>
              <div style={{height:"100%",width:(stepNum/(WIZARD_STEPS.length-1)*100)+"%",background:C.red,transition:"width .4s ease"}}/>
            </div>
            <span style={{fontSize:13,color:C.textSec,whiteSpace:"nowrap",fontWeight:600,flexShrink:0}}>
              {stepNum+1}/{WIZARD_STEPS.length}
            </span>
          </div>
          <div style={{display:"flex",gap:4,flexWrap:"wrap",justifyContent:"center"}}>
            {WIZARD_STEPS.map((l,i)=>(
              <span key={i} style={{fontSize:12,padding:"2px 8px",borderRadius:16,background:i===stepNum?C.red:i<stepNum?"rgba(229,34,41,0.15)":C.dark3,color:i===stepNum?"#fff":i<stepNum?C.red:C.textSec,fontWeight:i===stepNum?700:400,transition:"all .2s",cursor:i<stepNum?"pointer":"default"}}
                onClick={()=>{if(i<stepNum)setScreen(i);}}>{l}</span>
            ))}
          </div>
        </div>
      )}

      {/* ── PROFILE INCOMPLETE BANNER ── */}
      {dentist&&!profileComplete&&screen!=="auth"&&screen!=="profile"&&screen!=="pending"&&(
        <div style={{background:"rgba(234,179,8,0.12)",borderBottom:"1px solid rgba(234,179,8,0.3)",padding:"9px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:"#FCD34D"}}>
            <AlertTriangle size={14} color={C.yellow}/>
            <span><b>Cadastro incompleto.</b> Finalize seus dados de cobrança e entrega para poder concluir compras.</span>
          </div>
          <button onClick={()=>setScreen("profile")} style={{background:"rgba(234,179,8,0.2)",border:"1px solid rgba(234,179,8,0.4)",color:"#FCD34D",fontSize:13,fontWeight:700,padding:"5px 12px",borderRadius:8,cursor:"pointer",flexShrink:0,whiteSpace:"nowrap"}}>
            Completar agora →
          </button>
        </div>
      )}

      {/* ── LAYOUT: sidebar + main ── */}
      <div suppressHydrationWarning style={{display:"flex",alignItems:"flex-start",width:"100%"}}>

        {/* ── DESKTOP SIDEBAR ── */}
        {isDesktop&&dentist&&screen!=="auth"&&screen!=="dashboard"&&(patient||specialty||services.length>0)&&(
          <div style={{width:256,flexShrink:0,borderRight:`1px solid ${C.border}`,minHeight:"calc(100vh - 52px)",padding:"16px 14px",position:"sticky",top:52,overflowY:"auto",maxHeight:"calc(100vh - 52px)"}}>

            {/* Section title */}
            <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1.5,marginBottom:12}}>RESUMO DO CASO</div>

            {/* Step-by-step summary */}
            {[
              // Patient
              {icon:<User size={14}/>, label:"Paciente", value:patient?.nome, active:!!patient, action:()=>setScreen("patient"), actionLabel:"trocar"},
              // Specialty
              {icon:<SpecIcon id={specialty?.id||""} size={14}/>, label:"Especialidade", value:specialty?.name, active:!!specialty, action:specialty?()=>{setScreen("specialties");setSpecialty(null);setService(null);}:null, actionLabel:"trocar"},
              // Service type
              {icon:serviceType==="print"?<Printer size={14}/>:serviceType==="planOnly"?<Ruler size={14}/>:<Activity size={14}/>, label:"Tipo de serviço", value:serviceType==="print"?"Plan. + Impressão 3D":serviceType==="planOnly"?"Arquivo Digital (STL)":null, active:!!serviceType, action:serviceType&&specialty?()=>setScreen("serviceType"):null, actionLabel:"trocar"},
              // Service
              {icon:<ClipboardList size={14}/>, label:"Serviço", value:service?.name, active:!!service},
              // Pre-planning
              ...(A.preplan!==null?[{icon:<Search size={14}/>, label:"Pré-planejamento", value:A.preplan==="sim"?"Sim (R$ 150)":"Não", active:true}]:[]),
              // Arcada (protocolo)
              ...((service?.usesArch||(isGenerico&&service?.fluxo==="arch"))&&(A.arch?.sup||A.arch?.inf)?[{
                icon:<Activity size={14}/>, label:"Arcada",
                value:[A.arch.sup&&"Superior",A.arch.inf&&"Inferior"].filter(Boolean).join(" + "),
                active:true,
              }]:[]),
              // Tipo de caso (protocolo — ALL-ON)
              ...(service?.usesArch&&A.implantQty?[{
                icon:<Hash size={14}/>, label:"Tipo de caso",
                value:(()=>{
                  const labels={4:"ALL-ON-4",5:"ALL-ON-X",6:"ALL-ON-6"};
                  if(typeof A.implantQty==="object"){
                    const s=A.implantQty.sup?labels[A.implantQty.sup]:"—";
                    const i=A.implantQty.inf?labels[A.implantQty.inf]:"—";
                    return `Sup: ${s} · Inf: ${i}`;
                  }
                  return labels[A.implantQty]||`${A.implantQty} implantes`;
                })(),
                active:true,
              }]:[]),
              // Serviço complementar DSD 3D (protocolo)
              ...(service?.usesArch&&service?.id!=="stackable"?[{
                icon:<Sparkles size={14}/>, label:"Plan. Sorriso 3D",
                value:A.dsd3dAddon?`Sim (+${fmt(P.dsd3dProto)})`:"Não",
                active:true,
              }]:[]),
              // Dentes (guiada)
              ...(!service?.usesArch&&A.teeth?.length>0?[{
                icon:null, label:"Dente(s)",
                value:[...A.teeth].sort((a,b)=>a-b).join(", "),
                active:true,
              }]:[]),
              // Brand
              ...(A.brand?[{icon:<Tag size={14}/>, label:"Marca do Implante", value:A.brand, active:true}]:[]),
              // Kit
              ...(A.kit?[{icon:<Wrench size={14}/>, label:"Kit Cirúrgico", value:A.kit, active:true}]:[]),
              // Model
              ...(A.model||A.modelText?[{icon:<Ruler size={14}/>, label:"Modelo do Implante", value:A.model||A.modelText, active:true}]:[]),
              // Serviços adicionais (guiada — por dente)
              ...((A.comps?.captura?.length||A.comps?.adesiva?.length||A.comps?.cicatriz?.length)?[{
                icon:null, label:"Adicionais",
                value:[
                  A.comps.captura?.length&&`Prov. captura ×${A.comps.captura.length}`,
                  A.comps.adesiva?.length&&`Prov. adesiva ×${A.comps.adesiva.length}`,
                  A.comps.cicatriz?.length&&`Cicatrizador ×${A.comps.cicatriz.length}`,
                ].filter(Boolean).join(" · "),
                active:true,
              }]:[]),
              // Prótese protocolo provisória
              ...(A.comps?.proto_captura>0?[{
                icon:null, label:"Prótese prov.",
                value:`Para ${A.comps.proto_captura} arcada${A.comps.proto_captura>1?"s":""}`,
                active:true,
              }]:[]),
              // Arquivo preparado
              ...(serviceType==="planOnly"&&service?.planOnly?.offersSlicedFile?[{
                icon:<Printer size={14}/>, label:"Arquivo p/ impressão",
                value:A.slicedFile?`Sim (+${fmt(P.slicedFile)})`:"Não",
                active:true,
              }]:[]),
              // Urgência
              ...(A.urgency&&A.urgency!=="normal"?[{
                icon:<Zap size={14}/>, label:"Prazo",
                value:URGENCY_TIERS.find(u=>u.id===A.urgency)?.label||A.urgency,
                active:true,
              }]:[]),
              // Observations
              ...(A.observacoes?[{icon:<FileText size={14}/>, label:"Observações", value:A.observacoes.slice(0,30)+(A.observacoes.length>30?"...":""), active:true}]:[]),
              // Freight
              ...(freight?.method&&freight.method!=="none"?[{
                icon:<Package size={14}/>, label:"Frete",
                value:freight.method==="local"?"Entrega local (Grátis)":freight.method==="sedex"?`SEDEX${freight.value===0?" (Grátis)":` R$${freight.value?.toFixed(2)}`}`:`PAC R$${freight.value?.toFixed(2)}`,
                active:true,
              }]:[]),
            ].map((item,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:8,alignItems:"flex-start",opacity:item.active?1:0.4}}>
                <div style={{width:22,height:22,borderRadius:8,background:item.active?"rgba(229,34,41,0.1)":"rgba(255,255,255,0.04)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,flexShrink:0,marginTop:1}}>
                  {item.active?item.icon:"○"}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:4}}>
                    <span style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:.5,textTransform:"uppercase"}}>{item.label}</span>
                    {item.action&&<button onClick={item.action} style={{background:"none",border:"none",color:C.red,fontSize:13,cursor:"pointer",padding:0,flexShrink:0}}>{item.actionLabel}</button>}
                  </div>
                  {item.value&&<div style={{fontSize:13,fontWeight:600,color:C.text,lineHeight:1.3,wordBreak:"break-word",marginTop:1}}>{item.value}</div>}
                </div>
              </div>
            ))}

            {specialty&&service&&screen!=="resumo"&&screen!=="checkout"&&screen!=="auth"&&screen!=="dashboard"&&(
              <div style={{borderTop:`1px solid ${C.border}`,marginTop:8,paddingTop:10,marginBottom:4}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
                  <span style={{fontSize:12,color:C.textSec,fontWeight:700,letterSpacing:.5}}>SUBTOTAL</span>
                  <span style={{fontSize:15,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
                </div>
                {services.length>0&&(
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:12,color:C.textSec}}>+ {services.length} serviço{services.length>1?"s":""} no carrinho</span>
                    <span style={{fontSize:13,fontWeight:700,color:C.textSec}}>{fmt(totalAll)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Divider before cart */}
            {services.length>0&&(
              <div>
                <div style={{borderTop:`1px solid ${C.border}`,margin:"12px 0 10px"}}/>
                <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:8}}>CARRINHO ({services.length})</div>
                {services.map(sv=>(
                  <div key={sv.id} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px",marginBottom:5}}>
                    <div style={{fontWeight:700,fontSize:13,marginBottom:2,lineHeight:1.3}}>{sv.name}</div>
                    <div style={{fontSize:12,color:C.textSec}}>{sv.teeth?.join(", ")||"—"} · {sv.brand||"—"}</div>
                    <div style={{fontWeight:800,fontSize:13,color:C.red,marginTop:3}}>{fmt(sv.total)}</div>
                  </div>
                ))}
                <div style={{borderTop:`1px solid ${C.border}`,paddingTop:7,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:12,color:C.textSec}}>Total</span>
                  <span style={{fontSize:13,fontWeight:900,color:C.red}}>{fmt(totalAll)}</span>
                </div>
              </div>
            )}

            {/* Discount badge */}
            {discount>0&&(
              <div style={{background:"rgba(34,197,94,0.08)",border:"1px solid rgba(34,197,94,0.2)",borderRadius:8,padding:"7px 9px",fontSize:12,color:C.green,fontWeight:700,marginTop:10,textAlign:"center"}}>
                ✓ 15% desconto parceiro
              </div>
            )}

          </div>
        )}

        {/* ── MAIN CONTENT ── */}
        <div suppressHydrationWarning style={{flex:1,minWidth:0,opacity:screenVisible?1:0,transition:screenVisible?"opacity .18s ease-out":"none",willChange:"opacity"}}>
      <div suppressHydrationWarning style={W}>

        {/* ════════════════════════════════
            AUTH SCREEN
        ════════════════════════════════ */}
        {screen==="auth"&&(
          <div style={{maxWidth:460,margin:"0 auto",paddingTop:isDesktop?40:24}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",marginBottom:28}}>
              <img src={DCAD_LOGO} alt="D-CAD" style={{height:48,marginBottom:14,filter:"brightness(0) invert(1)"}} />
              <div style={{fontSize:22,fontWeight:800,marginBottom:4}}>PORTAL DO CLIENTE</div>
              <div style={{fontSize:13,color:C.textSec}}>Acesso exclusivo para dentistas cadastrados</div>
            </div>

            {/* Tabs */}
            <div style={{display:"flex",background:C.dark3,borderRadius:12,padding:3,marginBottom:20}}>
              {[["login","Entrar"],["reg","Criar conta"]].map(([t,l])=>(
                <button key={t} onClick={()=>setAuthTab(t)} style={{flex:1,padding:"9px 0",borderRadius:8,border:"none",background:authTab===t?C.dark2:"transparent",color:authTab===t?C.text:C.textSec,fontWeight:authTab===t?700:400,fontSize:13,cursor:"pointer",transition:"all .2s"}}>
                  {l}
                </button>
              ))}
            </div>

            {authTab==="login"&&!forgotPw&&(
              <div>
                <Field label="E-mail" type="email" value={loginForm.email} onChange={v=>setLoginForm(f=>({...f,email:v}))} placeholder="seu@email.com"/>
                <div style={{position:"relative"}}>
                  <Field label="Senha" type={showPass?"text":"password"} value={loginForm.senha} onChange={v=>setLoginForm(f=>({...f,senha:v}))} placeholder="••••••••"/>
                  <button type="button" onClick={()=>setShowPass(p=>!p)} aria-label={showPass?"Ocultar senha":"Mostrar senha"}
                    style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:C.textSec,cursor:"pointer",display:"flex",alignItems:"center",paddingTop:16}}>
                    {showPass?<EyeOff size={16}/>:<Eye size={16}/>}
                  </button>
                </div>
                <button onClick={async()=>{
                  if(!loginForm.email||!loginForm.senha){setToast("Preencha e-mail e senha.");return;}
                  setAuthBusy(true);setAuthError("");
                  const sb=supabaseBrowser();
                  const {data,error}=await sb.auth.signInWithPassword({email:loginForm.email.trim().toLowerCase(),password:loginForm.senha});
                  setAuthBusy(false);
                  if(error){
                    if(error.message.includes("Email not confirmed")){setAuthError("E-mail ainda não confirmado. Verifique sua caixa de entrada.");}
                    else{setAuthError("E-mail ou senha incorretos.");}
                    return;
                  }
                  if(!data.user?.email_confirmed_at){setAuthError("Confirme seu e-mail antes de acessar. Verifique sua caixa de entrada.");return;}
                  // Buscar dados do cliente no banco
                  const {data:cliente}=await sb.from("dcad_clientes").select("*").eq("email",data.user.email).maybeSingle();
                  if(cliente){
                    // tipo do banco → tipo do formulário (o desconto e os textos usam "clinica"/"dentista")
                    const tipoForm={radiologia:"clinica",dentista_clinica:"dentista"}[cliente.tipo_cliente]||cliente.tipo_cliente||"dentista";
                    const needsAdminApproval=["radiologia","clinica","cursos"].includes(cliente.tipo_cliente);
                    if(needsAdminApproval&&!cliente.ativo){
                      setDentist({nome:cliente.nome,cro:cliente.cro||"",clinica:cliente.nome_clinica||"",email:cliente.email,whatsapp:cliente.telefone||"",accountType:tipoForm,accountStatus:"pending",especialidade:cliente.especialidade||"",celular:cliente.celular||""});
                      setScreen("pending");return;
                    }
                    setDentist({nome:cliente.nome,cro:cliente.cro||"",clinica:cliente.nome_clinica||"",email:cliente.email,whatsapp:cliente.telefone||"",accountType:tipoForm,accountStatus:"active",especialidade:cliente.especialidade||"",celular:cliente.celular||"",avatar_url:cliente.avatar_url||"",cadastro_completo:!!cliente.cadastro_completo,_freshLoad:true});
                    setProfileComplete(!!cliente.cadastro_completo);
                    if(cliente.avatar_url)setAvatarUrl(cliente.avatar_url);
                    var croPartes2=(cliente.cro||"").split("-");var croUf2=croPartes2.length>1?croPartes2[0]:"";var croNum2=croPartes2.length>1?croPartes2.slice(1).join("-"):croPartes2[0];setProfileForm({nome:cliente.nome,croNum:croNum2,croUf:croUf2,especialidade:cliente.especialidade||"",clinica:cliente.nome_clinica||"",celular:cliente.celular||""});
                    // Restaurar dados de faturamento/entrega
                    var endL=cliente.endereco||{};var endEntL=cliente.endereco_entrega||{};
                    var sameAddrL=JSON.stringify(endL)===JSON.stringify(endEntL);
                    setProfile(function(p){return{...p,docType:cliente.tipo_pessoa==="juridica"?"cnpj":"cpf",cpf:cliente.cpf||"",cnpj:cliente.cnpj||"",razaoSocial:cliente.nome_fantasia||"",rua:endL.rua||"",numero:endL.numero||"",bairro:endL.bairro||"",complemento:endL.complemento||"",cidade:endL.cidade||"",estado:endL.estado||"",cep:endL.cep||"",entregaIgual:sameAddrL,entRua:endEntL.rua||"",entNumero:endEntL.numero||"",entBairro:endEntL.bairro||"",entComplemento:endEntL.complemento||"",entCidade:endEntL.cidade||"",entEstado:endEntL.estado||"",entCep:endEntL.cep||""};});
                    setScreen("dashboard");
                  } else {
                    setDentist({nome:data.user.email,cro:"",clinica:"",email:data.user.email,whatsapp:"",accountType:"dentista",accountStatus:"active"});
                    setScreen("dashboard");
                  }
                }} disabled={authBusy} style={{...btnStyle(C.red),opacity:authBusy?0.7:1}}>
                  {authBusy?"Entrando...":"Entrar"}
                </button>
                {authError&&<div style={{marginTop:10,padding:"10px 14px",background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.25)",borderRadius:10,fontSize:13,color:"#ff6b6b"}}>{authError}</div>}
                <div style={{textAlign:"center",marginTop:14}}>
                  <button onClick={()=>{setForgotPw(true);setForgotSent(false);setForgotEmail(loginForm.email||"");}}
                    style={{background:"none",border:"none",color:C.textSec,fontSize:12,cursor:"pointer",textDecoration:"underline",fontFamily:"inherit"}}>
                    Esqueci minha senha
                  </button>
                </div>
              </div>
            )}

            {/* ── RECUPERAÇÃO DE SENHA ── */}
            {authTab==="login"&&forgotPw&&(
              <div>
                <div style={{background:"rgba(229,34,41,0.06)",border:`1px solid rgba(229,34,41,0.18)`,borderRadius:12,padding:"16px",marginBottom:20}}>
                  <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>Recuperar senha</div>
                  <div style={{fontSize:12,color:C.textSec,lineHeight:1.5}}>Informe o e-mail cadastrado. Você receberá um link para redefinir sua senha.</div>
                </div>
                {!forgotSent?(
                  <div>
                    <Field label="E-mail cadastrado" type="email" value={forgotEmail} onChange={v=>setForgotEmail(v)} placeholder="seu@email.com"/>
                    <button onClick={async()=>{
                      if(!forgotEmail||!forgotEmail.includes("@")){setToast("Informe um e-mail válido.");return;}
                      setAuthBusy(true);
                      const sb=supabaseBrowser();
                      await sb.auth.resetPasswordForEmail(forgotEmail.trim().toLowerCase(),{redirectTo:`${window.location.origin}/`});
                      setAuthBusy(false);
                      setForgotSent(true);
                    }} disabled={authBusy} style={{...btnStyle(C.red),opacity:authBusy?0.7:1}}>
                      Enviar link de recuperação
                    </button>
                    <div style={{textAlign:"center",marginTop:12}}>
                      <button onClick={()=>setForgotPw(false)}
                        style={{background:"none",border:"none",color:C.textSec,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>
                        ← Voltar ao login
                      </button>
                    </div>
                  </div>
                ):(
                  <div style={{textAlign:"center",padding:"20px 0"}}>
                    <div style={{fontSize:36,marginBottom:12}}>✉️</div>
                    <div style={{fontSize:15,fontWeight:700,marginBottom:8}}>E-mail enviado!</div>
                    <div style={{fontSize:13,color:C.textSec,lineHeight:1.6,marginBottom:20}}>
                      Enviamos um link de recuperação para<br/>
                      <strong style={{color:C.text}}>{forgotEmail}</strong>.<br/>
                      Verifique sua caixa de entrada e spam.
                    </div>
                    <button onClick={()=>{setForgotPw(false);setForgotSent(false);}}
                      style={{background:"none",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 24px",color:C.textSec,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>
                      Voltar ao login
                    </button>
                  </div>
                )}
              </div>
            )}

            {authTab==="reg"&&(
              <div>
                {/* Tipo de conta */}
                <div style={{marginBottom:14}}>
                  <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:8,letterSpacing:.5}}>TIPO DE CONTA *</label>
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    {[
                      {v:"dentista",icon:<Stethoscope size={14}/>,label:"Dentista"},
                      {v:"clinica", icon:<Building2 size={16}/>,label:"Clínica Radiológica"},
                      {v:"cursos",  icon:<GraduationCap size={16}/>,label:"Cursos e Instituições"},
                    ].map(t=>(
                      <button key={t.v} onClick={()=>setRegForm(f=>({...f,tipo:t.v}))}
                        style={{display:"flex",alignItems:"center",gap:8,background:regForm.tipo===t.v?"rgba(229,34,41,0.08)":C.dark2,border:`1.5px solid ${regForm.tipo===t.v?C.red:C.border}`,borderRadius:12,padding:"11px 13px",cursor:"pointer",textAlign:"left",color:C.text}}>
                        <span style={{fontSize:18,flexShrink:0}}>{t.icon}</span>
                        <div style={{flex:1,fontSize:13,fontWeight:700,color:regForm.tipo===t.v?C.red:C.text}}>{t.label}</div>
                        <div style={{width:16,height:16,borderRadius:"50%",border:`2px solid ${regForm.tipo===t.v?C.red:C.border}`,background:regForm.tipo===t.v?C.red:"transparent",flexShrink:0}}/>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dados básicos */}
                <Field label="Nome completo *" value={regForm.nome} onChange={v=>setRegForm(f=>({...f,nome:v}))} placeholder="Dr. João da Silva"/>
                <Field label="CRO *" value={regForm.cro} onChange={v=>setRegForm(f=>({...f,cro:v}))} placeholder="CRO-MA 12345"/>
                <div style={{marginBottom:12}}>
                  <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>ESPECIALIDADE PRINCIPAL</label>
                  <select value={regForm.especialidade} onChange={e=>setRegForm(f=>({...f,especialidade:e.target.value}))}
                    style={{width:"100%",background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"11px 12px",color:regForm.especialidade?C.text:C.textSec,fontSize:13,outline:"none",boxSizing:"border-box"}}>
                    <option value="">Selecione...</option>
                    {SPECIALTIES_LIST.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <Field label="Nome da clínica / instituição" value={regForm.clinica} onChange={v=>setRegForm(f=>({...f,clinica:v}))} placeholder="Clínica XYZ Odontologia"/>
                <Field label="Celular *" value={regForm.celular} onChange={v=>setRegForm(f=>({...f,celular:v}))} placeholder="(98) 99999-9999"/>
                {/* Pergunta WhatsApp */}
                <div style={{marginBottom:14}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:.5,marginBottom:8}}>ESTE NÚMERO POSSUI WHATSAPP?</div>
                  <div style={{display:"flex",gap:8}}>
                    {[["sim","Sim"],["nao","Não"]].map(([v,l])=>(
                      <button key={v} type="button"
                        onClick={()=>{
                          const isSim=v==="sim";
                          setRegForm(f=>({...f,temWhatsapp:isSim,aceitaWhatsapp:isSim?f.aceitaWhatsapp:false}));
                          if(isSim&&!regForm.aceitaWhatsapp) setShowWhatsappPopup(true);
                        }}
                        style={{flex:1,padding:"9px 0",border:`1.5px solid ${(v==="sim"?regForm.temWhatsapp:!regForm.temWhatsapp)&&regForm.celular?"#22c55e":C.border}`,borderRadius:8,background:(v==="sim"?regForm.temWhatsapp:!regForm.temWhatsapp)&&regForm.celular?"rgba(34,197,94,0.08)":C.dark2,color:(v==="sim"?regForm.temWhatsapp:!regForm.temWhatsapp)&&regForm.celular?"#22c55e":C.textSec,fontWeight:(v==="sim"?regForm.temWhatsapp:!regForm.temWhatsapp)&&regForm.celular?700:400,fontSize:13,cursor:"pointer",transition:"all .2s"}}>
                        {l}
                      </button>
                    ))}
                  </div>
                  {regForm.temWhatsapp&&(
                    <div style={{marginTop:10,display:"flex",alignItems:"flex-start",gap:10,cursor:"pointer",padding:"10px 12px",background:"rgba(34,197,94,0.04)",border:`1px solid ${regForm.aceitaWhatsapp?"rgba(34,197,94,0.35)":C.border}`,borderRadius:8,transition:"all .2s"}}
                      onClick={()=>{ if(!regForm.aceitaWhatsapp){setShowWhatsappPopup(true);}else{setRegForm(f=>({...f,aceitaWhatsapp:false}));} }}>
                      <div style={{width:18,height:18,borderRadius:4,border:`2px solid ${regForm.aceitaWhatsapp?"#22c55e":C.border}`,background:regForm.aceitaWhatsapp?"#22c55e":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,transition:"all .2s"}}>
                        {regForm.aceitaWhatsapp&&<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                      </div>
                      <span style={{fontSize:11,color:regForm.aceitaWhatsapp?"#86efac":C.textSec,lineHeight:1.5}}>
                        Autorizo a D-CAD a incluir este número na lista de comunicações via WhatsApp, nos termos da LGPD (Lei 13.709/2018). {!regForm.aceitaWhatsapp&&<span style={{color:C.red,fontWeight:600}}>Clique para ver e aceitar o termo.</span>}
                        {regForm.aceitaWhatsapp&&<span style={{color:"#22c55e",fontWeight:600}}>✓ Termo aceito.</span>}
                      </span>
                    </div>
                  )}
                </div>
                <Field label="E-mail *" type="email" value={regForm.email} onChange={v=>setRegForm(f=>({...f,email:v}))} placeholder="seu@email.com"/>
                <Field label="Senha *" type="password" value={regForm.senha} onChange={v=>setRegForm(f=>({...f,senha:v}))} placeholder="Mínimo 8 caracteres"/>
                <Field label="Confirmar senha *" type="password" value={regForm.confirmaSenha} onChange={v=>setRegForm(f=>({...f,confirmaSenha:v}))} placeholder="Repita a senha"/>

                {/* Dados adicionais para Clínica Radiológica e Cursos */}
                {["clinica","cursos"].includes(regForm.tipo)&&(
                  <div>
                    <div style={{borderTop:`1px solid ${C.border}`,margin:"16px 0 14px",paddingTop:14}}>
                      <div style={{fontSize:13,fontWeight:700,color:C.yellow,letterSpacing:1,marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
                        <AlertTriangle size={12} style={{display:"inline",marginRight:4,verticalAlign:"middle"}}/> DADOS COMPLEMENTARES (obrigatórios para aprovação)
                      </div>

                      {/* CPF / CNPJ — Clínica e Cursos usam apenas CNPJ */}
                      <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:8,letterSpacing:.5}}>TIPO DE DOCUMENTO *</label>
                      {(regForm.tipo==="clinica"||regForm.tipo==="cursos")
                        ?<div style={{background:C.dark3,border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 13px",marginBottom:12,fontSize:13,color:C.textSec}}>
                            CNPJ <span style={{fontSize:13,color:C.textSec,fontWeight:400}}>— obrigatório para este tipo de conta</span>
                          </div>
                        :<div style={{display:"flex",gap:8,marginBottom:12}}>
                          {[["cpf","CPF"],["cnpj","CNPJ"]].map(([v,l])=>(
                            <button key={v} onClick={()=>setRegForm(f=>({...f,docType:v}))}
                              style={{flex:1,padding:"9px 0",border:`1.5px solid ${regForm.docType===v?C.red:C.border}`,borderRadius:8,background:regForm.docType===v?"rgba(229,34,41,0.08)":C.dark2,color:regForm.docType===v?C.red:C.textSec,fontWeight:regForm.docType===v?700:400,fontSize:13,cursor:"pointer"}}>
                              {l}
                            </button>
                          ))}
                        </div>
                      }
                      {(regForm.tipo==="clinica"||regForm.tipo==="cursos"||(regForm.docType==="cnpj"))
                        ?<div>
                          <Field label="CNPJ *" value={regForm.cnpj} onChange={v=>setRegForm(f=>({...f,cnpj:v}))} placeholder="00.000.000/0001-00"/>
                          <Field label="Razão Social *" value={regForm.razaoSocial} onChange={v=>setRegForm(f=>({...f,razaoSocial:v}))} placeholder="Nome conforme CNPJ"/>
                        </div>
                        :<Field label="CPF *" value={regForm.cpf} onChange={v=>setRegForm(f=>({...f,cpf:v}))} placeholder="000.000.000-00"/>
                      }

                      {/* Endereço de cobrança */}
                      <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:10,marginTop:4}}>ENDEREÇO DE COBRANÇA</div>
                      <div style={{marginBottom:12}}>
                        <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>CEP * <span style={{fontSize:12,color:C.textSec,fontWeight:400}}>— Preenchimento automático ao digitar</span></label>
                        <input value={regForm.cep}
                          onChange={e=>{
                            const v=e.target.value;
                            setRegForm(f=>({...f,cep:v}));
                            setCepTouched(t=>({...t,reg_billing:true}));
                            if(v.replace(/\D/g,"").length===8){
                              buscarCEP(v,(d)=>setRegForm(f=>({...f,rua:d.logradouro||f.rua,bairro:d.bairro||f.bairro,cidade:d.localidade||f.cidade,estado:d.uf||f.estado})),"reg_billing");
                            }
                          }}
                          placeholder="00000-000" maxLength={9}
                          style={{width:"100%",background:C.dark2,border:`1px solid ${regForm.cep?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
                        {cepLoading==="reg_billing"&&<div style={{fontSize:12,color:C.textSec,marginTop:4}}>Buscando CEP...</div>}
                        {cepTouched.reg_billing&&regForm.cep.replace(/\D/g,"").length<8&&regForm.cep.length>0&&<div style={{fontSize:12,color:"#F59E0B",marginTop:4}}>⚠ CEP incompleto — digite todos os 8 números</div>}
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 80px",gap:8}}>
                        <Field label="Rua / Avenida *" value={regForm.rua} onChange={v=>setRegForm(f=>({...f,rua:v}))} placeholder="Preenchido automaticamente"/>
                        <Field label="Número *" value={regForm.numero} onChange={v=>setRegForm(f=>({...f,numero:v}))} placeholder="444"/>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                        <Field label="Bairro *" value={regForm.bairro} onChange={v=>setRegForm(f=>({...f,bairro:v}))} placeholder="Preenchido automaticamente"/>
                        <Field label="Complemento" value={regForm.complemento} onChange={v=>setRegForm(f=>({...f,complemento:v}))} placeholder="Sala, apto..."/>
                        <Field label="Cidade *" value={regForm.cidade} onChange={v=>setRegForm(f=>({...f,cidade:v}))} placeholder="Preenchido automaticamente"/>
                        <div style={{marginBottom:12}}>
                          <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>ESTADO *</label>
                          <select value={regForm.estado} onChange={e=>setRegForm(f=>({...f,estado:e.target.value}))}
                            style={{width:"100%",background:C.dark2,border:`1px solid ${regForm.estado?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 12px",color:regForm.estado?C.text:C.textSec,fontSize:13,outline:"none",boxSizing:"border-box"}}>
                            <option value="">UF</option>
                            {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map(s=><option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>

                      {/* Endereço de entrega */}
                      <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:10,marginTop:4}}>ENDEREÇO DE ENTREGA</div>
                      <button onClick={()=>setRegForm(f=>({...f,entregaIgual:!f.entregaIgual}))}
                        style={{display:"flex",alignItems:"center",gap:8,background:"none",border:"none",cursor:"pointer",padding:"0 0 12px 0",color:C.text}}>
                        <div style={{width:18,height:18,borderRadius:8,background:regForm.entregaIgual?C.green:C.dark3,border:`1.5px solid ${regForm.entregaIgual?C.green:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:regForm.entregaIgual?"#111":"transparent",fontWeight:800,flexShrink:0}}>
                          {regForm.entregaIgual?"✓":""}
                        </div>
                        <span style={{fontSize:13}}>Mesmo endereço de cobrança</span>
                      </button>
                      {!regForm.entregaIgual&&(
                        <div>
                          <div style={{marginBottom:12}}>
                            <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>CEP * <span style={{fontSize:12,color:C.textSec,fontWeight:400}}>— Preenchimento automático ao digitar</span></label>
                            <input value={regForm.entCep}
                              onChange={e=>{
                                const v=e.target.value;
                                setRegForm(f=>({...f,entCep:v}));
                                setCepTouched(t=>({...t,reg_delivery:true}));
                                if(v.replace(/\D/g,"").length===8){
                                  buscarCEP(v,(d)=>setRegForm(f=>({...f,entRua:d.logradouro||f.entRua,entBairro:d.bairro||f.entBairro,entCidade:d.localidade||f.entCidade,entEstado:d.uf||f.entEstado})),"reg_delivery");
                                }
                              }}
                              placeholder="00000-000" maxLength={9}
                              style={{width:"100%",background:C.dark2,border:`1px solid ${regForm.entCep?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
                            {cepLoading==="reg_delivery"&&<div style={{fontSize:12,color:C.textSec,marginTop:4}}>Buscando CEP...</div>}
                            {cepTouched.reg_delivery&&regForm.entCep.replace(/\D/g,"").length<8&&regForm.entCep.length>0&&<div style={{fontSize:12,color:"#F59E0B",marginTop:4}}>⚠ CEP incompleto — digite todos os 8 números</div>}
                          </div>
                          <div style={{display:"grid",gridTemplateColumns:"1fr 80px",gap:8}}>
                            <Field label="Rua *" value={regForm.entRua} onChange={v=>setRegForm(f=>({...f,entRua:v}))} placeholder="Preenchido automaticamente"/>
                            <Field label="Número *" value={regForm.entNumero} onChange={v=>setRegForm(f=>({...f,entNumero:v}))} placeholder="100"/>
                          </div>
                          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                            <Field label="Bairro *" value={regForm.entBairro} onChange={v=>setRegForm(f=>({...f,entBairro:v}))} placeholder="Preenchido automaticamente"/>
                            <Field label="Complemento" value={regForm.entComplemento} onChange={v=>setRegForm(f=>({...f,entComplemento:v}))} placeholder="Sala, apto..."/>
                            <Field label="Cidade *" value={regForm.entCidade} onChange={v=>setRegForm(f=>({...f,entCidade:v}))} placeholder="Preenchido automaticamente"/>
                            <div style={{marginBottom:12}}>
                              <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>ESTADO *</label>
                              <select value={regForm.entEstado} onChange={e=>setRegForm(f=>({...f,entEstado:e.target.value}))}
                                style={{width:"100%",background:C.dark2,border:`1px solid ${regForm.entEstado?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 12px",color:regForm.entEstado?C.text:C.textSec,fontSize:13,outline:"none",boxSizing:"border-box"}}>
                                <option value="">UF</option>
                                {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map(s=><option key={s} value={s}>{s}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
                )}

                <button onClick={async()=>{
                  if(!regForm.nome||!regForm.cro||!regForm.celular||!regForm.email||!regForm.senha){setToast("Preencha todos os campos obrigatórios.");return;}
                  if(regForm.senha!==regForm.confirmaSenha){setToast("As senhas não coincidem.");return;}
                  if(regForm.senha.length<8){setToast("A senha deve ter no mínimo 8 caracteres.");return;}
                  const needsApproval=["clinica","cursos"].includes(regForm.tipo);
                  if(needsApproval){
                    const doc=regForm.cnpj;
                    const razao=!regForm.razaoSocial;
                    const addr=!regForm.rua||!regForm.numero||!regForm.bairro||!regForm.cidade||!regForm.estado||!regForm.cep;
                    const ent=!regForm.entregaIgual&&(!regForm.entRua||!regForm.entNumero||!regForm.entCidade||!regForm.entEstado||!regForm.entCep);
                    if(!doc||razao||addr||ent){setToast("Preencha todos os campos obrigatórios para aprovação.");return;}
                  }
                  setAuthBusy(true);setAuthError("");
                  const sb=supabaseBrowser();
                  const {data,error}=await sb.auth.signUp({email:regForm.email.trim().toLowerCase(),password:regForm.senha});
                  if(error){setAuthBusy(false);setAuthError(error.message.includes("already registered")?"Este e-mail já está cadastrado. Faça login.":error.message);return;}
                  // Grava o cadastro (e o aceite do WhatsApp, com data, IP e versão do termo) no servidor:
                  // antes de confirmar o e-mail o navegador não tem sessão para gravar em dcad_clientes
                  const enderecoObj={rua:regForm.rua,numero:regForm.numero,bairro:regForm.bairro,complemento:regForm.complemento||"",cidade:regForm.cidade,estado:regForm.estado,cep:regForm.cep};
                  const endEntrega={rua:regForm.entRua,numero:regForm.entNumero,bairro:regForm.entBairro,complemento:regForm.entComplemento||"",cidade:regForm.entCidade,estado:regForm.entEstado,cep:regForm.entCep};
                  let cad;
                  try{
                    const r=await fetch("/api/cadastro",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
                      userId:data?.user?.id,email:regForm.email.trim().toLowerCase(),nome:regForm.nome,celular:regForm.celular,
                      tipo:regForm.tipo,cro:regForm.cro,especialidade:regForm.especialidade,clinica:regForm.clinica,
                      docType:regForm.docType,cnpj:regForm.cnpj,cpf:regForm.cpf,razaoSocial:regForm.razaoSocial,
                      endereco:enderecoObj,entregaIgual:regForm.entregaIgual,enderecoEntrega:endEntrega,
                      temWhatsapp:regForm.temWhatsapp,aceitaWhatsapp:regForm.aceitaWhatsapp,
                    })});
                    cad=await r.json().catch(()=>({error:"Não foi possível salvar o cadastro. Tente novamente."}));
                    if(!r.ok&&!cad.error)cad.error="Não foi possível salvar o cadastro. Tente novamente.";
                  }catch(e){cad={error:"Sem conexão. Verifique a internet e tente novamente."};}
                  if(cad.error){setAuthBusy(false);setAuthError(cad.error);return;}
                  setAuthBusy(false);
                  setDentist({nome:regForm.nome,cro:regForm.cro,clinica:regForm.clinica,email:regForm.email,accountType:regForm.tipo,accountStatus:needsApproval?"pending":"active"});
                  if(needsApproval){
                    setScreen("pending");
                  } else {
                    // Dentista: mostrar mensagem de confirmação de e-mail
                    setAuthError("");
                    setAuthTab("login");
                    setToast("Conta criada! Confirme seu e-mail antes de entrar.");
                  }
                }} disabled={authBusy} style={{...btnStyle(C.red),opacity:authBusy?0.7:1}}>
                  {["clinica","cursos"].includes(regForm.tipo)?"Criar conta e aguardar aprovação":"Criar conta e continuar"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════
            PENDING APPROVAL SCREEN
        ════════════════════════════════ */}
        {screen==="pending"&&(
          <div style={{maxWidth:480,margin:"0 auto",paddingTop:isDesktop?40:16,textAlign:"center"}}>
            <div style={{fontSize:52,marginBottom:16}}>⏳</div>
            <div style={{fontSize:20,fontWeight:800,marginBottom:8}}>Cadastro em análise</div>
            <div style={{fontSize:13,color:C.textSec,lineHeight:1.7,marginBottom:24}}>
              Seu cadastro como <b style={{color:C.text}}>{dentist?.accountType==="clinica"?"Clínica Radiológica":"Curso / Instituição"}</b> foi recebido e está aguardando aprovação da equipe D-CAD.<br/><br/>
              Você receberá uma confirmação por e-mail em até <b style={{color:C.text}}>48 horas úteis</b>.
            </div>

            <div style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:20,marginBottom:20,textAlign:"left"}}>
              <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:12}}>APÓS A APROVAÇÃO VOCÊ TERÁ ACESSO A:</div>
              {[
                ["$","Desconto fixo de 15% em todos os serviços"],
                ["◈","Plataforma completa de contratação de serviços"],
                ["","Portal de acompanhamento de pedidos"],
                ["◎","Histórico de casos e planejamentos"],
              ].map(([icon,txt],i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:i<3?`1px solid ${C.border}`:"none"}}>
                  <span style={{fontSize:16}}>{icon}</span>
                  <span style={{fontSize:13,color:C.textSec}}>{txt}</span>
                </div>
              ))}
            </div>

            <div style={{background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:12,padding:16,marginBottom:20,textAlign:"left",fontSize:13,color:C.textSec,lineHeight:1.6}}>
              Dúvidas? Fale com a equipe D-CAD:<br/>
              <b style={{color:C.text}}>WhatsApp: (98) 98542-5982</b>
            </div>

            <button onClick={resetAll} style={{background:"none",border:"none",color:C.textSec,fontSize:12,cursor:"pointer",textDecoration:"underline"}}>Voltar ao início</button>
          </div>
        )}

        {/* ════════════════════════════════
            PROFILE COMPLETION
        ════════════════════════════════ */}
        {screen==="profile"&&(
          <div style={{maxWidth:560,margin:"0 auto",paddingTop:isDesktop?32:8}}>
            <div style={{marginBottom:20}}>
              {!profileComplete&&(
                <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(234,179,8,0.12)",border:"1px solid rgba(234,179,8,0.3)",borderRadius:16,padding:"4px 12px",marginBottom:12}}>
                  <AlertTriangle size={12} color={C.yellow}/>
                  <span style={{fontSize:13,fontWeight:700,color:"#FCD34D"}}>Cadastro pendente</span>
                </div>
              )}
              <div style={{fontSize:20,fontWeight:800,marginBottom:4}}>{profileComplete?"Editar cadastro":"Complete seu cadastro"}</div>
              <div style={{fontSize:13,color:C.textSec,lineHeight:1.6}}>{profileComplete?"Seus dados de faturamento e entrega cadastrados. Você pode atualizá-los a qualquer momento.":"Necessário para emissão de nota fiscal e envio dos produtos. Você pode navegar livremente, mas precisará completar antes de finalizar qualquer compra."}</div>
            </div>

            {/* CPF / CNPJ */}
            <div style={{marginBottom:14}}>
              <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:8,letterSpacing:.5}}>TIPO DE DOCUMENTO</label>
              <div style={{display:"flex",gap:8,marginBottom:12}}>
                {[["cpf","CPF"],["cnpj","CNPJ"]].map(([v,l])=>(
                  <button key={v} onClick={()=>setProfile(p=>({...p,docType:v}))}
                    style={{flex:1,padding:"9px 0",border:`1.5px solid ${profile.docType===v?C.red:C.border}`,borderRadius:8,background:profile.docType===v?"rgba(229,34,41,0.08)":C.dark2,color:profile.docType===v?C.red:C.textSec,fontWeight:profile.docType===v?700:400,fontSize:13,cursor:"pointer"}}>
                    {l}
                  </button>
                ))}
              </div>
              {profile.docType==="cpf"&&(
                <Field label="CPF *" value={profile.cpf} onChange={v=>setProfile(p=>({...p,cpf:v}))} placeholder="000.000.000-00"/>
              )}
              {profile.docType==="cnpj"&&(<>
                <Field label="CNPJ *" value={profile.cnpj} onChange={v=>setProfile(p=>({...p,cnpj:v}))} placeholder="00.000.000/0001-00"/>
                <Field label="Razão Social *" value={profile.razaoSocial} onChange={v=>setProfile(p=>({...p,razaoSocial:v}))} placeholder="Nome da empresa conforme CNPJ"/>
              </>)}
            </div>

            {/* Endereço */}
            <div style={{padding:"12px 14px",background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:12,marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:12}}>ENDEREÇO DE COBRANÇA</div>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>CEP * <span style={{fontSize:12,color:C.textSec,fontWeight:400}}>— Preenchimento automático ao digitar</span></label>
                <input value={profile.cep}
                  onChange={e=>{
                    const v=e.target.value;
                    setProfile(p=>({...p,cep:v}));
                    setCepTouched(t=>({...t,prof_billing:true}));
                    if(v.replace(/\D/g,"").length===8){
                      buscarCEP(v,(d)=>setProfile(p=>({...p,rua:d.logradouro||p.rua,bairro:d.bairro||p.bairro,cidade:d.localidade||p.cidade,estado:d.uf||p.estado})),"prof_billing");
                    }
                  }}
                  placeholder="00000-000" maxLength={9}
                  style={{width:"100%",background:C.dark2,border:`1px solid ${profile.cep?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
                {cepLoading==="prof_billing"&&<div style={{fontSize:12,color:C.textSec,marginTop:4}}>Buscando CEP...</div>}
                {cepTouched.prof_billing&&profile.cep.replace(/\D/g,"").length<8&&profile.cep.length>0&&<div style={{fontSize:12,color:"#F59E0B",marginTop:4}}>⚠ CEP incompleto — digite todos os 8 números</div>}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 80px",gap:8,marginBottom:0}}>
                <Field label="Rua / Avenida *" value={profile.rua} onChange={v=>setProfile(p=>({...p,rua:v}))} placeholder="Preenchido automaticamente"/>
                <Field label="Número *" value={profile.numero} onChange={v=>setProfile(p=>({...p,numero:v}))} placeholder="Ex: 444"/>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <Field label="Bairro *" value={profile.bairro} onChange={v=>setProfile(p=>({...p,bairro:v}))} placeholder="Preenchido automaticamente"/>
                <Field label="Complemento" value={profile.complemento} onChange={v=>setProfile(p=>({...p,complemento:v}))} placeholder="Sala, apto..."/>
                <Field label="Cidade *" value={profile.cidade} onChange={v=>setProfile(p=>({...p,cidade:v}))} placeholder="Preenchido automaticamente"/>
                <div style={{marginBottom:12}}>
                  <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>ESTADO *</label>
                  <select value={profile.estado} onChange={e=>setProfile(p=>({...p,estado:e.target.value}))}
                    style={{width:"100%",background:C.dark2,border:`1px solid ${profile.estado?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 12px",color:profile.estado?C.text:C.textSec,fontSize:13,outline:"none",boxSizing:"border-box"}}>
                    <option value="">UF</option>
                    {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Endereço de entrega */}
            <div style={{padding:"12px 14px",background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:12,marginBottom:20}}>
              <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:12}}>ENDEREÇO DE ENTREGA</div>
              <button onClick={()=>setProfile(p=>({...p,entregaIgual:!p.entregaIgual}))}
                style={{display:"flex",alignItems:"center",gap:8,background:"none",border:"none",cursor:"pointer",padding:"0 0 12px 0",color:C.text}}>
                <div style={{width:18,height:18,borderRadius:8,background:profile.entregaIgual?C.green:C.dark3,border:`1.5px solid ${profile.entregaIgual?C.green:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:profile.entregaIgual?"#111":"transparent",fontWeight:800,flexShrink:0}}>
                  {profile.entregaIgual?"✓":""}
                </div>
                <span style={{fontSize:13}}>Mesmo endereço de cobrança</span>
              </button>
              {!profile.entregaIgual&&(
                <div>
                  <div style={{marginBottom:12}}>
                    <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>CEP * <span style={{fontSize:12,color:C.textSec,fontWeight:400}}>— Preenchimento automático ao digitar</span></label>
                    <input value={profile.entCep}
                      onChange={e=>{
                        const v=e.target.value;
                        setProfile(p=>({...p,entCep:v}));
                        setCepTouched(t=>({...t,prof_delivery:true}));
                        if(v.replace(/\D/g,"").length===8){
                          buscarCEP(v,(d)=>setProfile(p=>({...p,entRua:d.logradouro||p.entRua,entBairro:d.bairro||p.entBairro,entCidade:d.localidade||p.entCidade,entEstado:d.uf||p.entEstado})),"prof_delivery");
                        }
                      }}
                      placeholder="00000-000" maxLength={9}
                      style={{width:"100%",background:C.dark2,border:`1px solid ${profile.entCep?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
                    {cepLoading==="prof_delivery"&&<div style={{fontSize:12,color:C.textSec,marginTop:4}}>Buscando CEP...</div>}
                    {cepTouched.prof_delivery&&profile.entCep.replace(/\D/g,"").length<8&&profile.entCep.length>0&&<div style={{fontSize:12,color:"#F59E0B",marginTop:4}}>⚠ CEP incompleto — digite todos os 8 números</div>}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 80px",gap:8}}>
                    <Field label="Rua / Avenida *" value={profile.entRua} onChange={v=>setProfile(p=>({...p,entRua:v}))} placeholder="Preenchido automaticamente"/>
                    <Field label="Número *" value={profile.entNumero} onChange={v=>setProfile(p=>({...p,entNumero:v}))} placeholder="Ex: 100"/>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <Field label="Bairro *" value={profile.entBairro} onChange={v=>setProfile(p=>({...p,entBairro:v}))} placeholder="Preenchido automaticamente"/>
                    <Field label="Complemento" value={profile.entComplemento} onChange={v=>setProfile(p=>({...p,entComplemento:v}))} placeholder="Sala, apto..."/>
                    <Field label="Cidade *" value={profile.entCidade} onChange={v=>setProfile(p=>({...p,entCidade:v}))} placeholder="Preenchido automaticamente"/>
                    <div style={{marginBottom:12}}>
                      <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>ESTADO *</label>
                      <select value={profile.entEstado} onChange={e=>setProfile(p=>({...p,entEstado:e.target.value}))}
                        style={{width:"100%",background:C.dark2,border:`1px solid ${profile.entEstado?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 12px",color:profile.entEstado?C.text:C.textSec,fontSize:13,outline:"none",boxSizing:"border-box"}}>
                        <option value="">UF</option>
                        {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map(s=><option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Impressoras 3D ────────────────────────────────── */}
            {false&&<div style={{padding:"14px 16px",background:"rgba(13,148,136,0.06)",border:"1px solid rgba(13,148,136,0.25)",borderRadius:12,marginBottom:20}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:"#0D9488",letterSpacing:1}}>IMPRESSORAS 3D CADASTRADAS</div>
                  <div style={{fontSize:13,color:C.textSec,marginTop:2}}>Seus parâmetros são preenchidos automaticamente ao contratar Somente Planejamento.</div>
                </div>
                <button onClick={()=>{setPrinterForm({apelido:"",marca:"",modelo:"",resina_marca:"",resina_modelo:"",camada:"",exposicao:"",serviceTypes:[]});setPrinterModal("new");}}
                  style={{background:"rgba(13,148,136,0.15)",border:"1px solid rgba(13,148,136,0.35)",borderRadius:8,padding:"7px 12px",color:"#0D9488",fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",gap:5,whiteSpace:"nowrap"}}>
                  <Plus size={13}/> Nova
                </button>
              </div>
              {printers.length===0&&(
                <div style={{fontSize:12,color:C.textSec,textAlign:"center",padding:"12px 0"}}>Nenhuma impressora cadastrada ainda.</div>
              )}
              {printers.map((pr,i)=>(
                <div key={pr.id} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"11px 13px",marginBottom:8,display:"flex",alignItems:"flex-start",gap:8}}>
                  <Printer size={18} color="#0D9488" style={{flexShrink:0,marginTop:2}}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:700,fontSize:13}}>{pr.apelido||`${pr.marca} ${pr.modelo}`}</div>
                    <div style={{fontSize:13,color:C.textSec,marginTop:2}}>Resina: {pr.resina_marca} {pr.resina_modelo}</div>
                    <div style={{fontSize:13,color:C.textSec}}>Camada: {pr.camada}mm · Exposição: {pr.exposicao}s</div>
                    {pr.serviceTypes?.length>0&&<div style={{fontSize:12,color:"#0D9488",marginTop:3,fontWeight:600}}>Usada em: {pr.serviceTypes.join(", ")}</div>}
                  </div>
                  <div style={{display:"flex",gap:8,flexShrink:0}}>
                    <button onClick={()=>{setPrinterForm({...pr});setPrinterModal(pr);}}
                      style={{background:"rgba(229,34,41,0.10)",border:"1px solid rgba(229,34,41,0.25)",borderRadius:8,padding:"5px 10px",color:C.textSec,fontSize:13,cursor:"pointer",fontWeight:600}}>Editar</button>
                    <button onClick={()=>setPrinters(p=>p.filter((_,j)=>j!==i))}
                      style={{background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.2)",borderRadius:8,padding:"5px 8px",color:C.red,fontSize:13,cursor:"pointer"}}>
                      <Trash2 size={12}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>}

            <Btn onClick={async()=>{
              const doc=profile.docType==="cpf"?profile.cpf:profile.cnpj;
              const razao=profile.docType==="cnpj"&&!profile.razaoSocial;
              const addr=!profile.rua||!profile.numero||!profile.bairro||!profile.cidade||!profile.estado||!profile.cep;
              const ent=!profile.entregaIgual&&(!profile.entRua||!profile.entNumero||!profile.entCidade||!profile.entEstado||!profile.entCep);
              if(!doc||razao||addr||ent){setToast("Preencha todos os campos obrigatórios.");return;}
              const endFat={rua:profile.rua,numero:profile.numero,bairro:profile.bairro,complemento:profile.complemento||"",cidade:profile.cidade,estado:profile.estado,cep:profile.cep};
              const endEnt=profile.entregaIgual?endFat:{rua:profile.entRua,numero:profile.entNumero,bairro:profile.entBairro,complemento:profile.entComplemento||"",cidade:profile.entCidade,estado:profile.entEstado,cep:profile.entCep};
              try{
                const sb=supabaseBrowser();
                const updateData={
                  tipo_pessoa:profile.docType==="cnpj"?"juridica":"fisica",
                  cpf:profile.docType==="cpf"?profile.cpf:null,
                  cnpj:profile.docType==="cnpj"?profile.cnpj:null,
                  nome_fantasia:profile.docType==="cnpj"?(profile.razaoSocial||null):null,
                  endereco:endFat,
                  endereco_entrega:endEnt,
                  cadastro_completo:true,
                };
                const{error:saveErr}=await sb.from("dcad_clientes").update(updateData).eq("email",dentist.email);
                if(saveErr){setToast("Erro ao salvar: "+saveErr.message);return;}
              }catch(e){setToast("Erro ao salvar dados.");return;}
              setProfileComplete(true);
              setDentist(function(d){return d?{...d,cadastro_completo:true,ativo:true}:d;});
              setScreen("dashboard");
            }}>{profileComplete?"Salvar alterações →":"Salvar cadastro e continuar →"}</Btn>
            {dentist&&screen==="profile"&&services.length>0&&(
              <button onClick={()=>setScreen("resumo")} style={{width:"100%",marginTop:10,padding:"11px 0",background:"none",border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:13,cursor:"pointer"}}>
                Salvar e voltar ao pedido
              </button>
            )}
            <button onClick={()=>setScreen(dentist&&patient?"specialties":"patient")} style={{width:"100%",marginTop:8,padding:"8px 0",background:"none",border:"none",color:C.textSec,fontSize:12,cursor:"pointer",textDecoration:"underline"}}>
              Preencher depois (não poderá finalizar compras)
            </button>
          </div>
        )}

        {/* ════════════════════════════════
            DASHBOARD
        ════════════════════════════════ */}
        {screen==="dashboard"&&(
          <div style={{width:"100%"}}>
            {/* Comunicados D-CAD — tamanho fixo (Portal Admin → Comunicação → Banners) */}
            {banners.length>0&&(()=>{
              const ann=banners[carouselIdx]||banners[0];
              const t=BANNER_TEMAS[ann.tema]||BANNER_TEMAS.vermelho;
              const formato=(!isDesktop&&!isTablet)?"m":"d";
              const img=formato==="m"?(ann.imagem_mobile_url||ann.imagem_url):ann.imagem_url;
              const vars={"--dcb-cor":t.cor,"--dcb-cor-bg":t.cor+"22","--dcb-cor-bd":t.cor+"44","--dcb-fundo":ann.modelo==="imagem"?C.dark2:t.fundo,"--dcb-borda":ann.modelo==="imagem"?C.border:t.borda,"--dcb-botao-txt":t.botaoTxt};
              const temLink=(ann.link_tipo==="externo"&&ann.link_url)||(ann.link_tipo==="servico"&&ann.link_servico_id);
              const conteudo=ann.modelo==="imagem"
                ?(img?<img className="dcb-img" src={img} alt={ann.imagem_alt||""}/>:null)
                :(<div className="dcb-txt">
                    {ann.selo&&<span className="dcb-selo">{ann.selo}</span>}
                    <div className="dcb-titulo">{ann.titulo}</div>
                    {ann.texto&&<div className="dcb-texto">{ann.texto}</div>}
                    {temLink&&<span className="dcb-botao">{ann.botao_rotulo||"Saiba mais"} →</span>}
                  </div>);
              const n=banners.length;
              return(
                <div style={{marginBottom:20}}
                  onMouseEnter={()=>setCarouselPaused(true)}
                  onMouseLeave={()=>setCarouselPaused(false)}>
                  <style>{BANNER_CSS}</style>
                  <div className={`dcb dcb--${formato}`} style={vars} aria-roledescription="carrossel" aria-label="Comunicados D-CAD">
                    {ann.link_tipo==="externo"&&ann.link_url
                      ?<a key={ann.id} className="dcb-box" href={ann.link_url} target="_blank" rel="noopener noreferrer">{conteudo}</a>
                      :ann.link_tipo==="servico"&&ann.link_servico_id
                        ?<button key={ann.id} type="button" className="dcb-box" onClick={()=>abrirServicoDoBanner(ann.link_servico_id)}>{conteudo}</button>
                        :<div key={ann.id} className="dcb-box">{conteudo}</div>}
                  </div>
                  {n>1&&(
                    <div style={{display:"flex",gap:6,alignItems:"center",marginTop:10}}>
                      {banners.map((b,i)=>(
                        <button key={b.id} onClick={()=>{setCarouselIdx(i);setCarouselPaused(true);}}
                          aria-label={`Comunicado ${i+1} de ${n}`} aria-current={i===carouselIdx}
                          style={{width:i===carouselIdx?22:8,height:8,borderRadius:4,background:i===carouselIdx?C.red:"rgba(255,255,255,0.15)",border:"none",cursor:"pointer",transition:"all .25s",padding:0}}/>
                      ))}
                      <span style={{fontSize:11,color:C.textSec,marginLeft:4}}>{carouselIdx+1} / {n}</span>
                      <div style={{marginLeft:"auto",display:"flex",gap:6}}>
                        <button aria-label="Comunicado anterior" onClick={()=>{setCarouselIdx(i=>(i-1+n)%n);setCarouselPaused(true);}}
                          style={{background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border}`,borderRadius:8,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:C.textSec,fontSize:16}}>‹</button>
                        <button aria-label="Próximo comunicado" onClick={()=>{setCarouselIdx(i=>(i+1)%n);setCarouselPaused(true);}}
                          style={{background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border}`,borderRadius:8,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:C.textSec,fontSize:16}}>›</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Botão Tutorial do Sistema — desligado (TUTORIAL_ATIVO) até o fluxo estar completo */}
            {TUTORIAL_ATIVO&&(
            <button onClick={()=>{try{localStorage.removeItem("dcad_tutorial_done");}catch{}tutorialShownRef.current=true;setScreen("tutorial");}}
              style={{width:"100%",display:"flex",alignItems:"center",gap:12,background:"rgba(229,34,41,0.04)",border:`1px solid ${C.border}`,borderRadius:12,marginBottom:20,padding:"12px 18px",color:C.text,cursor:"pointer",textAlign:"left",fontFamily:"inherit"}}>
              <div style={{width:36,height:36,borderRadius:10,background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.20)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:18}}>🎓</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:700,color:C.textSec}}>Tutorial do Sistema</div>
                <div style={{fontSize:12,color:C.textSec}}>Aprenda o fluxo completo em 8 etapas ilustradas</div>
              </div>
              <div style={{fontSize:16,color:C.textSec,flexShrink:0}}>›</div>
            </button>
            )}

            {/* Boas-vindas */}
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24,gap:12}}>
              <div>
                <div style={{fontSize:15,color:C.textSec,marginBottom:4}}>Bem-vindo de volta</div>
                <div style={{fontSize:22,fontWeight:800,lineHeight:1.2}}>{dentist?.nome}</div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginTop:6}}>
                  {accountType==="clinica"&&<span style={{fontSize:12,fontWeight:700,background:"rgba(34,197,94,0.12)",color:C.green,padding:"3px 9px",borderRadius:16,border:"1px solid rgba(34,197,94,0.2)"}}> Clínica Radiológica · 15% desconto</span>}
                  {accountType==="cursos"&&<span style={{fontSize:12,fontWeight:700,background:"rgba(34,197,94,0.12)",color:C.green,padding:"3px 9px",borderRadius:16,border:"1px solid rgba(34,197,94,0.2)"}}> Cursos · 15% desconto</span>}
                  {accountType==="dentista"&&<span style={{fontSize:12,fontWeight:700,background:C.dark3,color:C.textSec,padding:"3px 9px",borderRadius:16}}> Dentista</span>}
                </div>
              </div>
              <button onClick={()=>{setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});setSpecialty(null);setService(null);setServiceType(null);setSelectedGroup(null);setScreen("patient");}}
                style={{background:C.red,border:"none",borderRadius:12,padding:"11px 18px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>
                + Novo pedido
              </button>
            </div>

            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:24}}>
              {[
                {label:"Total de pedidos",value:realOrders.length,color:C.textSec},
                {label:"Em andamento",value:realOrders.filter(o=>!["entregue","pos_venda","concluido","cancelado"].includes(o.status)).length,color:C.yellow},
                {label:"Entregues",value:realOrders.filter(o=>["entregue","pos_venda","concluido"].includes(o.status)).length,color:C.green},
              ].map((s,i)=>(
                <div key={i} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",textAlign:"center"}}>
                  <div style={{fontSize:26,fontWeight:900,color:s.color}}>{s.value}</div>
                  <div style={{fontSize:13,color:C.textSec,marginTop:3,lineHeight:1.3}}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Ações rápidas */}
            <div style={{marginBottom:24}}>
              <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:10}}>ACESSO RÁPIDO</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[
                  {icon:<Archive size={18}/>,label:"Histórico completo",sub:"Todos os pedidos",action:()=>setToast("Histórico em breve"),clr:"rgba(229,34,41,0.12)"},
                  {icon:<Users size={18}/>,label:"Meus pacientes",sub:"Gerenciar pacientes",action:()=>setToast("Pacientes em breve"),clr:"rgba(34,197,94,0.08)"},
                  {icon:<FolderOpen size={18}/>,label:"Baixar arquivos",sub:"Resultados e planejamentos",action:()=>setToast("Arquivos em breve"),clr:"rgba(234,179,8,0.08)"},
                  {icon:<MessageCircle size={18}/>,label:"Falar com a D-CAD",sub:"Suporte via WhatsApp",action:()=>window.open("https://wa.me/5598985425982?text=Olá! Sou cliente D-CAD e preciso de suporte.","_blank"),clr:"rgba(34,197,94,0.08)"},
                ].map((a,i)=>(
                  <button key={i} onClick={a.action}
                    style={{display:"flex",alignItems:"center",gap:12,background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s",minHeight:56}}
                    onMouseEnter={e=>e.currentTarget.style.borderColor="#555"}
                    onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                    <div style={{width:44,height:44,borderRadius:12,background:a.clr,display:"flex",alignItems:"center",justifyContent:"center",color:C.text,flexShrink:0}}>{a.icon}</div>
                    <div>
                      <div style={{fontSize:14,fontWeight:700}}>{a.label}</div>
                      <div style={{fontSize:13,color:C.textSec,marginTop:2}}>{a.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Serviços frequentes */}
            {frequentServices.length>0&&(
              <div style={{marginBottom:24}}>
                <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
                  <span>⭐</span> MEUS SERVIÇOS FREQUENTES
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {frequentServices.slice(0,3).map((fs,i)=>(
                    <div key={i} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:36,height:36,borderRadius:8,background:(fs.specialtyColor||C.red)+"18",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:16}}>
                        ⭐
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontWeight:700,fontSize:13,lineHeight:1.3}}>{fs.name}</div>
                        <div style={{fontSize:12,color:C.textSec}}>{fs.specialty} · {fs.count} pedido{fs.count>1?"s":""}</div>
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <div style={{fontSize:14,fontWeight:900,color:C.red,marginBottom:6}}>{fmt(fs.price||0)}</div>
                        <button onClick={()=>{
                          const sp=catalog.find(cat=>cat.name===fs.specialty||cat.specialties?.some(s=>s.name===fs.specialty));
                          const foundSp=catalog.find(cat=>cat.services?.some(s=>s.id===fs.id));
                          if(foundSp){setSpecialty(foundSp);setScreen("services");}
                          else setScreen("specialties");
                        }} style={{background:"rgba(229,34,41,0.1)",border:"1px solid rgba(229,34,41,0.25)",borderRadius:8,padding:"4px 10px",color:C.red,fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}>
                          Contratar →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Carrinhos pendentes */}
            {pendingCarts.length>0&&(
              <div style={{marginBottom:24}}>
                <div style={{fontSize:13,fontWeight:700,color:C.yellow,letterSpacing:1,marginBottom:8,display:"flex",alignItems:"center",gap:8}}>
                  ⏳ CARRINHOS EM ABERTO
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {pendingCarts.map((cart,i)=>(
                    <div key={i} style={{background:C.dark2,border:"1px solid rgba(234,179,8,0.25)",borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:44,height:44,borderRadius:12,background:"rgba(234,179,8,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}><ShoppingCart size={20}/></div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontWeight:700,fontSize:13,marginBottom:2}}>
                          {cart.services.length} serviço(s) · Paciente: {cart.patientNome}
                        </div>
                        <div style={{fontSize:13,color:C.textSec}}>
                          {cart.services.map(s=>s.name).join(", ")} · {cart.date}
                        </div>
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <div style={{fontWeight:800,fontSize:14,color:C.yellow,marginBottom:4}}>{fmt(cart.total)}</div>
                        <button onClick={()=>{
                          // Restaurar carrinho e ir para resumo
                          const pat=savedPatients.find(p=>p.id===cart.patientId)||{id:cart.patientId,nome:cart.patientNome};
                          setPatient(pat);
                          setServices(cart.services);
                          setPendingCarts(pc=>pc.filter((_,idx)=>idx!==i));
                          setScreen("resumo");
                        }} style={{background:"rgba(234,179,8,0.12)",border:"1px solid rgba(234,179,8,0.3)",borderRadius:8,padding:"4px 10px",color:C.yellow,fontSize:13,fontWeight:700,cursor:"pointer"}}>
                          Finalizar pedido →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pedidos com pagamento pendente (checkout aberto, aguardando confirmação) */}
            {pendingPayments.length>0&&(
              <div style={{marginBottom:24}}>
                <div style={{fontSize:13,fontWeight:700,color:C.yellow,letterSpacing:1,marginBottom:8,display:"flex",alignItems:"center",gap:8}}>
                  <Clock size={13} color={C.yellow}/> PAGAMENTO PENDENTE
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {pendingPayments.map((o,i)=>(
                    <div key={o.id||i} style={{background:C.dark2,border:"1px solid rgba(234,179,8,0.3)",borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:44,height:44,borderRadius:12,background:"rgba(234,179,8,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}><Clock size={18} color={C.yellow}/></div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontWeight:700,fontSize:13,marginBottom:2}}>{o.servicesSummary}</div>
                        <div style={{fontSize:13,color:C.textSec}}>Paciente: {o.patientNome} · {o.date}</div>
                      </div>
                      <div style={{textAlign:"right",flexShrink:0,display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8}}>
                        <div style={{fontWeight:800,fontSize:14,color:C.yellow}}>{fmt(o.total)}</div>
                        <div style={{fontSize:12,background:"rgba(234,179,8,0.12)",color:C.yellow,padding:"2px 7px",borderRadius:16,fontWeight:700}}>Aguard. pagamento</div>
                        <button onClick={()=>window.open(o.checkoutUrl,"_blank")}
                          style={{background:C.yellow,border:"none",borderRadius:8,padding:"5px 12px",color:"#111",fontSize:13,fontWeight:800,cursor:"pointer",whiteSpace:"nowrap"}}>
                          Finalizar pagamento →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pedidos recentes */}
            <div>
              <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:10}}>PEDIDOS RECENTES</div>
              {realOrders.length===0&&services.length===0?(
                <div style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"32px 20px",textAlign:"center"}}>
                  <div style={{fontSize:32,marginBottom:10}}><ClipboardList size={16}/></div>
                  <div style={{fontWeight:700,fontSize:15,marginBottom:6}}>Nenhum pedido ainda</div>
                  <div style={{fontSize:13,color:C.textSec,marginBottom:16}}>Clique em "Novo pedido" para começar</div>
                </div>
              ):(
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {/* Pedidos da sessão atual */}
                  {services.slice(0,8).map((sv,i)=>(
                    <div key={sv.id} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",display:"flex",flexDirection:"column",gap:8}}>
                      <div style={{display:"flex",alignItems:"flex-start",gap:8}}>
                        <div style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.12)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Stethoscope size={14} color="#E52229"/></div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontWeight:700,fontSize:12,lineHeight:1.3,marginBottom:2}}>{sv.name}</div>
                          <div style={{fontSize:12,color:C.textSec}}>{patient?.nome||"—"}</div>
                        </div>
                      </div>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div style={{fontSize:12,background:"rgba(234,179,8,0.12)",color:C.yellow,padding:"2px 7px",borderRadius:16,fontWeight:700}}>Aguard. pagamento</div>
                        <div style={{fontWeight:800,fontSize:13,color:C.red}}>{fmt(sv.total)}</div>
                      </div>
                    </div>
                  ))}
                  {/* Pedidos reais já registrados */}
                  {realOrders.slice(0, Math.max(0, 8-services.length)).map(o=>{
                    const STATUS={
                      aguardando_pagamento:{label:"Aguard. pagamento",color:C.yellow,bg:"rgba(234,179,8,0.1)"},
                      novo:{label:"Recebido",color:C.textSec,bg:"rgba(229,34,41,0.10)"},
                      aguardando_arquivos:{label:"Aguard. arquivos",color:C.yellow,bg:"rgba(234,179,8,0.1)"},
                      em_planejamento:{label:"Em planejamento",color:C.textSec,bg:"rgba(229,34,41,0.10)"},
                      aguardando_aprovacao:{label:"Aguard. sua aprovação",color:C.yellow,bg:"rgba(234,179,8,0.1)"},
                      pronto_impressao:{label:"Em produção",color:C.textSec,bg:"rgba(168,85,247,0.1)"},
                      em_impressao:{label:"Em impressão",color:C.textSec,bg:"rgba(168,85,247,0.1)"},
                      revisao:{label:"Em revisão",color:C.textSec,bg:"rgba(168,85,247,0.1)"},
                      entregue:{label:"Entregue",color:C.green,bg:"rgba(34,197,94,0.1)"},
                      pos_venda:{label:"Entregue",color:C.green,bg:"rgba(34,197,94,0.1)"},
                      concluido:{label:"Concluído",color:C.green,bg:"rgba(34,197,94,0.1)"},
                      cancelado:{label:"Cancelado",color:C.textSec,bg:"rgba(255,255,255,0.06)"},
                    };
                    const s=STATUS[o.status]||STATUS.novo;
                    const valor=Number(o.valor_total)||0;
                    const data=o.criado_em?new Date(o.criado_em).toLocaleDateString("pt-BR"):"";
                    const nomeServ=(o.servicos||[]).map(x=>x.nome).filter(Boolean).join(", ")||"Pedido";
                    return(
                      <a key={o.id} href="/pedidos" style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",display:"flex",flexDirection:"column",gap:8,textDecoration:"none",color:C.text}}>
                        <div style={{display:"flex",alignItems:"flex-start",gap:8}}>
                          <div style={{width:44,height:44,borderRadius:8,background:"rgba(255,255,255,0.05)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><ClipboardList size={14}/></div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontWeight:700,fontSize:12,lineHeight:1.3,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nomeServ}</div>
                            <div style={{fontSize:12,color:C.textSec,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{["OS "+o.numero,o.paciente_nome,data].filter(Boolean).join(" · ")}</div>
                          </div>
                        </div>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                          <div style={{fontSize:11,background:s.bg,color:s.color,padding:"2px 7px",borderRadius:16,fontWeight:700,whiteSpace:"nowrap"}}>{s.label}</div>
                          <div style={{fontWeight:800,fontSize:13,color:C.text,flexShrink:0}}>{fmt(valor)}</div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            PATIENT SCREEN
        ════════════════════════════════ */}

        {screen==="tutorial"&&<TutorialRedirect setScreen={setScreen}/>}

        {screen==="patient"&&(
          <div style={{maxWidth:560,margin:"0 auto",paddingTop:isDesktop?32:8}}>
            <button onClick={()=>setScreen("dashboard")} style={{display:"flex",alignItems:"center",gap:8,background:"none",border:"none",color:C.textSec,fontSize:13,cursor:"pointer",padding:"0 0 16px 0",fontFamily:"inherit"}}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>Voltar ao dashboard
            </button>

            <div style={{fontSize:20,fontWeight:800,marginBottom:4}}>Selecionar paciente</div>
            <div style={{fontSize:13,color:C.textSec,marginBottom:20}}>Busque um paciente existente ou cadastre um novo.</div>

            {/* Busca */}
            <div style={{position:"relative",marginBottom:16}}>
              <svg style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",opacity:.4,pointerEvents:"none"}} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input value={patSearch} onChange={e=>setPatSearch(e.target.value)}
                placeholder="Buscar paciente pelo nome..."
                style={{width:"100%",background:C.dark2,border:`1px solid ${patSearch?C.red:C.border}`,borderRadius:12,padding:"11px 14px 11px 38px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box",transition:"border-color .2s"}}/>
              {patSearch&&<button onClick={()=>setPatSearch("")} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:C.textSec,cursor:"pointer",fontSize:16,lineHeight:1}}>×</button>}
            </div>

            {/* Lista de pacientes */}
            {savedPatients.filter(p=>p.nome.toLowerCase().includes(patSearch.toLowerCase())).length>0&&(
              <div style={{marginBottom:20}}>
                <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:8}}>
                  {patSearch?"RESULTADO DA BUSCA":"PACIENTES RECENTES"}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {patSearch&&savedPatients.filter(p=>p.nome.toLowerCase().includes(patSearch.toLowerCase())).length===0&&(
                  <div style={{textAlign:"center",padding:"20px 0",color:C.textSec}}>
                    <User size={28} style={{margin:"0 auto 8px",opacity:.3}}/>
                    <div style={{fontSize:13,fontWeight:600,color:C.textSec}}>Nenhum paciente encontrado para "{patSearch}"</div>
                    <div style={{fontSize:12,color:C.textSec,marginTop:4,opacity:.7}}>Cadastre um novo paciente abaixo ↓</div>
                  </div>
                )}
                {savedPatients
                    .filter(p=>p.nome.toLowerCase().includes(patSearch.toLowerCase()))
                    .map(p=>(
                    <button key={p.id} onClick={()=>{
                      // Save current cart if not empty
                      if(services.length>0&&patient){
                        setPendingCarts(pc=>[...pc.filter(c=>c.patientId!==patient.id),{patientId:patient.id,patientNome:patient.nome,services:[...services],total:totalAll,date:new Date().toLocaleDateString("pt-BR")}]);
                      }
                      setServices([]);
                      setPatient(p);
                      setPatSearch("");
                      setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});
                      setSpecialty(null);setService(null);setServiceType(null);setSelectedGroup(null);
                      setScreen("specialties");
                    }} style={{display:"flex",alignItems:"center",gap:12,background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s"}}
                      onMouseEnter={e=>e.currentTarget.style.borderColor=C.red}
                      onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                      <div style={{width:44,height:44,borderRadius:12,background:"rgba(229,34,41,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:C.textSec,flexShrink:0}}>
                        {p.nome.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontWeight:700,fontSize:13}}>{p.nome}</div>
                        {p.nasc&&<div style={{fontSize:13,color:C.textSec,marginTop:1}}>{calcAge(p.nasc)?`${calcAge(p.nasc)} · Nasc. ${p.nasc}`:p.nasc}</div>}
                      </div>
                      <div style={{fontSize:12,color:C.textSec,fontWeight:600,flexShrink:0}}>Selecionar →</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Divisor */}
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:20}}>
              <div style={{flex:1,height:1,background:C.border}}/>
              <span style={{fontSize:13,color:C.textSec,fontWeight:600,whiteSpace:"nowrap"}}>ou cadastrar novo paciente</span>
              <div style={{flex:1,height:1,background:C.border}}/>
            </div>

            {/* Novo paciente */}
            <Field label="Nome completo *" value={patForm.nome} onChange={v=>setPatForm(f=>({...f,nome:v}))} placeholder="Ex: Maria das Graças Almeida"/>
            <div style={{marginBottom:12}}>
              <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>Data de nascimento *</label>
              <input value={patForm.nasc} onChange={e=>setPatForm(f=>({...f,nasc:maskDob(e.target.value)}))} placeholder="dd/mm/aaaa" inputMode="numeric" maxLength={10}
                style={{width:"100%",background:C.dark2,border:`1px solid ${patForm.nasc&&!calcAge(patForm.nasc)?C.red:patForm.nasc?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box",transition:"border-color .2s"}}/>
              {patForm.nasc&&calcAge(patForm.nasc)&&<div style={{fontSize:13,color:C.green,marginTop:5,fontWeight:600}}>Idade: {calcAge(patForm.nasc)}</div>}
              {patForm.nasc.length===10&&!calcAge(patForm.nasc)&&<div style={{fontSize:13,color:C.red,marginTop:5}}>Data inválida. Verifique dia, mês e ano.</div>}
            </div>
            <button disabled={!patForm.nome.trim()||!calcAge(patForm.nasc)||patSaving} onClick={async()=>{
              let novo={id:"p"+Date.now(),nome:patForm.nome.trim(),nasc:patForm.nasc};
              setPatSaving(true);
              try{
                const [d,m,a]=patForm.nasc.split("/");
                const{data,error}=await supabaseBrowser().from("dcad_pacientes").insert({nome:novo.nome,nascimento:`${a}-${m}-${d}`}).select("id").single();
                if(error)throw error;
                novo={...novo,id:data.id};
              }catch{setToast("Não foi possível salvar o paciente. Ele vale só para este pedido.");}
              finally{setPatSaving(false);}
              setSavedPatients(list=>[novo,...list]);
              // Save current cart if not empty
              if(services.length>0&&patient){
                setPendingCarts(pc=>[...pc.filter(c=>c.patientId!==patient.id),{patientId:patient.id,patientNome:patient.nome,services:[...services],total:totalAll,date:new Date().toLocaleDateString("pt-BR")}]);
              }
              setServices([]);
              setPatient(novo);
              setPatForm({nome:"",nasc:""});
              setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});
              setSpecialty(null);setService(null);setServiceType(null);setSelectedGroup(null);
              setScreen("specialties");
            }} style={btnStyle(C.red,!patForm.nome.trim()||!calcAge(patForm.nasc))}>
              Cadastrar e continuar →
            </button>
          </div>
        )}

        {/* ════════════════════════════════
            SPECIALTIES
        ════════════════════════════════ */}
        {screen==="specialties"&&(
          <div>
            <div style={{marginBottom:18}}>
              <div style={{fontSize:20,fontWeight:800,marginBottom:4}}>Escolha a especialidade</div>
              <div style={{fontSize:13,color:C.textSec}}>Selecione a área clínica para ver os serviços disponíveis.</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
              {catalogLoading
                ? Array.from({length:8}).map((_,i)=>(
                    <div key={i} style={{borderRadius:12,background:"#111",overflow:"hidden",aspectRatio:"1/1"}}>
                      <div style={{height:3,background:"#333",width:"100%"}}/>
                      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",height:"calc(100% - 3px)"}}>
                        <div style={{width:32,height:32,borderRadius:"50%",background:"#222",animation:"pulse 1.2s ease-in-out infinite"}}/>
                      </div>
                    </div>
                  ))
                : catalog.map((sp)=>(
                <button key={sp.id}
                  onClick={()=>{setSpecialty(sp);setServiceType(null);setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});if(["imp3d","consult"].includes(sp.id)){
                    // Impressão 3D e Consultoria não têm escolha de tipo: com um serviço só, abre ele direto
                    setServiceType(sp.id==="imp3d"?"print":null);
                    if(sp.services.length===1){setService(sp.services[0]);setScreen(0);}else{setService(null);setScreen("services");}
                  }else setScreen("serviceType");}}
                  style={{position:"relative",border:"none",borderRadius:12,cursor:"pointer",overflow:"hidden",padding:0,display:"flex",flexDirection:"column",background:"#111",transition:"transform .15s,box-shadow .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 6px 20px ${sp.color}55`;}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none";}}>
                  <div style={{height:3,background:sp.color,width:"100%",flexShrink:0}}/>
                  <div style={{width:"100%",aspectRatio:"1/1",background:`${sp.color}12`,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0,position:"relative"}}>
                    {(sp.imagem || SPEC_IMGS[sp.id])
                      ? <img src={sp.imagem || SPEC_IMGS[sp.id]} alt={sp.name}
                          style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                      : <SpecIcon id={sp.id} size={32} color={sp.color}/>
                    }
                    {discount>0&&<div style={{position:"absolute",top:4,right:4,fontSize:12,fontWeight:700,background:"rgba(34,197,94,0.92)",color:"#fff",padding:"1px 5px",borderRadius:16}}>-15%</div>}
                  </div>
                  <div style={{padding:"10px 10px 12px",background:"rgba(0,0,0,0.65)",flexShrink:0}}>
                    <div style={{fontSize:14,fontWeight:800,color:"#fff",lineHeight:1.25,marginBottom:3,wordBreak:"break-word"}}>{sp.name}</div>
                    <div style={{fontSize:13,fontWeight:700,color:sp.color}}>{sp.services.length} serviço{sp.services.length===1?"":"s"}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            SERVICES
        ════════════════════════════════ */}
        {screen==="services"&&specialty&&(
          <div>
            <BackBtn onClick={()=>["imp3d","consult"].includes(specialty.id)?setScreen("specialties"):setScreen("serviceType")}/>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
              <div style={{width:44,height:44,borderRadius:12,background:specialty.color+"20",display:"flex",alignItems:"center",justifyContent:"center",color:specialty.color}}><SpecIcon id={specialty.id} size={20} color={specialty.color}/></div>
              <div style={{flex:1}}>
                <div style={{fontSize:18,fontWeight:800}}>{specialty.name}</div>
                <div style={{fontSize:12,color:C.textSec}}>{specialty.desc}</div>
              </div>
            </div>
            {serviceType&&(
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:serviceType==="print"?"rgba(34,197,94,0.06)":"rgba(234,179,8,0.06)",border:`1px solid ${serviceType==="print"?"rgba(34,197,94,0.2)":"rgba(234,179,8,0.2)"}`,borderRadius:12,padding:"8px 12px",marginBottom:20}}>
                <div style={{display:"flex",alignItems:"center",gap:7}}>
                  <span style={{display:"flex"}}>{serviceType==="print"?<Printer size={16}/>:<Ruler size={16}/>}</span>
                  <span style={{fontSize:12,fontWeight:700,color:serviceType==="print"?C.green:C.yellow}}>
                    {serviceType==="print"?"Planejamento + Impressão 3D":"Somente Planejamento (arquivos digitais)"}
                  </span>
                </div>
                <button onClick={()=>setScreen("serviceType")} style={{background:"none",border:"none",color:C.textSec,fontSize:13,cursor:"pointer",textDecoration:"underline"}}>alterar</button>
              </div>
            )}
            {/* Grupos de serviço — um card por grupo */}
            {(()=>{
              const isPlannedMode=serviceType==="planOnly";
              const groupMap=new Map();
              specialty.services.forEach(sv=>{
                if(isPlannedMode&&!sv.planOnly)return; // oculta grupos sem planOnly no modo planOnly
                const key=sv.type||sv.id;
                if(!groupMap.has(key))groupMap.set(key,{type:key,label:sv.groupLabel||sv.name,services:[]});
                groupMap.get(key).services.push(sv);
              });
              const groups=[...groupMap.values()].filter(g=>g.services.length>0);

              return groups.map(group=>{
                const isProtocol=group.type==="protocolo";
                const isParcialGroup=!isProtocol&&group.services.length>1&&!!group.services[0]?.priceByQty;
                // Para grupos de serviço único (unitária), pega o primeiro serviço direto
                const singleSv=group.services.length===1?group.services[0]:null;
                // Preço mínimo do grupo para exibição
                const minPrice=Math.min(...group.services.map(sv=>isPlannedMode&&sv.planOnly?sv.planOnly.price:sv.price));
                const hasVariablePrice=group.services.length>1&&!isProtocol;
                const isArchBased=group.services[0]?.usesArch;
                const fotos=(singleSv||isParcialGroup)?((singleSv||group.services[0]).imagens||[]):[];

                return(
                  <button key={group.type}
                    onClick={()=>{
                      if(isProtocol){
                        setSelectedGroup(group);
                        setScreen("serviceSubcat");
                      } else if(singleSv){
                        setService({...singleSv,...(isPlannedMode&&singleSv.planOnly?singleSv.planOnly:{})});
                        setScreen(0);
                      } else if(isParcialGroup){
                        // Parcial — vai direto, quantidade definida no odontograma
                        const sv=group.services[0];
                        setService({...sv,...(isPlannedMode&&sv.planOnly?sv.planOnly:{})});
                        setScreen(0);
                      } else {
                        setSelectedGroup(group);
                        setScreen("serviceSubcat");
                      }
                    }}
                    style={{width:"100%",display:"flex",flexDirection:"column",background:C.dark2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:0,cursor:"pointer",textAlign:"left",marginBottom:12,color:C.text,overflow:"hidden",transition:"border-color .15s,background .15s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=specialty.color;e.currentTarget.style.background="#222";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.dark2;}}>
                    <div style={{height:3,background:specialty.color,width:"100%"}}/>
                    <div style={{display:"flex",alignItems:"stretch"}}>
                    <ImagemLateral url={fotos[0]} nome={group.label}/>
                    <div style={{padding:"16px 16px",display:"flex",gap:16,alignItems:"flex-start",flex:1,minWidth:0}}>
                      {/* Ícone (some quando há capa) */}
                      {!fotos[0]&&<div style={{width:48,height:48,borderRadius:12,background:specialty.color+"18",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:specialty.color}}>
                        <SpecIcon id={specialty.id} size={24} color={specialty.color}/>
                      </div>}
                      <div style={{flex:1,minWidth:0}}>
                        {/* Nome + preço */}
                        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8,marginBottom:singleSv?6:4}}>
                          <div style={{fontWeight:800,fontSize:15,lineHeight:1.3}}>{group.label}</div>
                          <div style={{textAlign:"right",flexShrink:0}}>
                            {hasVariablePrice&&<div style={{fontSize:12,color:C.textSec,marginBottom:2}}>a partir de</div>}
                            {isArchBased&&<div style={{fontSize:12,color:C.textSec,marginBottom:2}}>por arcada</div>}
                            <div style={{fontWeight:900,fontSize:15,color:specialty.color}}>{fmt(applyDiscount(minPrice))}</div>
                          </div>
                        </div>
                        {/* Subtítulo do grupo */}
                        <div style={{fontSize:13,color:C.textSec,lineHeight:1.5,marginBottom:(singleSv||isParcialGroup)&&8}}>
                          {isProtocol&&`${group.services.length} opções disponíveis — selecione para ver detalhes`}
                          {!isProtocol&&group.services.length>1&&!isParcialGroup&&`${group.services.length} variações · de 2 a 8 implantes — selecione para ver opções`}
                          {!isProtocol&&group.services.length===1&&group.services[0].desc}
                          {isParcialGroup&&group.services[0].desc}
                        </div>
                        {/* Descrição completa — Unitária e Parcial */}
                        {(singleSv||isParcialGroup)&&(
                          <div style={{fontSize:12,color:C.textSec,lineHeight:1.55,marginBottom:8}}>
                            {isPlannedMode&&(singleSv||group.services[0]).planOnly
                              ?(singleSv||group.services[0]).planOnly.fullDesc||(singleSv||group.services[0]).fullDesc
                              :(singleSv||group.services[0]).fullDesc}
                          </div>
                        )}
                        <MiniaturasServico urls={fotos.slice(1)} nome={group.label} cor={specialty.color}/>
                        {/* Exames necessários + O que está incluso — lado a lado */}
                        {(singleSv||isParcialGroup)&&(()=>{
                          const sv0=singleSv||group.services[0];
                          const hasIncludes=sv0.includes?.length>0;
                          return(
                            <div style={{display:"grid",gridTemplateColumns:hasIncludes?"repeat(auto-fit,minmax(min(100%,150px),1fr))":"1fr",gap:8,marginBottom:4}}>
                              {/* Exames */}
                              {sv0.exams?.length>0&&(
                                <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:8,padding:"7px 10px"}}>
                                  <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:.5,marginBottom:5,display:"flex",alignItems:"center",gap:4}}>
                                    <FileText size={10} color={C.textSec}/> ARQUIVOS NECESSÁRIOS
                                  </div>
                                  {sv0.exams.map((ex,ei)=>(
                                    <div key={ei} style={{fontSize:13,color:C.textSec,display:"flex",alignItems:"flex-start",gap:5,marginBottom:3}}>
                                      <span style={{color:C.textSec,flexShrink:0}}>·</span>{ex}
                                    </div>
                                  ))}
                                  <a href={EXAMS_MANUAL_URL} target="_blank" rel="noopener noreferrer"
                                    onClick={e=>e.stopPropagation()}
                                    style={{display:"inline-flex",alignItems:"center",gap:4,marginTop:6,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:16,padding:"3px 9px",textDecoration:"none",cursor:"pointer"}}>
                                    <Search size={9} color={C.textSec}/>
                                    <span style={{fontSize:12,fontWeight:700,color:C.textSec}}>DÚVIDAS? CLIQUE AQUI</span>
                                  </a>
                                </div>
                              )}
                              {/* O que está incluso */}
                              {hasIncludes&&(
                                <div style={{background:"rgba(34,197,94,0.05)",border:"1px solid rgba(34,197,94,0.2)",borderRadius:8,padding:"7px 10px"}}>
                                  <div style={{fontSize:12,fontWeight:700,color:C.green,letterSpacing:.5,marginBottom:5,display:"flex",alignItems:"center",gap:4}}>
                                    <CheckCircle size={10} color={C.green}/> O QUE ESTÁ INCLUSO
                                  </div>
                                  {sv0.includes.map((item,i)=>(
                                    <div key={i} style={{fontSize:13,color:C.textSec,display:"flex",alignItems:"flex-start",gap:5,marginBottom:3}}>
                                      <span style={{color:C.green,flexShrink:0}}>✓</span>{item}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                        {/* Chevron apenas para protocolo */}
                        {isProtocol&&(
                          <div style={{display:"flex",alignItems:"center",gap:4,marginTop:6}}>
                            <ChevronLeft size={12} color={specialty.color} style={{transform:"rotate(180deg)"}}/>
                            <span style={{fontSize:13,color:specialty.color,fontWeight:600}}>Ver opções</span>
                          </div>
                        )}
                      </div>
                    </div>
                    </div>
                  </button>
                );
              });
            })()}
          </div>
        )}

        {/* ════════════════════════════════
            SUBCATEGORIA (Parcial e Protocolo)
        ════════════════════════════════ */}
        {screen==="serviceSubcat"&&specialty&&selectedGroup&&(
          <div>
            <BackBtn onClick={()=>{setSelectedGroup(null);setScreen("services");}}/>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:20}}>
              <div style={{width:44,height:44,borderRadius:12,background:specialty.color+"20",display:"flex",alignItems:"center",justifyContent:"center",color:specialty.color}}><SpecIcon id={specialty.id} size={20} color={specialty.color}/></div>
              <div>
                <div style={{fontSize:18,fontWeight:800}}>{selectedGroup.label}</div>
                <div style={{fontSize:12,color:C.textSec}}>Selecione a variação do serviço</div>
              </div>
            </div>
            {selectedGroup.services.map(sv=>{
              const isPlannedMode=serviceType==="planOnly";
              // Em modo Somente Planejamento, serviços sem planOnly ficam desabilitados
              const unavailable=isPlannedMode&&!sv.planOnly;
              const disp=isPlannedMode&&sv.planOnly?{...sv,...sv.planOnly}:sv;
              const isArchBased=!!sv.usesArch;
              const archLabel=isArchBased?"por arcada":"";
              const capa=sv.imageUrl||sv.imagens?.[0];
              const outrasFotos=(sv.imagens||[]).filter(u=>u!==capa);
              return(
                <button key={sv.id}
                  onClick={()=>{
                    if(unavailable)return;
                    setService({...sv,...(isPlannedMode&&sv.planOnly?sv.planOnly:{})});
                    setScreen(0);
                  }}
                  style={{width:"100%",display:"flex",flexDirection:"column",background:unavailable?"rgba(255,255,255,0.02)":C.dark2,border:`1.5px solid ${unavailable?"rgba(255,255,255,0.06)":C.border}`,borderRadius:12,padding:"0",cursor:unavailable?"not-allowed":"pointer",textAlign:"left",marginBottom:12,color:C.text,overflow:"hidden",transition:"border-color .15s,background .15s",opacity:unavailable?0.45:1}}
                  onMouseEnter={e=>{if(!unavailable){e.currentTarget.style.borderColor=specialty.color;e.currentTarget.style.background="#222";}}}
                  onMouseLeave={e=>{if(!unavailable){e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.dark2;}}}>
                  {unavailable&&(
                    <div style={{background:"rgba(234,179,8,0.08)",borderBottom:`1px solid rgba(234,179,8,0.2)`,padding:"5px 14px",fontSize:12,fontWeight:700,color:C.yellow,letterSpacing:.3}}>
                      INDISPONÍVEL EM SOMENTE PLANEJAMENTO
                    </div>
                  )}
                  <div style={{height:3,background:specialty.color,width:"100%"}}/>
                  <div style={{display:"flex",alignItems:"stretch"}}>
                  <ImagemLateral url={capa} nome={disp.name}/>
                  <div style={{padding:"14px 16px",display:"flex",gap:12,alignItems:"flex-start",flex:1,minWidth:0}}>
                    {/* Ícone / número — oculto quando tem imagem */}
                    {!capa&&<div style={{width:44,height:44,borderRadius:12,background:specialty.color+"18",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      {sv.exactQty
                        ?<span style={{fontSize:18,fontWeight:900,color:specialty.color}}>{sv.exactQty}</span>
                        :<SpecIcon id={specialty.id} size={20} color={specialty.color}/>
                      }
                    </div>}
                    <div style={{flex:1,minWidth:0}}>
                      {/* Nome + preço */}
                      {(
                        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8,marginBottom:5,flexWrap:"wrap"}}>
                          <div style={{fontWeight:800,fontSize:14,lineHeight:1.3}}>{disp.name}</div>
                          <div style={{textAlign:"right",flexShrink:0}}>
                            {archLabel&&<div style={{fontSize:12,color:C.textSec,marginBottom:1}}>{archLabel}</div>}
                            <div style={{fontWeight:900,fontSize:15,color:specialty.color}}>{fmt(applyDiscount(disp.price))}</div>
                          </div>
                        </div>
                      )}
                      {/* Descrição */}
                      <div style={{fontSize:12,color:C.textSec,lineHeight:1.55,marginBottom:8}}>{disp.fullDesc}</div>
                      {/* Demais imagens (a primeira é a capa) */}
                      <MiniaturasServico urls={outrasFotos} nome={disp.name} cor={specialty.color}/>
                      {/* Exames + O que está incluso — lado a lado */}
                      {(disp.exams?.length>0||sv.includes?.length>0)&&(
                        <div style={{display:"grid",gridTemplateColumns:sv.includes?.length?"repeat(auto-fit,minmax(min(100%,150px),1fr))":"1fr",gap:8}}>
                          {disp.exams?.length>0&&(
                            <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:8,padding:"7px 10px"}}>
                              <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:.5,marginBottom:5,display:"flex",alignItems:"center",gap:4}}>
                                <FileText size={10} color={C.textSec}/> ARQUIVOS NECESSÁRIOS
                              </div>
                              {disp.exams.map((ex,ei)=>(
                                <div key={ei} style={{fontSize:13,color:C.textSec,display:"flex",alignItems:"flex-start",gap:5,marginBottom:3}}>
                                  <span style={{color:C.textSec,flexShrink:0}}>·</span>{ex}
                                </div>
                              ))}
                              <a href={EXAMS_MANUAL_URL} target="_blank" rel="noopener noreferrer"
                                onClick={e=>e.stopPropagation()}
                                style={{display:"inline-flex",alignItems:"center",gap:4,marginTop:6,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:16,padding:"3px 9px",textDecoration:"none",cursor:"pointer"}}>
                                <Search size={9} color={C.textSec}/>
                                <span style={{fontSize:12,fontWeight:700,color:C.textSec}}>DÚVIDAS? CLIQUE AQUI</span>
                              </a>
                            </div>
                          )}
                          {sv.includes?.length>0&&(
                            <div style={{background:"rgba(34,197,94,0.05)",border:"1px solid rgba(34,197,94,0.2)",borderRadius:8,padding:"7px 10px"}}>
                              <div style={{fontSize:12,fontWeight:700,color:C.green,letterSpacing:.5,marginBottom:5,display:"flex",alignItems:"center",gap:4}}>
                                <CheckCircle size={10} color={C.green}/> O QUE ESTÁ INCLUSO
                              </div>
                              {sv.includes.map((item,i)=>(
                                <div key={i} style={{fontSize:13,color:C.textSec,display:"flex",alignItems:"flex-start",gap:5,marginBottom:3}}>
                                  <span style={{color:C.green,flexShrink:0}}>✓</span>{item}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      {!sv.planOnly&&serviceType==="planOnly"&&(
                        <div style={{fontSize:12,marginTop:8,fontWeight:600,color:C.textSec}}>
                          NÃO DISPONÍVEL NA MODALIDADE{" "}
                          <span style={{color:C.red,fontWeight:800}}>SOMENTE PLANEJAMENTO</span>
                        </div>
                      )}

                    </div>
                  </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* ════════════════════════════════
            SERVICE TYPE SELECTION
        ════════════════════════════════ */}
        {screen==="serviceType"&&specialty&&(
          <div>
            <BackBtn onClick={()=>{setScreen("specialties");setSpecialty(null);}}/>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <div style={{width:44,height:44,borderRadius:12,background:specialty.color+"20",display:"flex",alignItems:"center",justifyContent:"center",color:specialty.color}}>
                <SpecIcon id={specialty.id} size={18} color={specialty.color}/>
              </div>
              <div style={{fontWeight:800,fontSize:16}}>{specialty.name}</div>
            </div>
            <div style={{fontSize:13,color:C.textSec,marginBottom:24,lineHeight:1.6}}>Como você deseja contratar o seu serviço?</div>

            {/* Opção 1 — Com impressão */}
            <button onClick={()=>{setServiceType("print");setScreen("services");}}
              style={{width:"100%",display:"flex",gap:16,alignItems:"flex-start",background:C.dark2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"18px 16px",cursor:"pointer",textAlign:"left",marginBottom:12,color:C.text,transition:"border-color .2s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor=specialty.color}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
              <div style={{width:44,height:44,borderRadius:12,background:specialty.color+"18",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:specialty.color}}><Printer size={22}/></div>
              <div style={{flex:1}}>
                <div style={{fontWeight:800,fontSize:14,marginBottom:4}}>Planejamento + Impressão 3D</div>
                <div style={{fontSize:12,color:C.textSec,lineHeight:1.6}}>A D-CAD realiza o planejamento digital e entrega o dispositivo físico impresso em 3D (guias, placas, modelos e etc) pronto para uso na sua clínica.</div>
                <div style={{display:"inline-flex",alignItems:"center",gap:5,marginTop:8,background:C.greenBg,border:"1px solid rgba(34,197,94,0.2)",borderRadius:16,padding:"3px 10px"}}>
                  <span style={{fontSize:12,fontWeight:700,color:C.green}}>Recomendado</span>
                </div>
              </div>
              <div style={{color:C.textSec,fontSize:18,flexShrink:0,marginTop:2}}>›</div>
            </button>

            {/* Opção 2 — Só planejamento (apenas se o serviço oferecer) */}
            {(()=>{
              // Verifica se algum serviço da especialidade oferece planOnly
              const anyPlanOnly=specialty.services.some(sv=>sv.planOnly);
              if(!anyPlanOnly)return(
                <div style={{background:"rgba(255,255,255,0.03)",border:`1px solid ${C.border}`,borderRadius:12,padding:"16px 16px",display:"flex",gap:16,alignItems:"center",opacity:.45}}>
                  <div style={{width:44,height:44,borderRadius:12,background:"rgba(234,179,8,0.08)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:C.textMut}}><Ruler size={22}/></div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:800,fontSize:14,marginBottom:4,color:C.textSec}}>Somente Planejamento</div>
                    <div style={{fontSize:12,color:C.textMut,lineHeight:1.6}}>Não disponível para os serviços desta categoria.</div>
                  </div>
                </div>
              );
              return(
                <button onClick={()=>setShowDisclaimer(true)}
                  style={{width:"100%",display:"flex",gap:16,alignItems:"flex-start",background:C.dark2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"18px 16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .2s"}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(234,179,8,0.5)"}
                  onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                  <div style={{width:44,height:44,borderRadius:12,background:"rgba(234,179,8,0.1)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:"#EAB308"}}><Ruler size={22}/></div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:800,fontSize:14,marginBottom:4}}>Somente Planejamento</div>
                    <div style={{fontSize:12,color:C.textSec,lineHeight:1.6}}>A D-CAD entrega apenas os arquivos digitais do planejamento. Você realiza a impressão 3D na sua clínica ou laboratório.</div>
                    <div style={{display:"inline-flex",alignItems:"center",gap:5,marginTop:8,background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:16,padding:"3px 10px"}}>
                      <span style={{fontSize:12,fontWeight:700,color:C.yellow}}>Requer impressora 3D própria</span>
                    </div>
                  </div>
                  <div style={{color:C.textSec,fontSize:18,flexShrink:0,marginTop:2}}>›</div>
                </button>
              );
            })()}
          </div>
        )}

        {/* ════════════════════════════════
            STEP 0 — PRÉ-PLANEJAMENTO
        ════════════════════════════════ */}
        {screen===0&&(
          <Step title="Deseja realizar um pré-planejamento?" sub="Análise prévia de viabilidade antes do planejamento completo." badge="Pré-Plan" badgeColor={C.yellow} onBack={voltarDoInicio}>
            <div style={{background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.25)",borderRadius:12,padding:"11px 14px",marginBottom:16,fontSize:13,lineHeight:1.6}}>
              O pré-planejamento é cobrado à parte. Se o caso tiver viabilidade, o valor é integralmente descontado do serviço principal.{" "}
              <button onClick={()=>setShowRules(true)} style={{background:"none",border:"none",color:C.yellow,fontWeight:700,fontSize:13,cursor:"pointer",textDecoration:"underline",padding:0}}>Ver regras</button>
              <div style={{marginTop:8,fontSize:12,color:C.textSec}}>
                <b style={{color:C.text}}>Arquivo necessário:</b> Tomografia (DICOM) da arcada de interesse
              </div>
            </div>
            <button onClick={()=>setShowPreplanConfirm(true)} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,background:C.dark2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"13px 15px",cursor:"pointer",textAlign:"left",marginBottom:7,color:C.text}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <Search size={16} color={C.textSec}/>
                <div>
                  <div style={{fontSize:14,fontWeight:700}}>Sim — contratar pré-planejamento</div>
                  <div style={{fontSize:13,color:C.textSec,marginTop:2}}>Análise prévia de viabilidade do caso clínico</div>
                </div>
              </div>
              <div style={{fontWeight:900,fontSize:15,color:C.red,flexShrink:0}}>{fmt(P.preplan)}</div>
            </button>
            <button onClick={()=>{set("preplan","nao");if(isGenerico)proxGen(0);else setScreen(etapasAntes[0]??1);}} style={{width:"100%",display:"flex",alignItems:"flex-start",gap:8,background:C.dark2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"13px 15px",cursor:"pointer",textAlign:"left",color:C.text}}>
              <Zap size={16} color={C.textSec}/>
              <div><div style={{fontSize:14,fontWeight:700}}>Não — ir direto ao planejamento</div><div style={{fontSize:13,color:C.textSec,marginTop:2}}>Iniciar o planejamento sem análise prévia</div></div>
            </button>
          </Step>
        )}

        {/* PREPLAN CHECKOUT */}
        {screen==="preplanCO"&&(
          <div style={{display:isDesktop?"grid":"block",gridTemplateColumns:isDesktop?"1.2fr 1fr":"1fr",gap:isDesktop?32:0,alignItems:"start"}}>
          <div>
            {/* Header igual ao resumo */}
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
              <div style={{width:42,height:42,borderRadius:12,background:"rgba(234,179,8,0.08)",display:"flex",alignItems:"center",justifyContent:"center",color:C.yellow}}><Search size={22}/></div>
              <div>
                <div style={{fontSize:18,fontWeight:800}}>Pré-planejamento configurado!</div>
                <div style={{fontSize:13,color:C.textSec}}>Paciente: {patient?.nome||"Não informado"}</div>
              </div>
            </div>
            {/* Card do pré-planejamento — empilhado, igual ao resumo */}
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:10}}>
              <div style={{background:C.dark2,border:`1px solid rgba(234,179,8,0.3)`,borderRadius:12,padding:16,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:4}}>
                    <span style={{fontSize:12,background:C.yellow,color:"#111",padding:"2px 8px",borderRadius:16,fontWeight:700}}>PRÉ-PLANEJAMENTO</span>
                  </div>
                  <div style={{fontSize:13,color:C.textSec}}>{specialty?.name}</div>
                  <div style={{fontWeight:700,fontSize:14,marginTop:2}}>Pré-planejamento</div>
                  <div style={{fontSize:12,color:C.textSec,marginTop:2}}>Prazo: 7 dias corridos · Valor abatido se aprovado</div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8,flexShrink:0}}>
                  <div style={{fontSize:18,fontWeight:900,color:C.yellow}}>{fmt(P.preplan)}</div>
                  <div style={{display:"flex",gap:8}}>
                    <div style={{position:"relative"}}>
                      <button onClick={()=>setScreen(0)}
                        style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(229,34,41,0.18)";e.currentTarget.nextSibling.style.opacity="1";}}
                        onMouseLeave={e=>{e.currentTarget.style.background="rgba(229,34,41,0.08)";e.currentTarget.nextSibling.style.opacity="0";}}>
                        <Pencil size={14} color={C.textSec}/>
                      </button>
                      <div style={{position:"absolute",bottom:"calc(100% + 6px)",right:0,background:"rgba(0,0,0,0.85)",color:"#fff",fontSize:12,fontWeight:600,padding:"4px 8px",borderRadius:8,whiteSpace:"nowrap",pointerEvents:"none",opacity:0,transition:"opacity .15s",zIndex:99}}>Editar</div>
                    </div>
                    <div style={{position:"relative"}}>
                      <button onClick={()=>setConfirmDeleteId("preplan")}
                        style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.2)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(229,34,41,0.22)";e.currentTarget.nextSibling.style.opacity="1";}}
                        onMouseLeave={e=>{e.currentTarget.style.background="rgba(229,34,41,0.08)";e.currentTarget.nextSibling.style.opacity="0";}}>
                        <Trash2 size={14} color={C.red}/>
                      </button>
                      <div style={{position:"absolute",bottom:"calc(100% + 6px)",right:0,background:"rgba(0,0,0,0.85)",color:"#fff",fontSize:12,fontWeight:600,padding:"4px 8px",borderRadius:8,whiteSpace:"nowrap",pointerEvents:"none",opacity:0,transition:"opacity .15s",zIndex:99}}>Remover</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Nota informativa */}
            <div style={{background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:12,padding:"10px 14px",marginBottom:14,fontSize:12,color:C.textSec,lineHeight:1.6}}>
              Após o pagamento, envie os arquivos pelo portal. Se o caso tiver viabilidade, {fmt(P.preplan)} será descontado.{" "}
              <button onClick={()=>setShowRules(true)} style={{background:"none",border:"none",color:C.textSec,fontWeight:700,fontSize:12,cursor:"pointer",textDecoration:"underline",padding:0}}>Ver regras</button>
            </div>
            {/* Total */}
            <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.2)",borderRadius:12,padding:16,marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontWeight:800,fontSize:15}}>Total do pedido</span>
                <span style={{fontSize:22,fontWeight:900,color:C.red}}>{fmt(P.preplan)}</span>
              </div>
            </div>
          </div>
          {/* Coluna checkout */}
          <div style={{position:isDesktop?"sticky":"static",top:isDesktop?80:0,marginTop:isDesktop?0:16}}>
            <InfinitePayCheckout amount={P.preplan} services={[{name:"Pré-planejamento",specialty:"D-CAD",total:P.preplan}]} patient={patient} dentist={dentist} freight={{method:"none",value:0}} couponDiscount={0} profileComplete={profileComplete} onProfileIncomplete={()=>setScreen("profile")} onOrderPending={registerPendingPayment} onBackToDashboard={()=>setScreen("dashboard")}/>
          </div>
          </div>
        )}

        {/* STEP 1 — ODONTOGRAMA ou ARCADA */}
        {screen===1&&(
          service?.usesArch
          /* ── Seleção de arcada (Protocolos / Stackable) ── */
          ? <Step title="Selecione a(s) arcada(s)" sub="Selecione a(s) arcada(s) do caso." badge="Arcada" badgeColor={C.red} onBack={voltarAntesDoBloco1}>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
                {[{key:"sup",label:"Arcada Superior"},{key:"inf",label:"Arcada Inferior"}].map(arc=>{
                  const sel=A.arch[arc.key];
                  return(
                    <button key={arc.key} onClick={()=>setA(a=>({...a,arch:{...a.arch,[arc.key]:!a.arch[arc.key]}}))}
                      style={{width:"100%",display:"flex",alignItems:"center",gap:16,background:sel?"rgba(229,34,41,0.10)":C.dark2,border:`1.5px solid ${sel?C.red:C.border}`,borderRadius:12,padding:"16px 18px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                      <div style={{width:22,height:22,borderRadius:8,background:sel?C.red:C.dark3,border:`2px solid ${sel?C.red:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800}}>
                        {sel?"✓":""}
                      </div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:15,fontWeight:800,color:sel?C.red:"#fff"}}>{arc.label}</div>
                      </div>
                      {service.archAffectsPrice&&sel&&(
                        <div style={{fontSize:13,fontWeight:800,color:C.textSec,flexShrink:0}}>+{fmt(service.price)}</div>
                      )}
                    </button>
                  );
                })}
              </div>
              {(A.arch.sup||A.arch.inf)&&(
                <div style={{background:C.dark3,borderRadius:12,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:13,color:C.textSec}}>{[A.arch.sup&&"Superior",A.arch.inf&&"Inferior"].filter(Boolean).join(" + ")}</span>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:13,color:C.textSec,marginBottom:2}}>Subtotal</div>
                    <span style={{fontSize:16,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
                  </div>
                </div>
              )}
              <Btn disabled={!A.arch.sup&&!A.arch.inf} onClick={()=>setScreen("implantQty")}>Continuar — Quantidade de implantes</Btn>
            </Step>
          /* ── Odontograma (Guiada Unitária / Parcial) ── */
          : <Step title="Selecione o(s) dente(s) no odontograma"
              sub={service?.exactQty
                ?`Selecione exatamente ${service.exactQty} dente${service.exactQty>1?"s":""} para marcar os implantes.`
                :"Selecione o dente do implante."}
              badge="Dentes" badgeColor={C.red} onBack={voltarAntesDoBloco1}>
              {/* Contador de seleção */}
              {(()=>{
                const isParcial=!!service?.priceByQty;
                const supCount=A.teeth.filter(t=>SUP_ALL.includes(t)).length;
                const infCount=A.teeth.filter(t=>!SUP_ALL.includes(t)).length;
                if(isParcial){
                  const pbyq=serviceType==="planOnly"&&service?.planOnly?.priceByQty?service.planOnly.priceByQty:service.priceByQty;
                  const supValid=supCount>=2;
                  const infValid=infCount>=2;
                  const supPrice=supValid?(pbyq[Math.min(supCount,8)]||0):0;
                  const infPrice=infValid?(pbyq[Math.min(infCount,8)]||0):0;
                  const total=supPrice+infPrice;
                  return(
                    <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:12,padding:"12px 14px",marginBottom:14}}>
                      <div style={{fontSize:13,fontWeight:700,color:C.textSec,marginBottom:8,letterSpacing:.5}}>SELEÇÃO DE IMPLANTES</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
                        <div style={{background:supValid?"rgba(34,197,94,0.08)":"rgba(255,255,255,0.04)",border:`1px solid ${supValid?"rgba(34,197,94,0.3)":C.border}`,borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                          <div style={{fontSize:12,color:C.textSec,marginBottom:2}}>Arcada Superior</div>
                          <div style={{fontSize:20,fontWeight:900,color:supValid?C.green:C.textSec}}>{supCount}</div>
                          <div style={{fontSize:12,color:supValid?C.green:C.textSec}}>{supValid?`${fmt(supPrice)}`:"mín. 2"}</div>
                        </div>
                        <div style={{background:infValid?"rgba(34,197,94,0.08)":"rgba(255,255,255,0.04)",border:`1px solid ${infValid?"rgba(34,197,94,0.3)":C.border}`,borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                          <div style={{fontSize:12,color:C.textSec,marginBottom:2}}>Arcada Inferior</div>
                          <div style={{fontSize:20,fontWeight:900,color:infValid?C.green:C.textSec}}>{infCount}</div>
                          <div style={{fontSize:12,color:infValid?C.green:C.textSec}}>{infValid?`${fmt(infPrice)}`:"mín. 2"}</div>
                        </div>
                      </div>
                      {total>0&&(
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:8,borderTop:`1px solid ${C.border}`}}>
                          <span style={{fontSize:12,color:C.textSec}}>Total estimado</span>
                          <span style={{fontSize:16,fontWeight:900,color:C.red}}>{fmt(applyDiscount(total))}</span>
                        </div>
                      )}
                      {A.teeth.length===0&&<div style={{fontSize:13,color:C.textSec,textAlign:"center",marginTop:4}}>Selecione os dentes no odontograma (mín. 2 por arcada)</div>}
                    </div>
                  );
                }
                if(service?.exactQty){
                  const limit=service.exactQty;
                  const hasSupInf=supCount>0&&infCount>0;
                  const total=A.teeth.length;
                  return(
                    <div style={{background:hasSupInf?"rgba(234,179,8,0.08)":total===limit?"rgba(34,197,94,0.08)":"rgba(229,34,41,0.06)",border:`1px solid ${hasSupInf?"rgba(234,179,8,0.35)":total===limit?"rgba(34,197,94,0.3)":"rgba(229,34,41,0.18)"}`,borderRadius:12,padding:"10px 14px",marginBottom:14}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:hasSupInf?6:0}}>
                        <span style={{fontSize:13,color:C.textSec}}>
                          {total===0?"Nenhum dente selecionado":hasSupInf?`Superior: ${supCount}/${limit} · Inferior: ${infCount}/${limit}`:`${total}/${limit} dente${limit>1?"s":""}`}
                        </span>
                        <span style={{fontSize:13,fontWeight:800,color:hasSupInf?C.yellow:total===limit?C.green:C.red}}>
                          {hasSupInf?`×2 guias`:`${total}/${limit}`}
                        </span>
                      </div>
                      {hasSupInf&&<div style={{fontSize:13,color:C.yellow,display:"flex",alignItems:"center",gap:5}}><AlertTriangle size={11}/> Ambas as arcadas — valor dobrado</div>}
                    </div>
                  );
                }
                return null;
              })()}
              <Odontogram selected={A.teeth} onToggle={toggleTooth}/>
              {/* Aviso de limite atingido */}
              {A.teeth.length>0&&(()=>{
                const maxPerArc=service?.priceByQty?8:(service?.exactQty||service?.maxTeeth||1);
                const supCount=A.teeth.filter(t=>SUP_ALL.includes(t)).length;
                const infCount=A.teeth.filter(t=>!SUP_ALL.includes(t)).length;
                const supFull=supCount>=maxPerArc;
                const infFull=infCount>=maxPerArc;
                if(!supFull&&!infFull) return null;
                return(
                  <div style={{background:"rgba(234,179,8,0.06)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:8,padding:"7px 12px",marginBottom:8,fontSize:13,color:C.yellow,display:"flex",alignItems:"center",gap:8}}>
                    <AlertTriangle size={12}/>
                    {supFull&&infFull?"Limite atingido nas duas arcadas.":supFull?"Limite atingido na arcada superior.":"Limite atingido na arcada inferior."}
                    {" "}Clique em um dente marcado para desselecioná-lo.
                  </div>
                );
              })()}
              {(()=>{
                const isParcial=!!service?.priceByQty;
                const supCount=A.teeth.filter(t=>SUP_ALL.includes(t)).length;
                const infCount=A.teeth.filter(t=>!SUP_ALL.includes(t)).length;
                const parcialReady=isParcial&&(supCount>=2||infCount>=2);
                const fixedReady=!isParcial&&(service?.exactQty?A.teeth.length===service.exactQty:A.teeth.length>0);
                const isReady=parcialReady||fixedReady;
                const remaining=isParcial
                  ?`Selecione ao menos 2 dentes em uma arcada`
                  :`Selecione ${(service?.exactQty||1)-A.teeth.length} dente${((service?.exactQty||1)-A.teeth.length)>1?"s":""}`;
                return(
                  <Btn disabled={!isReady} onClick={()=>{
                    if(isParcial){
                      const anteriorSup=[11,12,13,21,22,23];
                      const hasAnterior=A.teeth.some(t=>anteriorSup.includes(t));
                      setScreen(hasAnterior?"protoCompl":2);
                    } else {
                      setScreen(2);
                    }
                  }}>
                    {isReady?(isParcial?"Continuar":"Continuar — Marca do Implante"):remaining}
                  </Btn>
                );
              })()}
            </Step>
        )}

        {/* ════════════════════════════════
            ETAPA PERSONALIZADA (Admin → Serviços → Etapas personalizadas)
        ════════════════════════════════ */}
        {ehEtapaPers(screen)&&etapasDef[screen.slice(2)]&&(()=>{
          const id=screen.slice(2);
          const e=etapasDef[id];
          const escolhas=A.etapas?.[id]||[];
          const multipla=e.tipo==="multipla";
          const marcar=opId=>setA(a=>{
            const atual=a.etapas?.[id]||[];
            const nova=multipla?(atual.includes(opId)?atual.filter(x=>x!==opId):[...atual,opId]):[opId];
            return {...a,etapas:{...(a.etapas||{}),[id]:nova}};
          });
          const pode=!e.obrigatoria||escolhas.length>0;
          const unidadeQtd=service?.usesArch||service?.fluxo==="arch"?"arcada":"dente";
          return(
            <Step title={e.pergunta} sub={[e.ajuda,multipla?"Você pode marcar mais de uma opção.":"",!e.obrigatoria?"Opcional.":""].filter(Boolean).join(" ")}
              badge={e.titulo} badgeColor={C.red} onBack={()=>antEtapa(screen)}>
              <div role={multipla?"group":"radiogroup"} aria-label={e.pergunta} style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
                {e.opcoes.map(o=>{
                  const sel=escolhas.includes(o.id);
                  const valor=e.cobrada&&o.acrescimo>0?`+ ${fmt(applyDiscount(o.acrescimo))}${o.cobranca==="quantidade"?` por ${unidadeQtd}`:""}`:"";
                  return(
                    <button key={o.id} type="button" role={multipla?"checkbox":"radio"} aria-checked={sel} onClick={()=>marcar(o.id)}
                      style={{width:"100%",display:"flex",alignItems:"center",gap:14,background:sel?"rgba(229,34,41,0.10)":C.dark2,border:`1.5px solid ${sel?C.red:C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                      <div style={{width:22,height:22,borderRadius:multipla?6:11,background:sel?C.red:C.dark3,border:`2px solid ${sel?C.red:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800}}>{sel?"✓":""}</div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:15,fontWeight:800,color:sel?"#fff":C.text}}>{o.rotulo}</div>
                        {o.descricao&&<div style={{fontSize:13,color:C.textSec,marginTop:2}}>{o.descricao}</div>}
                      </div>
                      {valor&&<div style={{fontSize:13,fontWeight:800,color:C.green,flexShrink:0,textAlign:"right"}}>{valor}</div>}
                    </button>
                  );
                })}
              </div>
              {e.cobrada&&(
                <div style={{background:C.dark3,borderRadius:12,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:13,color:C.textSec}}>Subtotal</span>
                  <span style={{fontSize:16,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
                </div>
              )}
              <Btn disabled={!pode} onClick={()=>proxEtapa(screen)}>{pode?(escolhas.length||e.obrigatoria?"Continuar":"Pular esta etapa"):"Escolha uma opção para continuar"}</Btn>
            </Step>
          );
        })()}

        {/* ════════════════════════════════
            DENTES / ARCADA — serviços fora da Implantodontia (campo Fluxo no Admin)
        ════════════════════════════════ */}
        {screen==="gSel"&&isGenerico&&(()=>{
          const porArcada=service?.fluxo==="arch";
          const limite=service?.maxTeeth||0;
          const pronto=porArcada?(A.arch.sup||A.arch.inf):A.teeth.length>0;
          const cobraArcada=porArcada&&["arco","arcada"].includes(service?.unidade);
          // Tabela "preço total por quantidade" do Admin (desconto por quantidade)
          const tabQ=(serviceType==="planOnly"?service?.planOnly?.priceByQty:(service?.tabelaQtd||service?.priceByQty))||{};
          const faixas=Object.entries(tabQ).map(([q,v])=>[Number(q),Number(v)]).filter(([q,v])=>q>0&&v>0).sort((x,y)=>x[0]-y[0]);
          const textoFaixas=faixas.length?faixas.map(([q,v])=>`${q} ${porArcada?(q>1?"arcadas":"arcada"):(q>1?"dentes":"dente")}: ${fmt(applyDiscount(v))}`).join(" · "):"";
          return(
            <Step title={porArcada?"Selecione a(s) arcada(s)":"Selecione o(s) dente(s)"}
              sub={textoFaixas?`Valores por quantidade — ${textoFaixas}`:porArcada?(cobraArcada?"O valor é cobrado por arcada selecionada.":"Informe a(s) arcada(s) do caso."):(service?.precoPorDente?"O valor é cobrado por dente selecionado.":limite?`Selecione até ${limite} dente${limite>1?"s":""}.`:"Selecione os dentes do caso.")}
              badge={porArcada?"Arcada":"Dentes"} badgeColor={C.red} onBack={()=>antGen("gSel")}>
              {porArcada?(
                <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
                  {[{key:"sup",label:"Arcada Superior"},{key:"inf",label:"Arcada Inferior"}].map(arc=>{
                    const sel=A.arch[arc.key];
                    return(
                      <button key={arc.key} onClick={()=>setA(a=>({...a,arch:{...a.arch,[arc.key]:!a.arch[arc.key]}}))} aria-pressed={sel}
                        style={{width:"100%",display:"flex",alignItems:"center",gap:16,background:sel?"rgba(229,34,41,0.10)":C.dark2,border:`1.5px solid ${sel?C.red:C.border}`,borderRadius:12,padding:"16px 18px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                        <div style={{width:22,height:22,borderRadius:8,background:sel?C.red:C.dark3,border:`2px solid ${sel?C.red:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800}}>{sel?"✓":""}</div>
                        <div style={{flex:1,fontSize:15,fontWeight:800,color:sel?C.red:"#fff"}}>{arc.label}</div>
                        {cobraArcada&&!faixas.length&&<div style={{fontSize:13,fontWeight:800,color:C.textSec,flexShrink:0}}>{fmt(applyDiscount(service.price))}</div>}
                      </button>
                    );
                  })}
                </div>
              ):(
                <div style={{marginBottom:16}}>
                  {/* Seleções rápidas do Admin (ex.: 13 a 23); só as que cabem no Máx. dentes */}
                  {(()=>{
                    const atalhos=(service?.selecoesDentes||[]).filter(x=>x.dentes?.length&&(!limite||x.dentes.length<=limite));
                    if(!atalhos.length)return null;
                    const igual=(x)=>x.dentes.length===A.teeth.length&&x.dentes.every(d=>A.teeth.includes(d));
                    return(
                      <div style={{marginBottom:12}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.textSec,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:8}}>Seleção rápida</div>
                        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                          {atalhos.map((x,i)=>{
                            const on=igual(x);
                            return(
                              <button key={i} type="button" aria-pressed={on} onClick={()=>setA(a=>({...a,teeth:on?[]:[...x.dentes]}))}
                                title={x.dentes.join(", ")}
                                style={{minHeight:40,padding:"0 16px",borderRadius:20,fontSize:14,fontWeight:800,cursor:"pointer",border:`1.5px solid ${on?C.red:C.border}`,background:on?"rgba(229,34,41,0.12)":C.dark2,color:on?"#fff":C.text}}>
                                {x.nome}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                  <Odontogram selected={A.teeth} onToggle={n=>setA(a=>a.teeth.includes(n)?{...a,teeth:a.teeth.filter(t=>t!==n)}:(limite&&a.teeth.length>=limite?a:{...a,teeth:[...a.teeth,n]}))}/>
                  <div style={{fontSize:13,color:limite&&A.teeth.length>=limite?C.yellow:C.textSec,textAlign:"center",marginTop:8}}>
                    {A.teeth.length===0?"Nenhum dente selecionado":`${A.teeth.length} dente${A.teeth.length>1?"s":""}${limite?` de ${limite}`:""}: ${[...A.teeth].sort((x,y)=>x-y).join(", ")}`}
                    {limite>0&&A.teeth.length>=limite&&" · limite atingido"}
                  </div>
                </div>
              )}
              {pronto&&(
                <div style={{background:C.dark3,borderRadius:12,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:13,color:C.textSec}}>Subtotal</span>
                  <span style={{fontSize:16,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
                </div>
              )}
              <Btn disabled={!pronto} onClick={()=>proxGen("gSel")}>{pronto?"Continuar":porArcada?"Selecione ao menos uma arcada":"Selecione ao menos um dente"}</Btn>
            </Step>
          );
        })()}

        {/* STEP 1b — TIPO DE CASO (Protocolo) */}
        {screen==="implantQty"&&service?.usesArch&&(()=>{
          const bothArches=A.arch.sup&&A.arch.inf;
          const opts=[
            {qty:4,label:"ALL-ON-4",sub:"4 implantes"},
            {qty:5,label:"ALL-ON-X",sub:"5 implantes"},
            {qty:6,label:"ALL-ON-6",sub:"6 implantes"},
          ];
          const getVal=(arc)=>bothArches?(typeof A.implantQty==="object"?A.implantQty?.[arc]||null:null):A.implantQty;
          const setVal=(arc,qty)=>setA(a=>({...a,implantQty:bothArches?{...(typeof a.implantQty==="object"?a.implantQty:{sup:null,inf:null}),[arc]:qty}:qty}));
          const isReady=bothArches?(getVal("sup")!==null&&getVal("inf")!==null):A.implantQty!==null;

          return(
            <Step title="Tipo de caso" sub={bothArches?"Selecione o tipo de caso para cada arcada.":"Selecione a quantidade de implantes planejada."} badge="Tipo de Caso" badgeColor={C.red} onBack={()=>setScreen(1)}>
              {bothArches
                /* ── DUAS ARCADAS: coluna por arcada ── */
                ?<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
                  {[{arc:"sup",label:"Superior"},{arc:"inf",label:"Inferior"}].map(({arc,label})=>(
                    <div key={arc} style={{display:"flex",flexDirection:"column",gap:8}}>
                      {/* Cabeçalho da coluna */}
                      <div style={{background:`rgba(229,34,41,0.08)`,border:"1px solid rgba(229,34,41,0.18)",borderRadius:8,padding:"6px 10px",textAlign:"center"}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:.5}}>ARCADA {label.toUpperCase()}</div>
                        {getVal(arc)&&<div style={{fontSize:13,color:C.textSec,fontWeight:600,marginTop:1}}>{opts.find(o=>o.qty===getVal(arc))?.label}</div>}
                      </div>
                      {/* 3 opções empilhadas */}
                      {opts.map(opt=>{
                        const sel=getVal(arc)===opt.qty;
                        return(
                          <button key={opt.qty} onClick={()=>setVal(arc,opt.qty)}
                            style={{width:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,background:sel?"rgba(229,34,41,0.12)":C.dark2,border:`2px solid ${sel?C.red:C.border}`,borderRadius:12,padding:"12px 8px",cursor:"pointer",color:C.text,transition:"border-color .15s,background .15s",position:"relative"}}>
                            {sel&&<div style={{position:"absolute",top:5,right:5,width:14,height:14,borderRadius:"50%",background:C.red,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:"#fff",fontWeight:800}}>✓</div>}
                            <div style={{fontSize:13,fontWeight:900,color:sel?C.red:"#fff"}}>{opt.label}</div>
                            <div style={{fontSize:12,color:C.textSec}}>{opt.sub}</div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
                /* ── ARCADA ÚNICA: lista 1×1 ── */
                :<div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
                  {opts.map(opt=>{
                    const sel=A.implantQty===opt.qty;
                    return(
                      <button key={opt.qty} onClick={()=>setA(a=>({...a,implantQty:opt.qty}))}
                        style={{width:"100%",display:"flex",alignItems:"center",gap:16,background:sel?"rgba(229,34,41,0.12)":C.dark2,border:`2px solid ${sel?C.red:C.border}`,borderRadius:12,padding:"16px 18px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                        <div style={{width:56,height:52,borderRadius:12,background:sel?C.red:"rgba(229,34,41,0.08)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                          <span style={{fontSize:14,fontWeight:900,color:sel?"#fff":C.red}}>{opt.label}</span>
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:16,fontWeight:800,color:sel?C.red:"#fff"}}>{opt.label}</div>
                          <div style={{fontSize:12,color:C.textSec,marginTop:2}}>{opt.sub} na arcada selecionada</div>
                        </div>
                        {sel&&<div style={{width:22,height:22,borderRadius:"50%",background:C.red,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800,flexShrink:0}}>✓</div>}
                      </button>
                    );
                  })}
                </div>
              }
              {/* Resumo */}
              {isReady&&(
                <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:12,padding:"10px 14px",marginBottom:14}}>
                  {bothArches
                    ?<>
                      <div style={{fontSize:12,color:C.textSec}}>Superior: <b style={{color:C.textSec}}>{opts.find(o=>o.qty===getVal("sup"))?.label}</b> · {getVal("sup")} implantes</div>
                      <div style={{fontSize:12,color:C.textSec,marginTop:3}}>Inferior: <b style={{color:C.textSec}}>{opts.find(o=>o.qty===getVal("inf"))?.label}</b> · {getVal("inf")} implantes</div>
                      <div style={{fontSize:12,color:C.textSec,fontWeight:700,marginTop:6,borderTop:`1px solid rgba(229,34,41,0.12)`,paddingTop:6}}>Total: {(getVal("sup")||0)+(getVal("inf")||0)} implantes</div>
                    </>
                    :<div style={{fontSize:12,color:C.textSec}}>{opts.find(o=>o.qty===A.implantQty)?.label} · {A.implantQty} implantes na arcada selecionada</div>
                  }
                </div>
              )}
              <Btn disabled={!isReady} onClick={()=>isStackable?setScreen(2):setScreen("protoCompl")}>
                {isStackable?"Continuar — Marca do Implante":"Continuar — Serviço complementar"}
              </Btn>
            </Step>
          );
        })()}

        {/* STEP — SERVIÇO COMPLEMENTAR (Protocolo e Parcial) */}
        {screen==="protoCompl"&&(service?.usesArch||isParcial)&&(
          <Step title="Serviço complementar" sub="Opcional. Adicione o planejamento digital do sorriso para orientar o posicionamento dos implantes." badge="Serviço Complementar" badgeColor={C.red} onBack={()=>isParcial?setScreen(1):setScreen("implantQty")}>
            {/* Card do serviço complementar */}
            <div style={{marginBottom:16}}>
              <button onClick={()=>setA(a=>({...a,dsd3dAddon:!a.dsd3dAddon}))}
                style={{width:"100%",display:"flex",flexDirection:"column",background:A.dsd3dAddon?"rgba(34,197,94,0.06)":C.dark2,border:`2px solid ${A.dsd3dAddon?C.green:C.border}`,borderRadius:12,padding:0,cursor:"pointer",textAlign:"left",overflow:"hidden",transition:"border-color .15s,background .15s"}}>
                <div style={{height:3,background:A.dsd3dAddon?C.green:"#EA580C",width:"100%"}}/>
                <div style={{padding:"14px 16px",display:"flex",gap:12,alignItems:"flex-start"}}>
                  {/* Checkbox */}
                  <div style={{width:24,height:24,borderRadius:8,background:A.dsd3dAddon?C.green:C.dark3,border:`2px solid ${A.dsd3dAddon?C.green:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#111",fontSize:13,fontWeight:800,marginTop:2}}>
                    {A.dsd3dAddon?"✓":""}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    {/* Nome + preço */}
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8,marginBottom:6}}>
                      <div>
                        <div style={{fontWeight:800,fontSize:15,color:A.dsd3dAddon?C.green:"#fff",lineHeight:1.3}}>
                          Planejamento Digital do Sorriso 3D{isParcial?" — Até 6 Dentes":""}
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginTop:3,flexWrap:"wrap"}}>
                          <div style={{fontSize:13,color:"#EA580C",fontWeight:600}}>Estética Dental · Somente Planejamento</div>
                          {isParcial&&(
                            <span style={{fontSize:12,fontWeight:800,background:"rgba(34,197,94,0.12)",color:C.green,padding:"2px 8px",borderRadius:16,border:"1px solid rgba(34,197,94,0.3)",letterSpacing:.3}}>RECOMENDADO</span>
                          )}
                          {service?.id==="proto_parc"&&(
                            <span style={{fontSize:12,fontWeight:800,background:"rgba(229,34,41,0.15)",color:C.red,padding:"2px 8px",borderRadius:16,border:"1px solid rgba(229,34,41,0.3)",letterSpacing:.3}}>ALTAMENTE RECOMENDADO</span>
                          )}
                          {service?.id==="proto_total"&&(
                            <span style={{fontSize:12,fontWeight:800,background:"rgba(34,197,94,0.12)",color:C.green,padding:"2px 8px",borderRadius:16,border:"1px solid rgba(34,197,94,0.3)",letterSpacing:.3}}>RECOMENDADO</span>
                          )}
                        </div>
                        {/* Destaque para a Parcial */}
                        {isParcial&&(
                          <div style={{fontSize:13,color:C.yellow,background:"rgba(234,179,8,0.06)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:8,padding:"6px 10px",marginTop:8,lineHeight:1.5}}>
                            ⭐ Recomendado para casos que envolvam dentes anteriores superiores e que tenham alta demanda estética.
                          </div>
                        )}
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <div style={{fontSize:13,color:C.textSec,marginBottom:2}}>adicional</div>
                        <div style={{fontWeight:900,fontSize:16,color:A.dsd3dAddon?C.green:C.textSec}}>+{fmt(P.dsd3dProto)}</div>
                      </div>
                    </div>
                    {/* Descrição */}
                    <div style={{fontSize:12,color:C.textSec,lineHeight:1.6,marginBottom:10}}>
                      Criação do projeto digital da futura prótese em 3D para orientar o posicionamento ideal dos implantes. Entregue como arquivo digital (Somente Planejamento), integrado ao planejamento cirúrgico.
                    </div>
                    {/* Exames + Incluso */}
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                      <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:8,padding:"7px 10px"}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:.5,marginBottom:5,display:"flex",alignItems:"center",gap:4}}>
                          <FileText size={10} color={C.textSec}/> ARQUIVOS NECESSÁRIOS
                        </div>
                        {["Protocolo fotográfico (JPEG)","Modelo digital das arcadas (arquivo STL)"].map((ex,i)=>(
                          <div key={i} style={{fontSize:13,color:C.textSec,display:"flex",alignItems:"flex-start",gap:5,marginBottom:3}}>
                            <span style={{color:C.textSec,flexShrink:0}}>·</span>{ex}
                          </div>
                        ))}
                      </div>
                      <div style={{background:"rgba(34,197,94,0.05)",border:"1px solid rgba(34,197,94,0.2)",borderRadius:8,padding:"7px 10px"}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.green,letterSpacing:.5,marginBottom:5,display:"flex",alignItems:"center",gap:4}}>
                          <CheckCircle size={10} color={C.green}/> O QUE ESTÁ INCLUSO
                        </div>
                        {["Projeto 3D da futura prótese","Arquivo digital para orientação do protocolo","A definir — itens serão atualizados em breve"].map((item,i)=>(
                          <div key={i} style={{fontSize:13,color:C.textSec,display:"flex",alignItems:"flex-start",gap:5,marginBottom:3}}>
                            <span style={{color:C.green,flexShrink:0}}>✓</span>{item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            </div>
            {/* Resumo */}
            {A.dsd3dAddon&&(
              <div style={{background:"rgba(34,197,94,0.06)",border:"1px solid rgba(34,197,94,0.2)",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:12,color:C.green,fontWeight:600}}>✓ Planejamento Digital do Sorriso 3D incluído</span>
                <span style={{fontSize:13,fontWeight:800,color:C.green}}>+{fmt(P.dsd3dProto)}</span>
              </div>
            )}
            <Btn onClick={()=>{
              if(!A.dsd3dAddon&&(service?.id==="proto_total"||service?.id==="proto_parc"||isParcial)){
                setShowProtoWarning(true);
              } else {
                setScreen(2);
              }
            }}>
              {A.dsd3dAddon?"Continuar — Marca do Implante":"Pular e continuar — Marca do Implante"}
            </Btn>
          </Step>
        )}

        {/* STEP 2 — MARCA */}
        {screen===2&&(
          <Step title="Qual a marca do implante?" sub="O kit e o modelo serão filtrados pela marca selecionada." badge="Marca do Implante" badgeColor={C.red} onBack={()=>{
            if(isProto) return setScreen("protoCompl");
            if(isParcial){
              const anteriorSup=[11,12,13,21,22,23];
              return setScreen(A.teeth.some(t=>anteriorSup.includes(t))?"protoCompl":1);
            }
            setScreen(1);
          }}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
              {BRANDS.map(b=>{
                const sel=A.brand===b;
                const hasFee=!!(service?.brandFees?.[b]||(b==="STRAUMANN"?P.strauAdd:0));
                return(
                  <button key={b} onClick={()=>setA(a=>({...a,brand:b,kit:null,model:null,modelText:""}))}
                    style={{background:sel?"rgba(229,34,41,0.12)":C.dark2,border:`1.5px solid ${sel?C.red:C.border}`,borderRadius:12,padding:"13px 13px",cursor:"pointer",textAlign:"left",color:sel?C.red:C.text,transition:"border-color .15s,background .15s"}}>
                    <div style={{fontWeight:700,fontSize:14,marginBottom:4}}>{b}</div>
                    <div style={{fontSize:13,color:C.textSec}}>{kitsFor(b).length} kit(s)</div>
                  </button>
                );
              })}
            </div>
            {/* Aviso de valor diferenciado apenas após selecionar Straumann */}
            {A.brand==="STRAUMANN"&&(
              <div style={{background:"rgba(234,179,8,0.06)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
                <AlertTriangle size={14} color={C.yellow}/>
                <div style={{fontSize:12,color:C.textSec}}>Esta marca possui valor diferenciado. O adicional será exibido no resumo do pedido.</div>
              </div>
            )}
            <Btn disabled={!A.brand} onClick={()=>setScreen(3)}>Continuar — Kit cirúrgico</Btn>
          </Step>
        )}

        {/* STEP 3 — KIT */}
        {screen===3&&(
          <Step title={`Kit cirúrgico — ${A.brand}`} sub="Os modelos disponíveis serão filtrados pelo kit." badge="Kit Cirúrgico" badgeColor={C.red} onBack={()=>setScreen(2)}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
              {kitsFor(A.brand).map(kit=>(
                <button key={kit} onClick={()=>setA(a=>({...a,kit,model:null,modelText:""}))}
                  style={{background:A.kit===kit?"rgba(229,34,41,0.12)":C.dark2,border:`1.5px solid ${A.kit===kit?C.red:C.border}`,borderRadius:12,padding:"13px 12px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                  <div style={{fontWeight:700,fontSize:13,color:A.kit===kit?C.red:C.text,marginBottom:3}}>{kit}</div>
                  <div style={{fontSize:13,color:C.textSec}}>{modelsFor(A.brand,kit).length} modelo(s)</div>
                  {A.kit===kit&&<div style={{fontSize:12,color:C.red,fontWeight:700,marginTop:4}}>✓ Selecionado</div>}
                </button>
              ))}
            </div>
            {A.brand==="STRAUMANN"&&A.kit&&<div style={{background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.25)",borderRadius:12,padding:"10px 14px",marginBottom:12,fontSize:13}}>Adicional Straumann: +{fmt(P.strauAdd)}</div>}
            <Btn disabled={!A.kit} onClick={()=>setScreen(4)}>Continuar — Modelo do implante</Btn>
          </Step>
        )}

        {/* STEP 4 — MODELO */}
        {screen===4&&(
          <Step title={`Modelo — ${A.kit}`} sub={`Modelos compatíveis com ${A.kit} · ${A.brand}.`} badge="Modelo do Implante" badgeColor={C.red} onBack={()=>setScreen(3)}>
            {modelsFor(A.brand,A.kit).length>0
              ?<><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
                {modelsFor(A.brand,A.kit).map(model=>(
                  <button key={model} onClick={()=>set("model",model)}
                    style={{background:A.model===model?"rgba(229,34,41,0.12)":C.dark2,border:`1.5px solid ${A.model===model?C.red:C.border}`,borderRadius:12,padding:"13px 12px",cursor:"pointer",textAlign:"left",color:A.model===model?C.red:C.text,fontWeight:A.model===model?700:400,fontSize:13,transition:"border-color .15s,background .15s"}}>
                    <div style={{fontWeight:700,fontSize:13,color:A.model===model?C.red:C.text,marginBottom:3,wordBreak:"break-word"}}>{model}</div>
                    {A.model===model&&<div style={{fontSize:12,color:C.red,fontWeight:700,marginTop:4}}>✓ Selecionado</div>}
                  </button>
                ))}
              </div></>
              :<><div style={{background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.25)",borderRadius:12,padding:"10px 14px",marginBottom:12,fontSize:13}}>Informe o modelo manualmente.</div>
              <input value={A.modelText} onChange={e=>set("modelText",e.target.value)} placeholder="Ex: BLT Ø 4.1 mm"
                style={{width:"100%",background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box",marginBottom:14}}/></>
            }
            <Btn disabled={modelsFor(A.brand,A.kit).length>0?!A.model:!A.modelText.trim()} onClick={()=>isStackable?sairBloco(6):setScreen(5)}>
              {isStackable?"Continuar — Prazo de planejamento":"Continuar — Serviços Adicionais"}
            </Btn>
          </Step>
        )}

        {/* STEP 5 — SERVIÇOS ADICIONAIS */}
        {screen===5&&service?.id==="stackable"&&(
          <Step title="Serviços adicionais" sub="O Stackable Guide já contempla todos os serviços adicionais." badge="Serviços Adicionais" badgeColor={C.green} onBack={()=>setScreen(4)}>
            <div style={{background:"rgba(34,197,94,0.06)",border:"1px solid rgba(34,197,94,0.25)",borderRadius:12,padding:"16px",marginBottom:20}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <CheckCircle size={20} color={C.green}/>
                <div style={{fontSize:15,fontWeight:800,color:C.green}}>Serviços adicionais já inclusos</div>
              </div>
              <div style={{fontSize:13,color:C.textSec,lineHeight:1.7}}>
                O Stackable Guide é um serviço completo que já contempla todos os itens adicionais. Não há serviços opcionais a selecionar nesta etapa.
              </div>
            </div>
            <div style={{padding:"11px 14px",background:C.dark3,borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <span style={{fontSize:13,color:C.textSec}}>Subtotal estimado</span>
              <span style={{fontSize:18,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
            </div>
            <Btn onClick={()=>sairBloco(6)}>{etapasDepois.length?"Continuar":"Continuar — Prazo de planejamento"}</Btn>
          </Step>
        )}
        {screen===5&&service?.id!=="stackable"&&(
          <Step title="Serviços adicionais" sub={service?.usesArch?"Selecione os serviços adicionais para o protocolo.":"Selecione quais dentes receberão cada serviço adicional."} badge="Serviços Adicionais" badgeColor={C.green} onBack={()=>setScreen(4)}>
            {/* Tags Somente Planejamento */}
            {serviceType==="planOnly"&&(
              <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
                <span style={{fontSize:13,fontWeight:700,background:"rgba(234,179,8,0.12)",color:C.yellow,padding:"4px 12px",borderRadius:16,border:"1px solid rgba(234,179,8,0.3)",letterSpacing:.3}}>SOMENTE ARQUIVO DIGITAL</span>
                <span style={{fontSize:13,fontWeight:700,background:"rgba(229,34,41,0.08)",color:C.red,padding:"4px 12px",borderRadius:16,border:"1px solid rgba(229,34,41,0.25)",letterSpacing:.3}}>NÃO INCLUI IMPRESSÃO</span>
              </div>
            )}
            {service?.usesArch
            /* ── PROTOCOLO: complementar único por arcada ── */
            ? (()=>{
                const archCount=(A.arch.sup?1:0)+(A.arch.inf?1:0)||1;
                const compsList=[
                  {id:"proto_captura",label:"Prótese Protocolo Provisória para Captura",price:350,desc:"Prótese provisória imediata para captura do protocolo. Cobrado por arcada.",unit:"arcada"},
                ];
                return compsList.map(c=>{
                  const rawSel=(A.comps[c.id]||0)>0;
                  const requiresDsd=service?.id==="proto_total";
                  const locked=requiresDsd&&!A.dsd3dAddon;
                  const sel=rawSel&&!locked;
                  // Para proto_parc: não disponível — redirecionar para Stackable Guide
                  const unavailableParc=service?.id==="proto_parc";
                  const isLocked=locked||unavailableParc;
                  return(
                    <div key={c.id}>
                    <button onClick={()=>{if(isLocked)return;setA(a=>({...a,comps:{...a.comps,[c.id]:sel?0:archCount}}));}}                      style={{width:"100%",display:"flex",alignItems:"flex-start",gap:12,background:isLocked?"rgba(255,255,255,0.02)":sel?"rgba(34,197,94,0.08)":C.dark2,border:`1.5px solid ${isLocked?"rgba(255,255,255,0.07)":sel?C.green:C.border}`,borderRadius:12,padding:"16px 16px",cursor:isLocked?"not-allowed":"pointer",textAlign:"left",marginBottom:isLocked?6:10,color:C.text,opacity:isLocked?0.5:1}}>
                      <div style={{width:22,height:22,borderRadius:8,background:sel?C.green:C.dark3,border:`2px solid ${sel?C.green:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:sel?"#111":"transparent",fontSize:12,fontWeight:800,marginTop:1}}>{sel?"✓":""}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,fontWeight:700,color:isLocked?C.textSec:sel?C.green:C.text,marginBottom:3}}>{c.label}</div>
                        <div style={{fontSize:13,color:C.textSec,lineHeight:1.5}}>{c.desc}</div>
                        {sel&&archCount>1&&(
                      <div style={{marginTop:6}}>
                        <div style={{fontSize:13,color:C.green,fontWeight:600,marginBottom:4}}>Selecionado para {archCount} arcadas:</div>
                        <div style={{display:"flex",gap:8}}>
                          {A.arch.sup&&<div
                            onClick={e=>{e.stopPropagation();setA(a=>({...a,comps:{...a.comps,[c.id]:a.comps[c.id]===2?1:2}}));}}
                            style={{fontSize:12,fontWeight:700,padding:"3px 9px",borderRadius:16,cursor:"pointer",
                              background:A.comps[c.id]>=1?"rgba(34,197,94,0.2)":"rgba(255,255,255,0.05)",
                              border:`1px solid ${A.comps[c.id]>=1?C.green:"rgba(255,255,255,0.1)"}`,
                              color:A.comps[c.id]>=1?C.green:C.textSec}}>
                            Superior
                          </div>}
                          {A.arch.inf&&<div
                            onClick={e=>{e.stopPropagation();setA(a=>({...a,comps:{...a.comps,[c.id]:a.comps[c.id]===2?1:2}}));}}
                            style={{fontSize:12,fontWeight:700,padding:"3px 9px",borderRadius:16,cursor:"pointer",
                              background:A.comps[c.id]===2?"rgba(34,197,94,0.2)":"rgba(255,255,255,0.05)",
                              border:`1px solid ${A.comps[c.id]===2?C.green:"rgba(255,255,255,0.1)"}`,
                              color:A.comps[c.id]===2?C.green:C.textSec}}>
                            Inferior
                          </div>}
                        </div>
                        <div style={{fontSize:12,color:C.textSec,marginTop:4}}>Toque para ajustar por arcada</div>
                      </div>
                    )}
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <div style={{fontSize:14,fontWeight:800,color:isLocked?C.textMut:sel?C.green:C.textSec}}>
                          {sel?`+${fmt(c.price*archCount)}`:`+${fmt(c.price)}`}
                        </div>
                        <div style={{fontSize:12,color:C.textSec,marginTop:2}}>por arcada</div>
                      </div>
                    </button>
                    {/* Aviso proto_parc — trocar para Stackable Guide */}
                    {unavailableParc&&(
                      <div style={{background:"rgba(229,34,41,0.05)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:12,marginBottom:10,overflow:"hidden"}}>
                        <div style={{display:"flex",alignItems:"flex-start",gap:8,padding:"10px 12px"}}>
                          <AlertTriangle size={13} color={C.textSec} style={{flexShrink:0,marginTop:1}}/>
                          <div style={{fontSize:13,color:C.textSec,lineHeight:1.6}}>
                            A <b style={{color:"#fff"}}>Prótese Protocolo Provisória</b> não está disponível no Protocolo Edêntulo Parcial. Para incluí-la, selecione o serviço <b style={{color:C.textSec}}>Stackable Guide / Guias Empilháveis</b>, que já contempla este adicional.
                          </div>
                        </div>
                        {/* Botão para trocar o serviço */}
                        <button onClick={()=>{
                            const stackSv=specialty?.services?.find(sv=>sv.id==="stackable");
                            if(stackSv){
                              setService({...stackSv});
                              setA(a=>({...a,comps:{}}));
                              setShowStackableInfo(true);
                            }
                          }}
                          style={{width:"100%",display:"flex",alignItems:"center",gap:12,background:"rgba(229,34,41,0.06)",borderTop:"1px solid rgba(229,34,41,0.18)",padding:"12px 14px",cursor:"pointer",textAlign:"left",color:C.text,border:"none"}}>
                          <div style={{width:44,height:44,borderRadius:12,background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.20)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                            <Wrench size={16} color={C.textSec}/>
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontSize:13,fontWeight:700,color:C.textSec,marginBottom:2}}>Alterar para Stackable Guide / Guias Empilháveis</div>
                            <div style={{fontSize:13,color:C.textSec}}>Prótese Provisória já inclusa no serviço</div>
                          </div>
                          <ChevronLeft size={14} color={C.textSec} style={{transform:"rotate(180deg)",flexShrink:0}}/>
                        </button>
                      </div>
                    )}
                    {/* Aviso proto_total — requer DSD3D */}
                    {locked&&(
                      <div style={{background:"rgba(234,179,8,0.06)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:12,marginBottom:10,overflow:"hidden"}}>
                        <div style={{display:"flex",alignItems:"flex-start",gap:8,padding:"10px 12px"}}>
                          <AlertTriangle size={13} color={C.yellow} style={{flexShrink:0,marginTop:1}}/>
                          <div style={{fontSize:13,color:C.yellow,lineHeight:1.6}}>
                            Este serviço é derivado do <b>Planejamento Digital do Sorriso 3D</b>. Adicione o serviço complementar abaixo para habilitar a Prótese Provisória.
                          </div>
                        </div>
                        <button onClick={()=>setA(a=>({...a,dsd3dAddon:true}))}
                          style={{width:"100%",display:"flex",alignItems:"center",gap:12,background:"rgba(234,179,8,0.04)",borderTop:"1px solid rgba(234,179,8,0.2)",padding:"12px 14px",cursor:"pointer",textAlign:"left",color:C.text,border:"none"}}>
                          <div style={{width:44,height:44,borderRadius:12,background:"rgba(234,179,8,0.1)",border:"1px solid rgba(234,179,8,0.25)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                            <Sparkles size={16} color={C.yellow}/>
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontSize:13,fontWeight:700,color:C.yellow,marginBottom:2}}>Adicionar Planejamento Digital do Sorriso 3D</div>
                            <div style={{fontSize:13,color:C.textSec}}>Somente Planejamento · integrado ao planejamento cirúrgico</div>
                          </div>
                          <div style={{textAlign:"right",flexShrink:0}}>
                            <div style={{fontSize:13,fontWeight:800,color:C.yellow}}>+{fmt(P.dsd3dProto)}</div>
                          </div>
                        </button>
                      </div>
                    )}
                    </div>
                  );
                });
              })()
            /* ── GUIADA: grid 2×2, dentes dentro de cada card à direita ── */
            : (()=>{
              const compsList=[
                {id:"captura",label:"Provisório\npara captura",price:P.provCaptura,desc:"Por dente"},
                {id:"adesiva",label:"Provisório\nadesiva",price:P.provAdesiva,desc:"Por dente"},
                {id:"cicatriz",label:"Cicatrizador\npersonalizado",price:P.cicatriz,desc:"Por dente"}
              ];
              const caseteeth=[...A.teeth].sort((a,b)=>a-b);
              return(
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                  {compsList.map(c=>{
                    const selTeeth=A.comps[c.id]||[];
                    const isActive=selTeeth.length>0;
                    return(
                      <div key={c.id} style={{background:isActive?"rgba(34,197,94,0.06)":C.dark2,border:`1.5px solid ${isActive?C.green:C.border}`,borderRadius:12,overflow:"hidden",display:"flex",flexDirection:"row",minHeight:130}}>
                        {/* Esquerda — info do serviço */}
                        <div style={{flex:1,padding:"12px 10px",display:"flex",flexDirection:"column",justifyContent:"space-between",minWidth:0}}>
                          <div>
                            <div style={{fontSize:12,fontWeight:800,color:isActive?C.green:C.text,lineHeight:1.3,marginBottom:4,whiteSpace:"pre-line"}}>{c.label}</div>
                            <div style={{fontSize:13,fontWeight:800,color:isActive?C.green:C.textSec}}>
                              {isActive?`+${fmt(c.price*selTeeth.length)}`:`+${fmt(c.price)}`}
                            </div>
                            <div style={{fontSize:12,color:C.textSec}}>{c.desc}</div>
                          </div>
                          {/* Ações rápidas removidas — seleção apenas pelos botões de dentes */}
                        </div>
                        {/* Direita — botões de dentes */}
                        {caseteeth.length>0?(
                          <div style={{borderLeft:`1px solid ${C.border}`,padding:"10px 10px",display:"flex",flexDirection:"column",alignItems:"center",gap:5,minWidth:64,background:"rgba(0,0,0,0.15)"}}>
                            <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:.5,textAlign:"center",lineHeight:1.3,marginBottom:2}}>SELECIONE{"\n"}O DENTE</div>
                            {caseteeth.map(tooth=>{
                              const isSel=selTeeth.includes(tooth);
                              return(
                                <button key={tooth} onClick={()=>{
                                  const next=isSel?selTeeth.filter(x=>x!==tooth):[...selTeeth,tooth];
                                  setA(a=>({...a,comps:{...a.comps,[c.id]:next}}));
                                }}
                                style={{width:44,height:32,borderRadius:8,border:`1.5px solid ${isSel?C.green:C.border}`,background:isSel?"rgba(34,197,94,0.2)":C.dark3,cursor:"pointer",fontSize:13,fontWeight:isSel?800:500,color:isSel?C.green:C.textSec,display:"flex",alignItems:"center",justifyContent:"center",transition:"all .12s"}}>
                                  {tooth}
                                </button>
                              );
                            })}
                          </div>
                        ):(
                          <div style={{borderLeft:`1px solid ${C.border}`,padding:"10px",display:"flex",alignItems:"center",justifyContent:"center",minWidth:64,background:"rgba(0,0,0,0.15)"}}>
                            <span style={{fontSize:12,color:C.textMut,textAlign:"center",lineHeight:1.3}}>Selecione dentes no odontograma</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}


            <div style={{margin:"4px 0 10px",padding:"11px 14px",background:C.dark3,borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:13,color:C.textSec}}>Subtotal estimado</span>
              <span style={{fontSize:18,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
            </div>
            <Btn onClick={()=>sairBloco(serviceType==="planOnly"&&service?.planOnly?.offersSlicedFile?"slicedFile":6)}>
              {serviceType==="planOnly"&&service?.planOnly?.offersSlicedFile?"Continuar — Arquivo p/ Impressão":"Continuar — Prazo de planejamento"}
            </Btn>
          </Step>
        )}

        {/* STEP 5b — ARQUIVO PREPARADO PARA IMPRESSÃO (somente fluxo planOnly) */}
        {screen==="slicedFile"&&serviceType==="planOnly"&&(
          <Step title="Arquivo preparado para impressão" sub="Receba o arquivo .chitubox com peças e suportes configurados." badge="Arquivo p/ Impressão" badgeColor={"#0D9488"} onBack={()=>isGenerico?antGen("slicedFile"):etapasDepois.length?setScreen(etapasDepois[etapasDepois.length-1]):isStackable?setScreen(4):setScreen(5)}>
            {/* Explicação do serviço */}
            <div style={{background:"rgba(13,148,136,0.06)",border:"1px solid rgba(13,148,136,0.25)",borderRadius:12,padding:"16px",marginBottom:16}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <div style={{width:44,height:44,borderRadius:12,background:"rgba(13,148,136,0.15)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <Printer size={18} color="#0D9488"/>
                </div>
                <div style={{fontSize:15,fontWeight:800,color:"#0D9488"}}>Arquivo .chitubox preparado para impressão</div>
              </div>
              <div style={{fontSize:13,color:C.text,lineHeight:1.7,marginBottom:12}}>
                A D-CAD entrega o arquivo já no formato <b>.chitubox</b>, com as peças montadas na plataforma e os suportes configurados e posicionados.
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {[
                  {icon:"✓",text:"Peças posicionadas e orientadas na plataforma de impressão"},
                  {icon:"✓",text:"Suportes gerados e configurados pela equipe D-CAD"},
                  {icon:"✓",text:"Arquivo pronto para abrir direto no Chitubox — você configura a impressora e a resina antes de imprimir"},
                  {icon:"→",text:"Você configura apenas a impressora e a resina no Chitubox antes de imprimir",highlight:true},
                ].map((item,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8}}>
                    <span style={{fontSize:13,fontWeight:700,color:item.highlight?C.yellow:"#0D9488",flexShrink:0,marginTop:1}}>{item.icon}</span>
                    <span style={{fontSize:12,color:item.highlight?C.yellow:C.textSec,fontWeight:item.highlight?600:400,lineHeight:1.5}}>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Seleção — quer ou não quer */}
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
              <button onClick={()=>set("slicedFile",true)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:16,background:A.slicedFile?"rgba(13,148,136,0.1)":C.dark2,border:`2px solid ${A.slicedFile?"#0D9488":C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                <div style={{width:22,height:22,borderRadius:"50%",background:A.slicedFile?"#0D9488":C.dark3,border:`2px solid ${A.slicedFile?"#0D9488":C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800}}>{A.slicedFile?"✓":""}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:800,color:A.slicedFile?"#0D9488":"#fff"}}>Sim — quero o arquivo fatiado</div>
                  <div style={{fontSize:12,color:C.textSec,marginTop:2}}>Receba o arquivo .chitubox pronto para imprimir, com suportes incluídos.</div>
                </div>
                <div style={{fontSize:15,fontWeight:900,color:A.slicedFile?"#0D9488":C.textSec,flexShrink:0}}>+{fmt(P.slicedFile)}</div>
              </button>
              <button onClick={()=>{set("slicedFile",false);set("printerId",null);}}
                style={{width:"100%",display:"flex",alignItems:"center",gap:16,background:!A.slicedFile?"rgba(229,34,41,0.06)":C.dark2,border:`2px solid ${!A.slicedFile?C.red:C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                <div style={{width:22,height:22,borderRadius:"50%",background:!A.slicedFile?C.red:C.dark3,border:`2px solid ${!A.slicedFile?C.red:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:800}}>{!A.slicedFile?"✓":""}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:800,color:!A.slicedFile?C.red:"#fff"}}>Não — vou fatiar eu mesmo</div>
                  <div style={{fontSize:12,color:C.textSec,marginTop:2}}>Receba apenas o arquivo STL e faça a preparação no Chitubox por conta própria.</div>
                </div>
                <div style={{fontSize:15,fontWeight:900,color:C.green,flexShrink:0}}>Incluso</div>
              </button>
            </div>

            <Btn onClick={()=>isGenerico?proxGen("slicedFile"):setScreen(6)}>{isGenerico&&seqGenerica[seqGenerica.indexOf("slicedFile")+1]!==6?"Continuar":"Continuar — Prazo de planejamento"}</Btn>
          </Step>
        )}

        {/* STEP 6 — PRAZO DE PLANEJAMENTO */}
        {screen===6&&(
          <Step title="Prazo de planejamento" sub="A urgência afeta apenas o planejamento digital. Impressão e frete mantém seus prazos normais após aprovação do planejamento." badge="Prazo" badgeColor={C.yellow} onBack={()=>isGenerico?antGen(6):hasPlanSliced&&!isStackable?setScreen("slicedFile"):etapasDepois.length?setScreen(etapasDepois[etapasDepois.length-1]):isStackable?setScreen(4):setScreen(5)}>
            <div style={{fontSize:13,color:C.textSec,marginBottom:14,lineHeight:1.6,background:"rgba(234,179,8,0.06)",border:"1px solid rgba(234,179,8,0.15)",borderRadius:12,padding:"10px 13px"}}>
              <b style={{color:C.yellow}}>Como funciona:</b> O prazo de planejamento começa após o envio dos arquivos. Após o envio do planejamento e sua aprovação, damos início à impressão 3D (2 dias úteis + prazo de envio ou entrega).
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
              {URGENCY_TIERS.map(tier=>{
                const sel=A.urgency===tier.id;
                const baseDays=service?.days||7;
                const planDays=urgencyPlanDays(baseDays,tier);
                // Calcula a taxa de urgência em R$ usando calcTotal sem urgência
                const baseVal=(()=>{
                  const sv={...A,urgency:"normal"};
                  const supCount=(sv.teeth||[]).filter(t=>SUP_ALL.includes(t)).length;
                  const infCount=(sv.teeth||[]).filter(t=>!SUP_ALL.includes(t)).length;
                  const archCount=(sv.arch?.sup?1:0)+(sv.arch?.inf?1:0)||1;
                  const pbyq=service?.priceByQty||(serviceType==="planOnly"&&service?.planOnly?.priceByQty?service.planOnly.priceByQty:null);
                  let t=0;
                  if(pbyq){
                    if(supCount>=2)t+=pbyq[Math.min(supCount,8)]||0;
                    if(infCount>=2)t+=pbyq[Math.min(infCount,8)]||0;
                    if(t===0)t=pbyq[2]||service?.price||0;
                  }else if(service?.usesArch&&service?.archAffectsPrice){
                    t=(service.price||0)*archCount;
                  }else{
                    t=service?.price||P.unit;
                    if(supCount>0&&infCount>0)t*=2;
                  }
                  const brandFees=service?.brandFees||{STRAUMANN:P.strauAdd};
                  const guias=pbyq?((supCount>=2?1:0)+(infCount>=2?1:0)||1):service?.usesArch?archCount:(supCount>0&&infCount>0?2:1);
                  if(sv.brand&&brandFees[sv.brand])t+=brandFees[sv.brand]*guias;
                  if(sv.comps?.captura?.length)t+=P.provCaptura*sv.comps.captura.length;
                  if(sv.comps?.adesiva?.length)t+=P.provAdesiva*sv.comps.adesiva.length;
                  if(sv.comps?.cicatriz?.length)t+=P.cicatriz*sv.comps.cicatriz.length;
                  if(sv.comps?.proto_captura)t+=350*sv.comps.proto_captura;
                  if(sv.dsd3dAddon)t+=P.dsd3dProto;
                  if(sv.slicedFile&&serviceType==="planOnly"&&service?.planOnly?.offersSlicedFile)t+=P.slicedFile;
                  return parseFloat((t*(1-discount)).toFixed(2));
                })();
                const feeVal=parseFloat((baseVal*tier.feePercent).toFixed(2));
                return(
                  <button key={tier.id} onClick={()=>set("urgency",tier.id)}
                    style={{width:"100%",display:"flex",alignItems:"center",gap:16,background:sel?"rgba(234,179,8,0.08)":C.dark2,border:`1.5px solid ${sel?C.yellow:C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"border-color .15s,background .15s"}}>
                    {/* Radio */}
                    <div style={{width:20,height:20,borderRadius:"50%",background:sel?C.yellow:C.dark3,border:`2px solid ${sel?C.yellow:C.border}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      {sel&&<div style={{width:8,height:8,borderRadius:"50%",background:"#111"}}/>}
                    </div>
                    {/* Info */}
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:15,fontWeight:800,color:sel?C.yellow:"#fff",marginBottom:3}}>{tier.label}</div>
                      <div style={{fontSize:12,color:C.textSec}}>
                        Planejamento em até <b style={{color:sel?C.yellow:C.text}}>{planDays} dia{planDays===1?"":"s"} corrido{planDays===1?"":"s"}</b>
                        {serviceType==="print"&&<span style={{color:C.textMut}}> · +{PRINT_DAYS} d.u. impressão após aprovação</span>}
                      </div>
                    </div>
                    {/* Valor */}
                    <div style={{textAlign:"right",flexShrink:0}}>
                      {tier.feePercent===0
                        ? <span style={{fontSize:13,fontWeight:700,color:C.green}}>Incluso</span>
                        : <div style={{fontSize:15,fontWeight:800,color:sel?C.yellow:C.textSec}}>+{fmt(feeVal)}</div>
                      }
                    </div>
                  </button>
                );
              })}
            </div>
            <div style={{padding:"11px 14px",background:C.dark3,borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <span style={{fontSize:13,color:C.textSec}}>Subtotal estimado</span>
              <span style={{fontSize:18,fontWeight:900,color:C.red}}>{fmt(calcTotal(A))}</span>
            </div>
            <Btn onClick={()=>setScreen(7)}>Continuar — Informações do Caso</Btn>
          </Step>
        )}

        {/* STEP 7 — INFORMAÇÕES DO CASO */}
        {screen===7&&(
          <div>
            <BackBtn onClick={()=>A.preplan==="sim"?setScreen(0):isGenerico?antGen(7):setScreen(6)}/>
            <span style={{display:"inline-block",fontSize:12,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",background:A.preplan==="sim"?"rgba(234,179,8,0.15)":"rgba(229,34,41,0.12)",color:A.preplan==="sim"?C.yellow:C.textSec,padding:"3px 10px",borderRadius:16,marginBottom:10}}>{A.preplan==="sim"?"PRÉ-PLANEJAMENTO":"INFORMAÇÕES DO CASO"}</span>
            <div style={{fontSize:18,fontWeight:800,marginBottom:6}}>{A.preplan==="sim"?"Observações para o pré-planejamento":"Observações para o planejamento"}</div>
            <div style={{fontSize:13,color:C.textSec,marginBottom:20,lineHeight:1.6}}>
              {A.preplan==="sim"
                ?"Campo obrigatório para o pré-planejamento. Informe as orientações necessárias para que a equipe D-CAD realize a análise de viabilidade do caso."
                :"Campo opcional. Informe orientações relevantes para que a equipe D-CAD realize o melhor planejamento possível."}
            </div>
            <div style={{marginBottom:20}}>
              <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:6,letterSpacing:.5}}>OBSERVAÇÕES E ORIENTAÇÕES {A.preplan==="sim"?<span style={{color:C.red,fontWeight:700}}>(obrigatório)</span>:<span style={{color:C.textMut,fontWeight:400}}>(opcional)</span>}</label>
              <textarea value={A.observacoes} onChange={e=>set("observacoes",e.target.value)}
                placeholder="Condições sistêmicas, medicamentos em uso, restrições, preferências clínicas, histórico de tratamentos anteriores..."
                rows={7} style={{width:"100%",background:C.dark2,border:`1px solid ${A.preplan==="sim"&&!A.observacoes.trim()?"rgba(229,34,41,0.4)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box",resize:"vertical",lineHeight:1.7,fontFamily:"inherit"}}/>
              {A.preplan==="sim"&&!A.observacoes.trim()&&<div style={{fontSize:13,color:C.red,marginTop:6}}>Preencha as informações do caso para continuar.</div>}
            </div>
            <Btn disabled={A.preplan==="sim"&&!A.observacoes.trim()} onClick={()=>{if(A.preplan==="sim"){setScreen("preplanCO");return;}if(isGenerico){proxGen(7);return;}if(serviceType==="print"&&temPasso("frete")){irParaFrete();}else{finalize();}}}>
              {A.preplan==="sim"?"Continuar para pagamento →":serviceType==="print"&&temPasso("frete")?"Continuar — Frete →":"Ver resumo e finalizar →"}
            </Btn>
          </div>
        )}

        {/* ════════════════════════════════
            SCREEN 7 — FRETE
        ════════════════════════════════ */}
        {screen===8&&(
          <div>
            <BackBtn onClick={()=>setScreen(7)}/>
            <span style={{display:"inline-block",fontSize:12,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",background:"rgba(229,34,41,0.12)",color:C.textSec,padding:"3px 10px",borderRadius:16,marginBottom:10}}>FRETE</span>
            <div style={{fontSize:18,fontWeight:800,marginBottom:6}}>Entrega</div>
            <div style={{fontSize:13,color:C.textSec,marginBottom:20,lineHeight:1.6}}>Selecione a modalidade de envio para a entrega dos dispositivos impressos.</div>

            {/* Subtotal sem frete */}
            <div style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 16px",marginBottom:16}}>
              <Row label="Subtotal dos serviços" val={fmt(calcTotal(A))} small/>
              {freteGratis&&(
                <div style={{marginTop:8,display:"flex",alignItems:"center",gap:8,background:"rgba(34,197,94,0.08)",border:"1px solid rgba(34,197,94,0.2)",borderRadius:8,padding:"8px 12px"}}>
                  <span style={{fontSize:14}}><CheckCircle size={40} color={C.green}/></span>
                  <span style={{fontSize:12,color:C.green,fontWeight:700}}>
                    {isSaoLuis
                      ? "Entrega local sem custo — endereço em São Luís/MA"
                      : `Envio gratuito — pedido acima de ${fmt(FRETE_GRATIS_MIN)}`}
                  </span>
                </div>
              )}
            </div>

            {/* Frete grátis */}
            {freteGratis&&(
              <div>
                <button onClick={()=>setFreight({method:isSaoLuis?"local":"sedex",value:0,prazo:isSaoLuis?"Combinado com a equipe D-CAD":"1 a 2 dias úteis",loading:false,simulated:false})}
                  style={{width:"100%",display:"flex",alignItems:"center",gap:12,background:freight.method?"rgba(34,197,94,0.08)":"rgba(34,197,94,0.03)",border:`1.5px solid ${freight.method?"rgba(34,197,94,0.6)":C.border}`,borderRadius:12,padding:"16px",cursor:"pointer",textAlign:"left",color:C.text,transition:"all .15s"}}>
                  <div style={{width:40,height:40,borderRadius:12,background:"rgba(34,197,94,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>
                    {isSaoLuis?"️":"◻"}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                      <span style={{fontWeight:800,fontSize:14}}>{isSaoLuis?"Entrega local":"SEDEX Expresso"}</span>
                      <span style={{fontSize:12,fontWeight:700,background:"rgba(34,197,94,0.15)",color:C.green,padding:"2px 8px",borderRadius:16}}>GRÁTIS</span>
                    </div>
                    <div style={{fontSize:12,color:C.textSec}}>
                      {isSaoLuis
                        ?"Seu endereço está em São Luís/MA — frete sem custo"
                        :`Pedido acima de ${fmt(FRETE_GRATIS_MIN)} — envio gratuito`}
                    </div>
                    <div style={{fontSize:13,color:C.textSec,marginTop:2}}>
                      {isSaoLuis?"Prazo combinado com a equipe D-CAD":"Prazo estimado: 1 a 2 dias úteis após aprovação"}
                    </div>
                  </div>
                  {freight.method&&<span style={{color:C.green,fontSize:20,flexShrink:0}}>✓</span>}
                </button>
                <Btn disabled={!freight.method} onClick={finalize} style={{marginTop:14}}>
                  Ver resumo e finalizar →
                </Btn>
              </div>
            )}

            {/* Cálculo para pedidos abaixo do mínimo */}
            {!freteGratis&&(
              <div>
                {/* CEP destino */}
                <div style={{marginBottom:14}}>
                  <label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:6,letterSpacing:.5}}>CEP DE ENTREGA</label>
                  <div style={{display:"flex",gap:8}}>
                    <input
                      value={cepDestino}
                      placeholder="00000-000"
                      maxLength={9}
                      style={{flex:1,background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}
                      onChange={e=>{
                        setCepDestino(e.target.value);
                        if(freightOptions)setFreightOptions(null);
                        if(freight.method)setFreight(f=>({...f,method:null,value:0}));
                      }}
                    />
                    <button
                      onClick={()=>{
                        const cep=cepDestino.replace(/\D/g,"");
                        if(cep.length<8){setToast("CEP inválido. Digite 8 dígitos.");return;}
                        calcularFrete(cep);
                      }}
                      style={{padding:"0 18px",background:C.red,border:"none",borderRadius:12,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",flexShrink:0}}>
                      Calcular
                    </button>
                  </div>
                  {profile?.cep&&<div style={{fontSize:13,color:C.textSec,marginTop:5}}>CEP do endereço de entrega cadastrado: <b style={{color:C.text}}>{profile.entregaIgual===false?profile.entCep:profile.cep}</b></div>}
                </div>

                {/* Loading */}
                {freight.loading&&(
                  <div style={{textAlign:"center",padding:"28px 0",color:C.textSec}}>
                    <div style={{fontSize:22,marginBottom:8}}>⏳</div>
                    <div style={{fontSize:13}}>Consultando Correios...</div>
                    <div style={{fontSize:13,marginTop:4,opacity:.6}}>Aguarde, calculando o frete</div>
                  </div>
                )}

                {/* Opções */}
                {freightOptions&&!freight.loading&&(
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:C.textSec,marginBottom:8,letterSpacing:.5}}>SELECIONE A MODALIDADE</div>
                    {[
                      {key:"pac",icon:<Package size={16}/>,label:"PAC",sub:"Econômico · mais barato",eta:"8–12 dias úteis",opt:freightOptions.pac},
                      {key:"sedex",icon:<Zap size={16}/>,label:"SEDEX",sub:"Expresso · mais rápido",eta:"3–5 dias úteis",opt:freightOptions.sedex},
                    ].map(({key,icon,label,sub,eta,opt})=>(
                      <button key={key}
                        onClick={()=>setFreight(f=>({...f,method:key,value:opt.valor,prazo:opt.prazo}))}
                        style={{width:"100%",display:"flex",alignItems:"center",gap:12,background:freight.method===key?"rgba(229,34,41,0.08)":C.dark2,border:`1.5px solid ${freight.method===key?C.red:C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",color:C.text,marginBottom:8,transition:"border-color .15s"}}>
                        <div style={{width:44,height:44,borderRadius:12,background:"rgba(255,255,255,0.05)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:C.text}}>{icon}</div>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:800,fontSize:13}}>{label}</div>
                          <div style={{fontSize:13,color:C.textSec,marginTop:1}}>{sub}</div>
                          <div style={{fontSize:12,color:C.textSec,fontWeight:600,marginTop:2}}>Entrega estimada: {eta} após aprovação</div>
                        </div>
                        <div style={{textAlign:"right",flexShrink:0}}>
                          <div style={{fontWeight:900,fontSize:15,color:freight.method===key?C.red:C.text}}>{fmt(opt.valor)}</div>
                        </div>
                        {freight.method===key&&<CheckCircle size={16} color={C.red}/>}
                      </button>
                    ))}
                    <div style={{background:"rgba(255,255,255,0.03)",border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 14px",marginBottom:14,fontSize:13,color:C.textSec,lineHeight:1.6}}>
                      <AlertTriangle size={11} style={{display:"inline",marginRight:4}}/> Prazos estimados a partir da aprovação do planejamento. Valores simulados para validação.
                    </div>
                    <Btn disabled={!freight.method} onClick={finalize}>
                      Ver resumo e finalizar →
                    </Btn>
                  </div>
                )}

                {!freightOptions&&!freight.loading&&(
                  <div style={{textAlign:"center",padding:"20px 0",color:C.textSec}}>
                    <div style={{fontSize:32,marginBottom:8}}><Package size={16}/></div>
                    <div style={{fontSize:13}}>Informe o CEP e clique em Calcular para ver as opções de envio.</div>
                    <div style={{fontSize:13,marginTop:6,opacity:.7}}>Entregamos para todo o Brasil via Correios.</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* RESUMO */}
        {screen==="resumo"&&(
          <div style={{display:isDesktop?"grid":"block",gridTemplateColumns:isDesktop?"1.2fr 1fr":"1fr",gap:isDesktop?32:0,alignItems:"start"}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
              <div style={{width:42,height:42,borderRadius:12,background:"rgba(34,197,94,0.08)",display:"flex",alignItems:"center",justifyContent:"center",color:C.green}}><CheckCircle size={22}/></div>
              <div>
                <div style={{fontSize:18,fontWeight:800}}>Serviço configurado!</div>
                <div style={{fontSize:13,color:C.textSec}}>Paciente: {patient?.nome||"Não informado"}</div>
              </div>
            </div>
            {/* Cards de serviços — empilhados */}
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:10}}>
            {/* Card do pré-planejamento */}
            {A.preplan==="sim"&&(
              <div style={{background:C.dark2,border:`1px solid rgba(234,179,8,0.3)`,borderRadius:12,padding:16,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:4}}>
                    <span style={{fontSize:12,background:C.yellow,color:"#111",padding:"2px 8px",borderRadius:16,fontWeight:700}}>PRÉ-PLANEJAMENTO</span>
                  </div>
                  <div style={{fontSize:13,color:C.textSec}}>{specialty?.name}</div>
                  <div style={{fontWeight:700,fontSize:14,marginTop:2}}>Pré-planejamento</div>
                  <div style={{fontSize:12,color:C.textSec,marginTop:2}}>Prazo: 7 dias corridos · Valor abatido se aprovado</div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8,flexShrink:0}}>
                  <div style={{fontSize:18,fontWeight:900,color:C.yellow}}>{fmt(P.preplan)}</div>
                  <div style={{display:"flex",gap:8}}>
                    <div style={{position:"relative"}}>
                      <button onClick={()=>setScreen(0)} title="Editar"
                        style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(229,34,41,0.18)";e.currentTarget.nextSibling.style.opacity="1";}}
                        onMouseLeave={e=>{e.currentTarget.style.background="rgba(229,34,41,0.08)";e.currentTarget.nextSibling.style.opacity="0";}}>
                        <Pencil size={14} color={C.textSec}/>
                      </button>
                      <div style={{position:"absolute",bottom:"calc(100% + 6px)",right:0,background:"rgba(0,0,0,0.85)",color:"#fff",fontSize:12,fontWeight:600,padding:"4px 8px",borderRadius:8,whiteSpace:"nowrap",pointerEvents:"none",opacity:0,transition:"opacity .15s",zIndex:99}}>Editar</div>
                    </div>
                    <div style={{position:"relative"}}>
                      <button onClick={()=>setConfirmDeleteId("preplan")} title="Remover" aria-label="Remover pré-planejamento"
                        style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.2)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(229,34,41,0.22)";e.currentTarget.nextSibling.style.opacity="1";}}
                        onMouseLeave={e=>{e.currentTarget.style.background="rgba(229,34,41,0.08)";e.currentTarget.nextSibling.style.opacity="0";}}>
                        <Trash2 size={14} color={C.red}/>
                      </button>
                      <div style={{position:"absolute",bottom:"calc(100% + 6px)",right:0,background:"rgba(0,0,0,0.85)",color:"#fff",fontSize:12,fontWeight:600,padding:"4px 8px",borderRadius:8,whiteSpace:"nowrap",pointerEvents:"none",opacity:0,transition:"opacity .15s",zIndex:99}}>Remover</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {services.map((sv,i)=>(
              <div key={sv.id} style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:16,display:"flex",flexDirection:"column",gap:0}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10,gap:8}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:4}}>
                      <span style={{fontSize:12,background:C.red,color:"#fff",padding:"2px 8px",borderRadius:16,fontWeight:700}}>SERVIÇO</span>
                      {discount>0&&<span style={{fontSize:13,fontWeight:700,background:"rgba(34,197,94,0.15)",color:C.green,padding:"2px 7px",borderRadius:16}}>15% parceiro</span>}
                      {(sv.serviceType==="print"||sv.serviceType==="planOnly")&&<div style={{display:"inline-flex",alignItems:"center",gap:4,background:sv.serviceType==="print"?"rgba(34,197,94,0.1)":"rgba(234,179,8,0.1)",borderRadius:16,padding:"1px 7px"}}>
                        <span style={{fontSize:13,fontWeight:700,color:sv.serviceType==="print"?C.green:C.yellow}}>{sv.serviceType==="print"?"+ Impressão 3D":"Arquivo Digital (STL)"}</span>
                      </div>}
                    </div>
                    <div style={{fontSize:13,color:C.textSec}}>{sv.specialty}</div>
                    <div style={{fontWeight:700,fontSize:14,marginTop:2}}>{sv.name}</div>
                    <div style={{fontSize:12,color:C.textSec,marginTop:2}}>
                      {sv.teeth?.length>0
                        ?`${sv.teeth.length>1?`Dentes ${sv.teeth.join(", ")}`:`Dente ${sv.teeth[0]}`}`
                        :sv.arch?`${[sv.arch.sup&&"Superior",sv.arch.inf&&"Inferior"].filter(Boolean).join(" + ")}`
                        :""}
                    </div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8,flexShrink:0}}>
                    <div style={{fontSize:18,fontWeight:900,color:C.red}}>{fmt(sv.total)}</div>
                    <div style={{display:"flex",gap:8}}>
                      <div style={{position:"relative"}}>
                        <button onClick={()=>{
                          const sp=catalog.find(c=>c.services?.find(s=>s.name===sv.name||s.id===sv.serviceId));
                          const svc=sp?.services?.find(s=>s.name===sv.name||s.id===sv.serviceId)||null;
                          setSpecialty(sp||specialty);
                          setService(svc||service);
                          setServiceType(sv.serviceType);
                          setA({
                            preplan:sv.preplan||null,
                            teeth:[...(sv.teeth||[])],
                            arch:{...(sv.arch||{sup:false,inf:false})},
                            implantQty:sv.implantQty||null,
                            dsd3dAddon:sv.dsd3dAddon||false,
                            brand:sv.brand||null,
                            kit:sv.kit||null,
                            model:sv.model||null,
                            modelText:"",
                            comps:{...(sv.comps||{})},
                            observacoes:sv.observacoes||"",
                            urgency:sv.urgency||"normal",
                            slicedFile:sv.slicedFile||false,
                            printerId:sv.printerId||null,
                            etapas:{...(sv.etapas||{})},
                          });
                          setEditingId(sv.id);
                          setEditingOriginal({...sv});
                          setServices(s=>s.filter(x=>x.id!==sv.id));
                          setScreen(0);
                        }}
                          title="Editar serviço"
                          style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s"}}
                          onMouseEnter={e=>{e.currentTarget.style.background="rgba(229,34,41,0.18)";e.currentTarget.nextSibling.style.opacity="1";}}
                          onMouseLeave={e=>{e.currentTarget.style.background="rgba(229,34,41,0.08)";e.currentTarget.nextSibling.style.opacity="0";}}>
                          <Pencil size={14} color={C.textSec}/>
                        </button>
                        <div style={{position:"absolute",bottom:"calc(100% + 6px)",right:0,background:"rgba(0,0,0,0.85)",color:"#fff",fontSize:12,fontWeight:600,padding:"4px 8px",borderRadius:8,whiteSpace:"nowrap",pointerEvents:"none",opacity:0,transition:"opacity .15s",zIndex:99}}>Editar serviço</div>
                      </div>
                      <div style={{position:"relative"}}>
                        <button onClick={()=>setConfirmDeleteId(sv.id)}
                          title="Remover serviço"
                          style={{width:44,height:44,borderRadius:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.2)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s"}}
                          onMouseEnter={e=>{e.currentTarget.style.background="rgba(229,34,41,0.22)";e.currentTarget.nextSibling.style.opacity="1";}}
                          onMouseLeave={e=>{e.currentTarget.style.background="rgba(229,34,41,0.08)";e.currentTarget.nextSibling.style.opacity="0";}}>
                          <Trash2 size={14} color="#E52229"/>
                        </button>
                        <div style={{position:"absolute",bottom:"calc(100% + 6px)",right:0,background:"rgba(0,0,0,0.85)",color:"#fff",fontSize:12,fontWeight:600,padding:"4px 8px",borderRadius:8,whiteSpace:"nowrap",pointerEvents:"none",opacity:0,transition:"opacity .15s",zIndex:99}}>Remover serviço</div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Linhas de detalhe */}
                {sv.teeth?.length>0
                  ?(sv.generico
                    ?<Row label={`Dente(s): ${[...sv.teeth].sort((x,y)=>x-y).join(", ")}`} val="" small/>
                    :<Row label={`Guia(s) ×${sv.teeth.length}`} val={fmt(service?.price||P.unit)} small/>)
                  :(sv.arch?.sup||sv.arch?.inf)&&<Row label={`Arcada(s): ${[sv.arch.sup&&"Superior",sv.arch.inf&&"Inferior"].filter(Boolean).join(" + ")}${sv.implantQty?(()=>{const lbl={4:"ALL-ON-4",5:"ALL-ON-X",6:"ALL-ON-6"};return typeof sv.implantQty==="object"?` · Sup: ${lbl[sv.implantQty.sup]||"—"} / Inf: ${lbl[sv.implantQty.inf]||"—"}`:` · ${lbl[sv.implantQty]||sv.implantQty+" implantes"}`;})():""}`} val={sv.generico?"":fmt((service?.price||0)*((sv.arch?.sup?1:0)+(sv.arch?.inf?1:0)))} small/>
                }
                {(sv.etapasResumo||[]).map((r,i)=><Row key={"et"+i} label={`${r.titulo}: ${r.respostas.join(", ")}`} val="" small/>)}
                {sv.serviceType==="print"&&sv.dispensaveis?.length>0&&(
                  <div style={{marginTop:10,padding:"10px 12px",background:"rgba(229,34,41,0.05)",border:"1px solid rgba(229,34,41,0.15)",borderRadius:8}}>
                    <div style={{fontSize:12,fontWeight:800,color:C.red,letterSpacing:.6,marginBottom:2}}>QUER UM DESCONTO? DISPENSE UM ITEM INCLUSO</div>
                    <div style={{fontSize:12,color:C.textSec,marginBottom:6}}>Desmarque o que você não precisa receber.</div>
                    {sv.dispensaveis.map(i=>{
                      const incluso=!(sv.dispensados||[]).includes(i.id);
                      return(
                        <label key={i.id} style={{display:"flex",alignItems:"center",gap:10,minHeight:44,cursor:"pointer"}}>
                          <input type="checkbox" checked={incluso} onChange={()=>alternarDispensa(sv,i.id)} style={{width:18,height:18,accentColor:C.red,flexShrink:0}}/>
                          <span style={{flex:1,minWidth:0,fontSize:13,color:incluso?C.text:C.textSec,textDecoration:incluso?"none":"line-through",overflowWrap:"anywhere"}}>{i.nome}</span>
                          <span style={{fontSize:12,fontWeight:700,color:incluso?C.textSec:C.red,whiteSpace:"nowrap"}}>{incluso?`− ${fmt(i.valor)} se dispensar`:`− ${fmt(i.valor)}`}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
                {sv.brand==="STRAUMANN"&&<Row label="Adicional Straumann" val={`+ ${fmt(P.strauAdd)}`} small/>}
                {sv.dsd3dAddon&&<Row label="Plan. Digital do Sorriso 3D" val={`+ ${fmt(P.dsd3dProto)}`} small/>}
                {sv.comps?.captura?.length>0&&<Row label={`Prov. captura ×${sv.comps.captura.length}`} val={`+ ${fmt(P.provCaptura*sv.comps.captura.length)}`} small/>}
                {sv.comps?.adesiva?.length>0&&<Row label={`Prov. adesiva ×${sv.comps.adesiva.length}`} val={`+ ${fmt(P.provAdesiva*sv.comps.adesiva.length)}`} small/>}
                {sv.comps?.cicatriz?.length>0&&<Row label={`Cicatrizador ×${sv.comps.cicatriz.length}`} val={`+ ${fmt(P.cicatriz*sv.comps.cicatriz.length)}`} small/>}
                {sv.comps?.proto_captura>0&&<Row label={`Prótese Protocolo Provisória ×${sv.comps.proto_captura} arcada${sv.comps.proto_captura>1?"s":""}`} val={`+ ${fmt(350*sv.comps.proto_captura)}`} small/>}
                {sv.urgency&&sv.urgency!=="normal"&&<Row label={`Urgência — ${URGENCY_TIERS.find(u=>u.id===sv.urgency)?.label||sv.urgency}`} val={`+${Math.round((URGENCY_TIERS.find(u=>u.id===sv.urgency)?.feePercent||0)*100)}%`} small/>}
                {sv.slicedFile&&<Row label="Arquivo p/ Impressão" val={`+ ${fmt(P.slicedFile)}`} small/>}
                {sv.freight&&<Row label={`Frete ${sv.freight.method==="sedex"?"SEDEX":"PAC"}${sv.freight.value===0?" (Grátis)":""}`} val={sv.freight.value===0?"Grátis":`+ ${fmt(sv.freight.value)}`} small/>}
                {sv.observacoes&&(
                  <div style={{marginTop:10,padding:"10px 12px",background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.12)",borderRadius:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:4}}>OBSERVAÇÕES DO CASO</div>
                    <div style={{fontSize:12,color:C.textSec,lineHeight:1.6}}>{sv.observacoes}</div>
                  </div>
                )}
              </div>
            ))}
            </div>{/* end stack */}
            {/* Cupom de desconto — antes do total */}
            <CouponBlock totalAll={totalAllBase} services={services} onApply={(v,codigo)=>{setCouponDiscount(v);setCouponCode(v>0?codigo:null);}}/>

            {/* Total do pedido — com breakdown quando cupom aplicado */}
            <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.2)",borderRadius:12,padding:16,marginBottom:16}}>
              {couponDiscount>0?(
                <>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <span style={{fontSize:13,color:C.textSec}}>Subtotal</span>
                    <span style={{fontSize:13,color:C.textSec}}>{fmt(totalAllBase)}</span>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,paddingBottom:10,borderBottom:`1px solid rgba(255,255,255,0.06)`}}>
                    <span style={{fontSize:13,color:C.green,fontWeight:600}}>Desconto (cupom)</span>
                    <span style={{fontSize:13,color:C.green,fontWeight:700}}>− {fmt(couponDiscount)}</span>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontWeight:800,fontSize:15}}>Total do pedido</span>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:22,fontWeight:900,color:C.red,lineHeight:1}}>{fmt(totalAll)}</div>
                      <div style={{fontSize:12,color:C.green,fontWeight:600,marginTop:2}}>Você economizou {fmt(couponDiscount)}</div>
                    </div>
                  </div>
                </>
              ):(
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontWeight:800,fontSize:15}}>Total do pedido</span>
                  <span style={{fontSize:22,fontWeight:900,color:C.red}}>{fmt(totalAll)}</span>
                </div>
              )}
            </div>

            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              <button onClick={()=>{
                  setA({preplan:null,teeth:[],arch:{sup:false,inf:false},implantQty:null,dsd3dAddon:false,brand:null,kit:null,model:null,modelText:"",comps:{},observacoes:"",urgency:"normal",slicedFile:false,printerId:null});
                  setService(null);setServiceType(null);setSpecialty(null);
                  setFreight({method:null,value:0,prazo:"",loading:false,simulated:false});
                  setFreightOptions(null);
                  setScreen("specialties");
                }} style={{width:"100%",padding:"13px 20px",background:"transparent",border:`1px solid ${C.border}`,borderRadius:12,color:C.text,fontSize:14,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <Plus size={16}/> Adicionar outro serviço
              </button>
            </div>
          </div>

          {/* Checkout column (sticky on desktop) */}
          <div style={{position:isDesktop?"sticky":"static",top:isDesktop?80:0,marginTop:isDesktop?0:16}}>
            <InfinitePayCheckout amount={totalAll} services={services} patient={patient} dentist={dentist} freight={freight} couponDiscount={couponDiscount} couponCode={couponCode} profileComplete={profileComplete} onProfileIncomplete={()=>setScreen("profile")} onOrderPending={registerPendingPayment} onBackToDashboard={()=>setScreen("dashboard")}/>
          </div>
        </div>
        )}

      {/* ── POPUP PRIMEIRO ACESSO ── */}
      {showFirstAccessPopup&&(
        <div style={{position:"fixed",inset:0,zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16,background:"rgba(0,0,0,0.75)",backdropFilter:"blur(4px)",WebkitBackdropFilter:"blur(4px)"}}>
          <div style={{background:"#1A1A1A",border:"1px solid rgba(229,34,41,0.25)",borderRadius:20,padding:28,maxWidth:400,width:"100%",boxShadow:"0 24px 80px rgba(0,0,0,0.6)"}}>
            <div style={{textAlign:"center",marginBottom:20}}>
              <div style={{width:52,height:52,borderRadius:14,background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.25)",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:24}}>👋</div>
            </div>
            <div style={{fontSize:18,fontWeight:800,color:"#FFFFFF",textAlign:"center",marginBottom:8}}>Bem-vindo ao Portal D-CAD!</div>
            <div style={{fontSize:13,color:"#8A8A8A",textAlign:"center",lineHeight:1.6,marginBottom:24}}>É a sua primeira vez aqui? Você pode assistir ao tutorial do sistema ou ir direto para o dashboard.</div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
              <button
                onClick={()=>{
                  try{if(firstAccessNeverShow)localStorage.setItem("dcad_first_access_shown","1");}catch{}
                  setShowFirstAccessPopup(false);
                  setScreen("tutorial");
                }}
                style={{width:"100%",padding:"13px 20px",background:"rgba(229,34,41,0.12)",border:"1px solid rgba(229,34,41,0.30)",borderRadius:12,color:"#E52229",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                🎓 Ver Tutorial do Sistema
              </button>
              <button
                onClick={()=>{
                  try{if(firstAccessNeverShow)localStorage.setItem("dcad_first_access_shown","1");}catch{}
                  setShowFirstAccessPopup(false);
                }}
                style={{width:"100%",padding:"13px 20px",background:"#E52229",border:"none",borderRadius:12,color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                Ir para o Dashboard →
              </button>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",justifyContent:"center"}}>
              <input
                type="checkbox"
                checked={firstAccessNeverShow}
                onChange={e=>{
                  const val=e.target.checked;
                  setFirstAccessNeverShow(val);
                  try{if(val)localStorage.setItem("dcad_first_access_shown","1");else localStorage.removeItem("dcad_first_access_shown");}catch{}
                }}
                style={{width:16,height:16,accentColor:"#E52229",cursor:"pointer"}}
              />
              <span style={{fontSize:12,color:"#8A8A8A"}}>Não exibir este aviso novamente</span>
            </label>
          </div>
        </div>
      )}

      </div>
    </div>
        </div>
      </div>
  );
}

/* ── ODONTOGRAM ── */
function Odontogram({selected,onToggle}){
  const SUP_=[[18,17,16,15,14,13,12,11],[21,22,23,24,25,26,27,28]];
  const INF_=[[48,47,46,45,44,43,42,41],[31,32,33,34,35,36,37,38]];
  const SUP_ALL_=[...SUP_[0],...SUP_[1]];
  const renderRow=teeth=>(
    <div style={{display:"flex",gap:3,justifyContent:"center"}}>
      {teeth.map(n=>{const sel=selected.includes(n);return(
        <button key={n} onClick={()=>onToggle(n)} style={{width:44,height:44,borderRadius:8,background:sel?C.red:C.dark3,border:`1px solid ${sel?C.red:C.border}`,color:sel?"#fff":C.textSec,fontSize:13,fontWeight:sel?700:400,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}}>
          <span style={{fontSize:12,opacity:.5}}>{SUP_ALL_.includes(n)?"S":"I"}</span><span>{n}</span>
        </button>
      );})}
    </div>
  );
  return(
    <div style={{background:C.dark2,border:`1px solid ${C.border}`,borderRadius:12,padding:14,marginBottom:14}}>
      <div style={{fontSize:12,fontWeight:700,color:C.textSec,textAlign:"center",letterSpacing:1,marginBottom:8}}>ARCADA SUPERIOR</div>
      <div style={{marginBottom:3}}>{renderRow(SUP_[0])}</div>{renderRow(SUP_[1])}
      <div style={{margin:"8px 0",borderTop:`1px dashed ${C.border}`}}/>
      <div style={{fontSize:12,fontWeight:700,color:C.textSec,textAlign:"center",letterSpacing:1,marginBottom:8}}>ARCADA INFERIOR</div>
      <div style={{marginBottom:3}}>{renderRow(INF_[0])}</div>{renderRow(INF_[1])}
      <div style={{marginTop:8,textAlign:"center",fontSize:13,color:C.textSec}}>
        {selected.length===0&&"Nenhum dente selecionado"}
        {selected.length===1&&`Dente ${selected[0]} selecionado`}
        {selected.length===2&&<span style={{color:C.yellow}}>Dentes {selected.join(" e ")} — 2 guias</span>}
      </div>
    </div>
  );
}

// ── Bloco de cupom (valida contra Supabase) ───────────────────────────────────
// Lógica de desconto:
//   1. Se o cupom tem servicos_ids ou especialidades definidos →
//      aplica desconto somente nos itens do carrinho que pertençam a esses
//      serviços/especialidades.
//   2. Se o cupom não tem restrição → aplica ao totalAll inteiro.
// O componente recebe `services` (array de itens do carrinho) além de `totalAll`.

function CouponBlock({totalAll,services,onApply}){
  const sb=supabaseBrowser();
  const [code,setCode]=useState("");
  const [applied,setApplied]=useState(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  const fmt2=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

  async function handleApply(){
    const trimmed=code.trim().toUpperCase();
    if(!trimmed){setError("Digite o código do cupom.");return;}
    setLoading(true);setError("");
    try{
      const{data:cupom,error:err}=await sb.from("cupons")
        .select("*")
        .eq("codigo",trimmed)
        .eq("ativo",true)
        .maybeSingle();
      if(err||!cupom){setError("Cupom inválido ou não encontrado.");setLoading(false);return;}
      // Verificar validade
      if(cupom.validade&&new Date(cupom.validade+"T23:59:59")<new Date()){
        setError("Este cupom expirou.");setLoading(false);return;
      }
      // Verificar limite de usos
      if(cupom.usos_max!=null&&cupom.usos_atual>=cupom.usos_max){
        setError("Este cupom atingiu o limite de usos.");setLoading(false);return;
      }
      // Calcular base do desconto (restrito ou total)
      const temRestricao=(cupom.servicos_ids?.length>0)||(cupom.especialidades?.length>0);
      let base=totalAll;
      if(temRestricao){
        base=0;
        for(const sv of (services||[])){
          const matchEsp=cupom.especialidades?.length>0&&cupom.especialidades.includes(sv.specialty);
          const matchSvc=cupom.servicos_ids?.length>0&&cupom.servicos_ids.includes(sv.serviceId||sv.id);
          if(matchEsp||matchSvc) base+=sv.total||0;
        }
        if(base===0){
          setError("Este cupom não se aplica aos serviços no carrinho.");setLoading(false);return;
        }
      }
      const discount=cupom.tipo==="percentual"
        ?parseFloat((base*(cupom.valor/100)).toFixed(2))
        :Math.min(cupom.valor,base);
      const label=cupom.tipo==="percentual"
        ?`${cupom.valor}% de desconto${temRestricao?" (serviços selecionados)":""}`
        :`${fmt2(cupom.valor)} de desconto${temRestricao?" (serviços selecionados)":""}`;
      setApplied({code:trimmed,label,discount,temRestricao,base});
      onApply(discount,trimmed);
    }catch(e){
      setError("Erro ao validar cupom. Tente novamente.");
    }
    setLoading(false);
  }

  function handleRemove(){
    setApplied(null);setCode("");setError("");onApply(0);
  }

  return(
    <div style={{background:C.dark2,border:`1px solid ${applied?"rgba(34,197,94,0.3)":C.border}`,borderRadius:12,padding:"14px 16px",marginBottom:14,transition:"border-color .2s"}}>
      <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
        <Tag size={13} color={C.textSec}/> CUPOM DE DESCONTO
      </div>
      {!applied?(
        <div>
          <div style={{display:"flex",gap:8}}>
            <input value={code} onChange={e=>{setCode(e.target.value.toUpperCase());setError("");}}
              onKeyDown={e=>e.key==="Enter"&&handleApply()}
              placeholder="Digite o código do cupom"
              style={{flex:1,background:C.dark3,border:`1px solid ${error?C.red:C.border}`,borderRadius:8,padding:"10px 13px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box",letterSpacing:1,fontWeight:600,transition:"border-color .2s"}}/>
            <button onClick={handleApply} disabled={loading||!code.trim()}
              style={{padding:"0 16px",background:loading||!code.trim()?"#2a2a2a":C.red,border:"none",borderRadius:8,color:loading||!code.trim()?C.textSec:"#fff",fontSize:13,fontWeight:700,cursor:loading||!code.trim()?"not-allowed":"pointer",flexShrink:0,transition:"all .15s"}}>
              {loading?"...":"Aplicar"}
            </button>
          </div>
          {error&&<div style={{fontSize:13,color:C.red,marginTop:5}}>{error}</div>}
        </div>
      ):(
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:44,height:44,borderRadius:8,background:"rgba(34,197,94,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>✓</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,fontSize:13,color:C.green}}>{applied.code}</div>
            <div style={{fontSize:13,color:C.textSec}}>{applied.label} — economia de <b style={{color:C.green}}>{fmt2(applied.discount)}</b></div>
          </div>
          <button onClick={handleRemove} style={{background:"none",border:"none",color:C.textSec,fontSize:13,cursor:"pointer",textDecoration:"underline"}}>Remover</button>
        </div>
      )}
    </div>
  );
}

function InfinitePayCheckout({amount,services,patient,dentist,freight,couponDiscount,couponCode,profileComplete,onProfileIncomplete,onOrderPending,onBackToDashboard}){
  const [method,setMethod]=useState(null);
  const [loading,setLoading]=useState(false);
  const [success,setSuccess]=useState(null);
  const [payError,setPayError]=useState(null);
  const [responsavel,setResponsavel]=useState(null); // 'dentista' | 'paciente'
  const [showNFDisclaimer,setShowNFDisclaimer]=useState(false);
  const [nfConfirmed,setNfConfirmed]=useState(false);
  const [nf,setNf]=useState({nome:"",cpf:"",rua:"",numero:"",bairro:"",complemento:"",cidade:"",estado:"",cep:""});

  // Regras definidas no Portal Admin (Financeiro → Configurações → Formas de pagamento)
  const [regras,setRegras]=useState({pix_desconto_pct:10,pedido_expira_horas:24,cartao_parcelas_sem_juros:2,cartao_parcelas_max:12,boleto_vencimento_dias:14,boleto_multa_pct:2,boleto_juros_mes_pct:1,boleto_desconto_tipo:"nenhum",boleto_desconto_valor:0});
  const [boleto,setBoleto]=useState({liberado:false,pagos:0,necessarios:2,carregado:false});
  // Crédito do cliente (OS canceladas mantidas como crédito): abatido do total no servidor
  const [saldoCredito,setSaldoCredito]=useState(0);
  const [usarCredito,setUsarCredito]=useState(true);
  useEffect(()=>{
    let cancelled=false;
    (async()=>{
      try{
        const sb=supabaseBrowser();
        const {data:movs}=await sb.from("fin_creditos").select("valor").limit(5000);
        if(!cancelled&&movs)setSaldoCredito(Math.max(0,Math.round(movs.reduce((t,m)=>t+Number(m.valor||0),0)*100)/100));
      }catch{}
    })();
    return()=>{cancelled=true;};
  },[]);
  useEffect(()=>{
    let cancelled=false;
    (async()=>{
      try{
        const sb=supabaseBrowser();
        const [{data:r},{data:sit}]=await Promise.all([
          sb.from("fin_regras_pagamento").select("pix_desconto_pct,pedido_expira_horas,cartao_parcelas_sem_juros,cartao_parcelas_max,boleto_vencimento_dias,boleto_multa_pct,boleto_juros_mes_pct,boleto_desconto_tipo,boleto_desconto_valor").eq("id",1).maybeSingle(),
          sb.rpc("dcad_boleto_situacao"),
        ]);
        if(cancelled)return;
        if(r)setRegras(Object.fromEntries(Object.entries(r).map(([k,v])=>[k,typeof v==="string"&&k!=="boleto_desconto_tipo"?Number(v):v])));
        if(sit)setBoleto({...sit,carregado:true});
      }catch{}
    })();
    return()=>{cancelled=true;};
  },[]);
  const pixPct=Number(regras.pix_desconto_pct)||0;
  const pixAmount=parseFloat((amount*(1-pixPct/100)).toFixed(2));
  const pixDiscount=parseFloat((amount*pixPct/100).toFixed(2));
  const semJuros=Math.max(1,Number(regras.cartao_parcelas_sem_juros)||1);
  const installmentVal=parseFloat((amount/semJuros).toFixed(2));
  const dueDate=useMemo(()=>{
    const d=new Date(); d.setDate(d.getDate()+(Number(regras.boleto_vencimento_dias)||14));
    return d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"});
  },[regras.boleto_vencimento_dias]);
  const boletoDesc=regras.boleto_desconto_tipo==="percentual"&&regras.boleto_desconto_valor>0?`${String(regras.boleto_desconto_valor).replace(".",",")}% de desconto até o vencimento`
    :regras.boleto_desconto_tipo==="valor"&&regras.boleto_desconto_valor>0?`${(Number(regras.boleto_desconto_valor)).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} de desconto até o vencimento`:null;
  const fmt2=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  const setN=(k,v)=>setNf(f=>({...f,[k]:v}));
  const temCredito=saldoCredito>0;
  const creditoAtivo=temCredito&&usarCredito;
  const creditoCobreTudo=creditoAtivo&&saldoCredito>=amount;
  // Valor que falta pagar em cada forma depois do crédito (o Pix tem desconto antes do crédito)
  const aPagar=v=>Math.max(0,parseFloat((v-(creditoAtivo?saldoCredito:0)).toFixed(2)));

  const ALL_METHODS=[
    {id:"pix",icon:<Zap size={18}/>,label:pixPct>0?`Pix — ${String(pixPct).replace(".",",")}% de desconto`:"Pix",tag:"Pagamento imediato",
     detail:creditoAtivo?`${fmt2(pixAmount)} − crédito =`:`De ${fmt2(amount)} por`,highlight:fmt2(aPagar(pixAmount)),
     sub:pixPct>0?`Economia de ${fmt2(pixDiscount)}`:"Confirmação na hora",color:"#22C55E",
     tagColor:"rgba(34,197,94,0.15)",tagText:"#22C55E",action:"Pagar com Pix"},
    {id:"card",icon:<CreditCard size={18}/>,label:"Cartão de crédito",tag:semJuros>1?`${semJuros}× sem juros`:"À vista",
     detail:creditoAtivo?"A pagar depois do crédito":semJuros>1?`Em até ${semJuros}× de`:"Total",highlight:fmt2(creditoAtivo?aPagar(amount):installmentVal),
     sub:Number(regras.cartao_parcelas_max)>semJuros?`Total: ${fmt2(amount)} · ou até ${regras.cartao_parcelas_max}× com juros da operadora`:`Total: ${fmt2(amount)}`,color:"#6366F1",
     tagColor:"rgba(229,34,41,0.12)",tagText:"#818CF8",action:"Pagar com cartão"},
    {id:"prazo",icon:<Calendar size={18}/>,label:"Boleto bancário",tag:`${regras.boleto_vencimento_dias} dias`,
     detail:`Vencimento em ${dueDate}${creditoAtivo?" · a pagar":""}`,highlight:fmt2(creditoAtivo?aPagar(amount):amount),
     sub:boletoDesc||`Após o vencimento: multa de ${String(regras.boleto_multa_pct).replace(".",",")}% e juros de ${String(regras.boleto_juros_mes_pct).replace(".",",")}% ao mês`,color:"#EAB308",
     tagColor:"rgba(234,179,8,0.12)",tagText:"#EAB308",action:"Gerar cobrança"},
  ];
  // Boleto: só quando o dentista paga e o cadastro está liberado (cliente antigo ou N pedidos pagos)
  const METHODS=(responsavel==="paciente"||!boleto.liberado)?ALL_METHODS.filter(m=>m.id!=="prazo"):ALL_METHODS;
  const boletoBloqueado=responsavel==="dentista"&&boleto.carregado&&!boleto.liberado;

  async function handlePay(){
    if(dentist?.previa){setPayError("Prévia do Admin: o pedido não é criado. Feche esta aba para voltar ao cadastro do serviço.");return;}
    if(!profileComplete){onProfileIncomplete();return;}
    if(!method&&!creditoCobreTudo){return;}
    if(!responsavel){return;}
    setLoading(true);
    setPayError(null);
    try{
      const payload={
        method: creditoCobreTudo?"credito":method,
        usarCredito: creditoAtivo,
        services: services||[],
        patient: patient||{},
        freight: freight||{method:"none",value:0},
        couponDiscount: couponDiscount||0,
        couponCode: couponCode||null,
        responsavel,
        nfData: responsavel==="paciente"?nf:null,
        carrinhoChave: patient?.id?String(patient.id):null,
      };
      const res=await fetch("/api/pedidos",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(payload),
      });
      const data=await res.json().catch(()=>({}));
      if(!res.ok||!data.ok){
        const e=new Error(data.error||"Falha ao registrar o pedido (HTTP "+res.status+")");
        e.mensagem=data.error;
        throw e;
      }
      setLoading(false);
      setSuccess({...(data.pago_com_credito&&data.forma==="credito"?{label:"Crédito do cliente"}:METHODS.find(m=>m.id===method)),pagoComCredito:!!data.pago_com_credito,creditoAplicado:Number(data.credito_aplicado)||0,aPagar:Number(data.a_pagar)||0,osId:data.os?.id,numero:data.os?.numero,total:data.total,modoTeste:data.modo_teste,forma:data.forma,expiraEm:data.expira_em,pagamento:data.pagamento||null,erroPagamento:data.erro_pagamento||null});
      // Limpa o carrinho: o pedido já está gravado e aparece em "Meus Pedidos"
      if(onOrderPending)onOrderPending({orderId:data.os?.id,checkoutUrl:null,amount:data.total,servicesList:services||[]});
    }catch(err){
      // Nunca mostrar tela de sucesso/pendente se o checkout não foi criado
      console.error("Erro no pagamento:",err);
      setLoading(false);
      setPayError(err?.mensagem||"Não foi possível registrar o pedido. Nenhuma cobrança foi feita. Tente novamente em instantes ou fale com a equipe D-CAD pelo WhatsApp (98) 98542-5982.");
    }
  }

  const formUrl=process.env.NEXT_PUBLIC_CLICKUP_FORM_URL||"#";
  if(success){
    return(
      <div style={{marginTop:4}}>
        <div style={{background:C.dark2,border:`1px solid ${success.forma==="boleto"||success.pagoComCredito?"rgba(34,197,94,0.35)":"rgba(234,179,8,0.35)"}`,borderRadius:12,padding:24,textAlign:"center",marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:10}}>{success.forma==="boleto"||success.pagoComCredito?<CheckCircle size={40} color={C.green}/>:<Clock size={40} color={C.yellow}/>}</div>
          <div style={{fontSize:18,fontWeight:800,marginBottom:6}}>Pedido OS {success.numero} registrado</div>
          <div style={{fontSize:13,color:C.textSec,marginBottom:6,lineHeight:1.6}}>
            {success.pagoComCredito
              ?<>Pedido pago com o seu crédito e já na fila de trabalho da D-CAD.</>
              :success.forma==="boleto"
              ?<>Seu pedido já entrou na fila de trabalho da D-CAD.<br/>O boleto vence em {dueDate}.</>
              :<>O trabalho começa assim que o pagamento for confirmado.<br/>Sem pagamento em {regras.pedido_expira_horas||24} horas, o pedido é cancelado automaticamente.</>}
            <br/><b style={{color:C.text}}>{success.label} · {fmt2(Number(success.total)||0)}</b>
            {success.creditoAplicado>0&&!success.pagoComCredito&&(
              <><br/><span style={{color:C.green}}>Crédito usado: {fmt2(success.creditoAplicado)}</span> · a pagar: <b style={{color:C.text}}>{fmt2(success.aPagar)}</b></>
            )}
            {success.creditoAplicado>0&&success.pagoComCredito&&(
              <><br/><span style={{color:C.green}}>Crédito usado: {fmt2(success.creditoAplicado)}</span></>
            )}
          </div>
          {success.modoTeste&&(
            <div style={{fontSize:12,color:C.yellow,background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.25)",borderRadius:8,padding:"8px 12px",marginTop:8}}>
              {success.pagamento||success.erroPagamento
                ?"Modo teste: as vendas pelo portal ainda não estão liberadas para os clientes."
                :"Modo teste: nenhuma cobrança foi gerada. As vendas pelo portal ainda não estão liberadas."}
            </div>
          )}
          {responsavel==="paciente"&&(
            <div style={{fontSize:12,color:C.textSec,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:8,padding:"8px 12px",marginTop:8,marginBottom:4}}>
              NF em nome de: <b style={{color:C.text}}>{nf.nome}</b>
            </div>
          )}
        </div>
        {success.osId&&(success.pagamento||success.erroPagamento)&&(
          <div style={{marginBottom:12}}>
            <PagamentoBox osId={success.osId} inicial={success.pagamento} erroInicial={success.erroPagamento} forma={success.forma}/>
          </div>
        )}
        <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.25)",borderRadius:12,padding:20,textAlign:"center",marginBottom:12}}>
          <div style={{fontSize:28,marginBottom:8}}><FolderOpen size={32}/></div>
          <div style={{fontSize:15,fontWeight:800,marginBottom:6}}>Envie os arquivos do caso</div>
          <div style={{fontSize:12,color:C.textSec,lineHeight:1.7,marginBottom:16}}>
            Após confirmar o pagamento, envie os arquivos pelo formulário:<br/>
            <b style={{color:C.text}}>STL · DICOM · Fotografias (JPEG)</b>
          </div>
          <a href={formUrl} target="_blank" rel="noopener noreferrer"
            style={{display:"inline-flex",alignItems:"center",gap:8,background:C.red,color:"#fff",padding:"12px 24px",borderRadius:12,fontWeight:700,fontSize:14,textDecoration:"none"}}>
            Enviar arquivos do caso →
          </a>
        </div>
        {onBackToDashboard&&(
          <button onClick={onBackToDashboard} style={{width:"100%",padding:"11px 0",background:"transparent",border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:13,fontWeight:600,cursor:"pointer"}}>
            ← Voltar ao dashboard
          </button>
        )}
      </div>
    );
  }

  return(
    <div style={{marginTop:4}}>

      {/* ── NF DISCLAIMER POPUP ── */}
      {showNFDisclaimer&&(
        <div onClick={()=>setShowNFDisclaimer(false)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",zIndex:80,display:"flex",alignItems:"center",justifyContent:"center",padding:20,minHeight:"100vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.dark2,border:"1px solid rgba(234,179,8,0.4)",borderRadius:12,padding:24,maxWidth:460,width:"100%"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:10}}><AlertTriangle size={26} color={C.yellow}/></div>
            <div style={{fontSize:15,fontWeight:800,marginBottom:12,textAlign:"center"}}>Nota fiscal em nome do paciente</div>
            <div style={{background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.2)",borderRadius:12,padding:"12px 14px",marginBottom:16,fontSize:13,color:"#FCD34D",lineHeight:1.7}}>
              A nota fiscal emitida pela D-CAD não é passível de dedução no Imposto de Renda, uma vez que a atividade principal da empresa não se enquadra entre as atividades previstas pela legislação como dedutíveis para esse fim.
            </div>
            <div style={{fontSize:13,color:C.textSec,lineHeight:1.6,marginBottom:20}}>
              Ao confirmar, você concorda que está ciente desta condição e autoriza a emissão da nota fiscal em nome do paciente. Após a confirmação, informe os dados do paciente para a emissão correta.
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setShowNFDisclaimer(false)} style={{flex:1,padding:"11px 0",background:C.dark3,border:`1px solid ${C.border}`,borderRadius:12,color:C.textSec,fontSize:13,cursor:"pointer"}}>
                Cancelar
              </button>
              <button onClick={()=>{setShowNFDisclaimer(false);setNfConfirmed(true);}} style={{flex:1,padding:"11px 0",background:"rgba(234,179,8,0.15)",border:"1px solid rgba(234,179,8,0.4)",borderRadius:12,color:"#FCD34D",fontWeight:700,fontSize:13,cursor:"pointer"}}>
                Entendido — continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── RESPONSÁVEL PELO PAGAMENTO ── */}
      <div style={{marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:700,color:C.textSec,marginBottom:8,letterSpacing:.5}}>RESPONSÁVEL PELO PAGAMENTO</div>
        <div style={{display:"flex",gap:8}}>
          {[
            {v:"dentista",icon:<Stethoscope size={14}/>,label:"Dentista"},
            {v:"paciente",icon:<User size={14}/>,label:"Paciente"},
          ].map(r=>(
            <button key={r.v} onClick={()=>{
              if(r.v===responsavel)return;
              setResponsavel(r.v);
              setMethod(null);
              setNfConfirmed(false);
              setNf({nome:"",cpf:"",rua:"",numero:"",bairro:"",complemento:"",cidade:"",estado:"",cep:""});
              if(r.v==="paciente")setShowNFDisclaimer(true);
            }} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"11px 0",border:`1.5px solid ${responsavel===r.v?C.red:C.border}`,borderRadius:12,background:responsavel===r.v?"rgba(229,34,41,0.08)":C.dark2,color:responsavel===r.v?C.red:C.textSec,fontWeight:responsavel===r.v?700:400,fontSize:13,cursor:"pointer",transition:"all .15s"}}>
              <span>{r.icon}</span>{r.label}
            </button>
          ))}
        </div>
        {responsavel==="paciente"&&(
          <div style={{fontSize:13,color:C.yellow,marginTop:6,display:"flex",alignItems:"center",gap:5}}>
            <AlertTriangle size={12} style={{display:"inline",marginRight:4,verticalAlign:"middle"}}/> Cobrança a prazo não disponível para pagamento pelo paciente
          </div>
        )}
      </div>

      {/* ── DADOS DO PACIENTE PARA NF ── */}
      {responsavel==="paciente"&&nfConfirmed&&(
        <div style={{background:"rgba(229,34,41,0.06)",border:"1px solid rgba(229,34,41,0.18)",borderRadius:12,padding:14,marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:700,color:C.textSec,letterSpacing:1,marginBottom:12}}>DADOS DO PACIENTE — EMISSÃO DE NOTA FISCAL</div>
          <NfField label="Nome completo do paciente *" value={nf.nome} onChange={v=>setN("nome",v)} placeholder="Nome conforme documento"/>
          <NfField label="CPF *" value={nf.cpf} onChange={v=>setN("cpf",v)} placeholder="000.000.000-00"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 70px",gap:8}}>
            <NfField label="Rua / Avenida *" value={nf.rua} onChange={v=>setN("rua",v)} placeholder="Nome da rua"/>
            <NfField label="Número *" value={nf.numero} onChange={v=>setN("numero",v)} placeholder="100"/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <NfField label="Bairro *" value={nf.bairro} onChange={v=>setN("bairro",v)} placeholder="Bairro"/>
            <NfField label="Complemento" value={nf.complemento} onChange={v=>setN("complemento",v)} placeholder="Apto, sala..."/>
            <NfField label="Cidade *" value={nf.cidade} onChange={v=>setN("cidade",v)} placeholder="Cidade"/>
            <div style={{marginBottom:10}}>
              <div style={{fontSize:12,fontWeight:700,color:C.textSec,marginBottom:4,letterSpacing:.4}}>ESTADO *</div>
              <select value={nf.estado} onChange={e=>setN("estado",e.target.value)}
                style={{width:"100%",background:C.dark2,border:`1px solid ${nf.estado?"rgba(229,34,41,0.35)":C.border}`,borderRadius:8,padding:"9px 10px",color:nf.estado?C.text:C.textSec,fontSize:12,outline:"none",boxSizing:"border-box"}}>
                <option value="">UF</option>
                {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <NfField label="CEP *" value={nf.cep} onChange={v=>setN("cep",v)} placeholder="00000-000"/>
          {(!nf.nome||!nf.cpf||!nf.rua||!nf.numero||!nf.cidade||!nf.estado||!nf.cep)&&(
            <div style={{fontSize:13,color:C.textSec,textAlign:"center",padding:"4px 0"}}>Preencha os campos obrigatórios para liberar o pagamento</div>
          )}
        </div>
      )}

      {/* ── MÉTODOS DE PAGAMENTO ── */}
      {responsavel&&(responsavel==="dentista"||(responsavel==="paciente"&&nfConfirmed&&nf.nome&&nf.cpf&&nf.rua&&nf.numero&&nf.cidade&&nf.estado&&nf.cep))&&(
        <div>
          {temCredito&&(
            <label style={{display:"flex",alignItems:"center",gap:12,background:creditoAtivo?"rgba(34,197,94,0.08)":C.dark2,border:`1.5px solid ${creditoAtivo?"rgba(34,197,94,0.6)":C.border}`,borderRadius:12,padding:"13px 15px",marginBottom:14,cursor:"pointer"}}>
              <input type="checkbox" checked={usarCredito} onChange={e=>setUsarCredito(e.target.checked)} style={{width:18,height:18,accentColor:"#22C55E",flexShrink:0}}/>
              <span style={{flex:1,minWidth:0}}>
                <span style={{display:"block",fontWeight:700,fontSize:13}}>Usar meu crédito de <span style={{color:C.green}}>{fmt2(saldoCredito)}</span></span>
                <span style={{display:"block",fontSize:12,color:C.textSec,marginTop:2}}>
                  {creditoCobreTudo?"O crédito paga o pedido inteiro.":usarCredito?"Abatido do total; o restante é pago na forma escolhida abaixo.":"Crédito de pedidos anteriores da D-CAD."}
                </span>
              </span>
            </label>
          )}
          {creditoCobreTudo?(
            <>
              {payError&&(
                <div role="alert" style={{display:"flex",alignItems:"flex-start",gap:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.35)",borderRadius:12,padding:"12px 14px",marginBottom:8,fontSize:13,lineHeight:1.5,color:C.text}}>
                  <AlertCircle size={16} color={C.red} style={{flexShrink:0,marginTop:2}}/>
                  <span>{payError}</span>
                </div>
              )}
              <button onClick={handlePay} disabled={loading}
                style={{width:"100%",marginTop:4,padding:"13px 20px",background:loading?"#2a2a2a":"#22C55E",border:"none",borderRadius:12,color:loading?C.textSec:"#0F0F0F",fontSize:14,fontWeight:700,cursor:loading?"not-allowed":"pointer"}}>
                {loading?"Processando...":`Finalizar pedido com crédito · ${fmt2(amount)}`}
              </button>
            </>
          ):(<>
          <div style={{fontSize:13,fontWeight:700,color:C.textSec,marginBottom:10,letterSpacing:.5}}>{creditoAtivo?"FORMA DE PAGAMENTO DO RESTANTE":"FORMA DE PAGAMENTO"}</div>
          {METHODS.map(m=>(
            <button key={m.id} onClick={()=>setMethod(m.id)}
              style={{width:"100%",display:"flex",alignItems:"center",gap:12,
                background:method===m.id?m.color+"10":C.dark2,
                border:`1.5px solid ${method===m.id?m.color:C.border}`,
                borderRadius:12,padding:"13px 15px",cursor:"pointer",textAlign:"left",
                color:C.text,marginBottom:8,transition:"all .15s"}}>
              <div style={{width:44,height:44,borderRadius:12,background:m.tagColor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{m.icon}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2}}>
                  <span style={{fontWeight:700,fontSize:13}}>{m.label}</span>
                  <span style={{fontSize:13,fontWeight:700,background:m.tagColor,color:m.tagText,padding:"2px 7px",borderRadius:16,flexShrink:0}}>{m.tag}</span>
                </div>
                <div style={{fontSize:13,color:C.textSec}}>{m.detail} <b style={{color:method===m.id?m.color:C.text,fontSize:13}}>{m.highlight}</b></div>
                <div style={{fontSize:12,color:C.textSec,marginTop:1}}>{m.sub}</div>
              </div>
              <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${method===m.id?m.color:C.border}`,background:method===m.id?m.color:"transparent",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                {method===m.id&&<div style={{width:6,height:6,borderRadius:"50%",background:"#fff"}}/>}
              </div>
            </button>
          ))}
          {boletoBloqueado&&(
            <div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:C.textSec,background:C.dark2,border:`1px dashed ${C.border}`,borderRadius:12,padding:"10px 14px",marginBottom:8}}>
              <Calendar size={14} style={{flexShrink:0}}/>
              <span>Boleto disponível após {boleto.necessarios} pedidos realizados{boleto.pagos>0?` (você já fez ${boleto.pagos})`:""}.</span>
            </div>
          )}
          {payError&&(
            <div role="alert" style={{display:"flex",alignItems:"flex-start",gap:8,background:"rgba(229,34,41,0.08)",border:"1px solid rgba(229,34,41,0.35)",borderRadius:12,padding:"12px 14px",marginBottom:8,fontSize:13,lineHeight:1.5,color:C.text}}>
              <AlertCircle size={16} color={C.red} style={{flexShrink:0,marginTop:2}}/>
              <span>{payError}</span>
            </div>
          )}
          {method&&(
            <button onClick={handlePay} disabled={loading}
              style={{width:"100%",marginTop:4,padding:"13px 20px",
                background:loading?"#2a2a2a":METHODS.find(m=>m.id===method).color,
                border:"none",borderRadius:12,color:loading?C.textSec:"#fff",
                fontSize:14,fontWeight:700,cursor:loading?"not-allowed":"pointer",
                display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
              {loading?"Processando...":METHODS.find(m=>m.id===method).action+" via InfinitePay →"}
            </button>
          )}
          <div style={{marginTop:10,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
            <span style={{fontSize:12,color:C.textSec}}>Pagamento processado por</span>
            <span style={{fontSize:12,fontWeight:700,color:"#22C55E"}}>InfinitePay</span>
            <span style={{fontSize:12,color:C.textSec}}>SSL</span>
          </div>
          </>)}
        </div>
      )}
    </div>
  );
}

function NfField({label,value,onChange,placeholder}){
  return(
    <div style={{marginBottom:10}}>
      <div style={{fontSize:12,fontWeight:700,color:C.textSec,marginBottom:4,letterSpacing:.4}}>{label}</div>
      <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{width:"100%",background:C.dark2,border:`1px solid ${value?"rgba(229,34,41,0.35)":C.border}`,borderRadius:8,padding:"9px 11px",color:C.text,fontSize:12,outline:"none",boxSizing:"border-box",transition:"border-color .2s"}}/>
    </div>
  );
}

function Step({title,sub,badge,badgeColor,children,onBack}){return(<div>{onBack&&<BackBtn onClick={onBack}/>}{badge&&<span style={{display:"inline-block",fontSize:12,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",background:badgeColor+"22",color:badgeColor,padding:"3px 10px",borderRadius:16,marginBottom:10}}>{badge}</span>}<div style={{fontSize:18,fontWeight:800,lineHeight:1.3,marginBottom:5}}>{title}</div><div style={{fontSize:13,color:C.textSec,marginBottom:18,lineHeight:1.6}}>{sub}</div>{children}</div>);}
function BackBtn({onClick}){return(<button onClick={onClick} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:C.textSec,fontSize:13,cursor:"pointer",padding:"0 0 16px 0"}}>← Voltar</button>);}
function Btn({children,onClick,disabled,style:sx}){return(<button onClick={onClick} disabled={disabled} style={{width:"100%",padding:"13px 20px",background:disabled?"#2a2a2a":C.red,border:"none",borderRadius:12,color:disabled?C.textMut:"#fff",fontSize:14,fontWeight:700,cursor:disabled?"not-allowed":"pointer",...(sx||{})}}>{children}</button>);}
function Row({label,val,bold,red,small}){return(<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:small?"3px 0":"5px 0"}}><span style={{fontSize:small?11:13,color:bold?C.text:C.textSec}}>{label}</span><span style={{fontSize:small?11:13,fontWeight:bold?800:600,color:red?C.red:C.text}}>{val}</span></div>);}
function Field({label,value,onChange,placeholder,type="text"}){return(<div style={{marginBottom:12}}><label style={{fontSize:13,fontWeight:700,color:C.textSec,display:"block",marginBottom:5,letterSpacing:.5}}>{label}</label><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{width:"100%",background:C.dark2,border:`1px solid ${value?"rgba(229,34,41,0.35)":C.border}`,borderRadius:12,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box",transition:"border-color .2s"}}/></div>);}
function btnStyle(bg,disabled){return{width:"100%",padding:"13px 20px",background:disabled?"#2a2a2a":bg,border:"none",borderRadius:12,color:disabled?C.textMut:"#fff",fontSize:14,fontWeight:700,cursor:disabled?"not-allowed":"pointer",marginBottom:0};}
