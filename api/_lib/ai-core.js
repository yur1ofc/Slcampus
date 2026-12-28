// SLCampus AI Core — gateway multi-provider (Gemini + Groq).
// As chaves ficam somente no servidor. O frontend continua usando os endpoints
// antigos (/api/mentor-chat e /api/gemini), então a troca de provedor é transparente.
const quota = require('./gemini-admin-quota');

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const TEXT_MODEL = process.env.SLC_AI_TEXT_MODEL || 'openai/gpt-oss-120b';
const SMALL_TEXT_MODEL = process.env.SLC_AI_FALLBACK_MODEL || 'openai/gpt-oss-20b';
const VISION_MODEL = process.env.SLC_AI_VISION_MODEL || 'qwen/qwen3.8-27b';
const GEMINI_MODEL = process.env.SLC_AI_GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_VISION_MODEL = process.env.SLC_AI_GEMINI_VISION_MODEL || GEMINI_MODEL;
const MAX_RETRIES = 0;
const TIMEOUT_MS = Number(process.env.SLC_AI_TIMEOUT_MS || 20000);
const PDF_MAX_TEXT_CHARS = 64000;
const CHUNK_CHARS = 10000;

function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
function requestId(prefix='ai'){ return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,9)}`; }

// O frontend histórico do SLCampus envia systemInstruction no formato nativo
// do Gemini ({ parts: [{ text: '...' }] }). O Groq/OpenAI espera uma string
// em messages[].content. Normalizamos aqui para que os dois provedores recebam
// exatamente o formato que cada API espera.
function normalizeSystemInstruction(value){
  if(value == null) return '';
  if(typeof value === 'string') return value;
  if(Array.isArray(value)){
    return value.map(normalizeSystemInstruction).filter(Boolean).join('\n');
  }
  if(typeof value === 'object'){
    if(typeof value.text === 'string') return value.text;
    if(Array.isArray(value.parts)){
      return value.parts.map(part=>{
        if(typeof part === 'string') return part;
        return part && typeof part.text === 'string' ? part.text : '';
      }).filter(Boolean).join('\n');
    }
    if(typeof value.content === 'string') return value.content;
  }
  return String(value);
}
function isRetryable(status, data){
  const msg=String(data?.error?.message||data?.error?.status||'').toLowerCase();
  return [408,429,500,502,503,504].includes(status) || /overload|temporar|unavailable|timeout|rate.?limit|capacity|resource.?exhausted/.test(msg);
}
function jsonText(data){ return data?.choices?.[0]?.message?.content || ''; }
function geminiText(data){
  return (data?.candidates||[]).flatMap(c=>c?.content?.parts||[]).map(p=>p?.text||'').join('');
}
const providerCooldowns={gemini:0,groq:0};
function setProviderCooldown(provider,ms){providerCooldowns[provider]=Date.now()+Math.max(0,Math.min(15*60*1000,ms||0));}
function providerIsCoolingDown(provider){return providerCooldowns[provider]>Date.now();}
function providerCooldownRemaining(provider){return Math.max(0,providerCooldowns[provider]-Date.now());}

function providerOrder(){
  const raw=String(process.env.SLC_AI_PROVIDER_ORDER||'groq,gemini').toLowerCase();
  const list=raw.split(',').map(x=>x.trim()).filter(x=>x==='gemini'||x==='groq');
  return [...new Set(list.length?list:['groq','gemini'])];
}

function geminiContentsToGroq(contents){
  return (contents||[]).map((c)=>{
    const role=c?.role==='model'?'assistant':'user';
    const parts=Array.isArray(c?.parts)?c.parts:[];
    const textParts=[];
    const media=[];
    for(const part of parts){
      if(part?.text) textParts.push(String(part.text));
      const d=part?.inline_data || part?.inlineData;
      if(d?.data && /^image\//i.test(String(d.mime_type||d.mimeType||''))){
        const mime=String(d.mime_type||d.mimeType||'image/jpeg');
        media.push({type:'image_url',image_url:{url:`data:${mime};base64,${d.data}`}});
      }
    }
    if(media.length) return {role,content:[{type:'text',text:textParts.join('\n')},...media]};
    return {role,content:textParts.join('\n')};
  }).filter(m=>m.content && (typeof m.content==='string'?m.content.trim():m.content.length));
}

function geminiContentsFromMessages(messages){
  return (messages||[]).map(m=>{
    const role=m?.role==='assistant'?'model':'user';
    if(Array.isArray(m?.content)){
      const parts=[];
      for(const item of m.content){
        if(item?.type==='text' && item.text) parts.push({text:String(item.text)});
        if(item?.type==='image_url' && item.image_url?.url){
          const match=String(item.image_url.url).match(/^data:([^;]+);base64,(.+)$/s);
          if(match) parts.push({inlineData:{mimeType:match[1],data:match[2]}});
        }
      }
      return {role,parts};
    }
    return {role,parts:[{text:String(m?.content||'')}]} ;
  }).filter(x=>x.parts?.length);
}

function geminiPayload({messages,systemInstruction='',json=false,maxTokens=1400,model=GEMINI_MODEL,reasoningEffort='medium'}){
  const generationConfig={
    temperature:0.35,
    maxOutputTokens:maxTokens
  };
  if(json) generationConfig.responseMimeType='application/json';
  const contents=geminiContentsFromMessages(messages);
  const payload={contents,generationConfig};
  if(systemInstruction) payload.systemInstruction={parts:[{text:String(systemInstruction)}]};
  return payload;
}

async function callGemini({messages,systemInstruction='',json=false,model=GEMINI_MODEL,operation='mentor',uid,email,requestId:rid,maxTokens=1400,reasoningEffort='medium'}){
  systemInstruction=normalizeSystemInstruction(systemInstruction);
  const key=process.env.GEMINI_API_KEY;
  if(!key) return {ok:false,status:503,error:'GEMINI_API_KEY não configurada no Vercel.',code:'GEMINI_NOT_CONFIGURED',provider:'gemini',retryable:true};
  const current=model || GEMINI_MODEL;
  const reservation=await quota.reserveGlobalCall({uid,email,operation,model:current,requestId:rid,provider:'gemini'});
  if(reservation.blocked){
    return {ok:false,status:503,blocked:true,provider:'gemini',code:reservation.reason==='provider-limit'?'GEMINI_LOCAL_LIMIT':operation==='import'?'GLOBAL_AI_LIMIT':'GLOBAL_CHAT_LIMIT',error:reservation.reason==='provider-limit'?'Limite interno diário reservado para o Gemini atingido.':'Limite interno diário de IA atingido temporariamente.',providerLimit:reservation.providerLimit};
  }
  const started=Date.now();
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),TIMEOUT_MS);
  let status=503,data={},outcome='error';
  try{
    const payload=geminiPayload({messages,systemInstruction,json,maxTokens,model:current,reasoningEffort});
    const response=await fetch(`${GEMINI_URL}/${encodeURIComponent(current)}:generateContent?key=${encodeURIComponent(key)}`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal
    });
    status=response.status;
    const retryAfterHeader=response.headers.get('retry-after');
    const retryAfterMs=retryAfterHeader && /^\d+(?:\.\d+)?$/.test(retryAfterHeader) ? Number(retryAfterHeader)*1000 : 0;
    data=await response.json().catch(()=>({}));
    if(retryAfterMs) data.__retryAfterMs=retryAfterMs;
    outcome=response.ok?'success':(isRetryable(status,data)?'transient-error':'error');
    if(response.ok){
      const text=geminiText(data);
      providerCooldowns.gemini=0;
      return {ok:true,status,provider:'gemini',modelUsed:current,data,text,usage:data?.usageMetadata||{},attempts:1};
    }
  }catch(err){
    status=err?.name==='AbortError'?504:503;
    data={error:{message:err?.name==='AbortError'?`A IA demorou mais de ${Math.round(TIMEOUT_MS/1000)}s para responder.`:(err?.message||'Falha de rede ao chamar o Gemini.')}};
  }finally{
    clearTimeout(timer);
    await quota.finishCall(reservation.logId,{status:outcome,httpStatus:status,success:outcome==='success',latencyMs:Date.now()-started,errorMessage:data?.error?.message||'',retryable:isRetryable(status,data),provider:'gemini',model:current});
  }
  const raw=data?.error?.message||data?.error?.status||'';
  const retryAfterMs=Number(data?.__retryAfterMs||0);
  return {ok:false,status,provider:'gemini',modelUsed:current,data,retryable:isRetryable(status,data),retryAfterMs,error:status===429?'O Gemini está no limite temporário de uso.':status===503?'O Gemini está temporariamente sobrecarregado.':raw||`Erro HTTP ${status} do Gemini.`,code:status===429?'GEMINI_429':status===504?'GEMINI_504':'GEMINI_ERROR'};
}

async function callGroq({messages,systemInstruction='',json=false,model=TEXT_MODEL,operation='mentor',uid,email,requestId:rid,maxTokens=1400,reasoningEffort='medium'}){
  systemInstruction=normalizeSystemInstruction(systemInstruction);
  const key=process.env.GROQ_API_KEY;
  if(!key) return {ok:false,status:503,error:'GROQ_API_KEY não configurada no Vercel.',code:'GROQ_NOT_CONFIGURED',provider:'groq',retryable:true};
  const models = model===VISION_MODEL ? [VISION_MODEL] : [model, SMALL_TEXT_MODEL].filter((v,i,a)=>v && a.indexOf(v)===i);
  let last=null;
  for(let mi=0;mi<models.length;mi++){
    const current=models[mi];
    for(let attempt=0;attempt<=MAX_RETRIES;attempt++){
      const reservation=await quota.reserveGlobalCall({uid,email,operation,model:current,requestId:rid,provider:'groq'});
      if(reservation.blocked){
        return {ok:false,status:503,blocked:true,provider:'groq',code:reservation.reason==='provider-limit'?'GROQ_LOCAL_LIMIT':operation==='import'?'GLOBAL_AI_LIMIT':'GLOBAL_CHAT_LIMIT',error:reservation.reason==='provider-limit'?'Limite interno diário reservado para o Groq atingido.':'Limite interno diário de IA atingido temporariamente.',providerLimit:reservation.providerLimit};
      }
      const started=Date.now();
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),TIMEOUT_MS);
      let status=503,data={},outcome='error';
      try{
        const payload={model:current,messages,temperature:current===VISION_MODEL?0.2:0.35,max_completion_tokens:maxTokens,stream:false};
        if(systemInstruction) payload.messages=[{role:'system',content:systemInstruction},...messages];
        if(json) payload.response_format={type:'json_object'};
        if(current.startsWith('openai/gpt-oss-')) payload.reasoning_effort=reasoningEffort;
        if(current===VISION_MODEL) payload.reasoning_effort='none';
        const response=await fetch(GROQ_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify(payload),signal:controller.signal});
        status=response.status;
        const retryAfterHeader=response.headers.get('retry-after');
        const retryAfterMs=retryAfterHeader && /^\d+(?:\.\d+)?$/.test(retryAfterHeader) ? Number(retryAfterHeader)*1000 : 0;
        data=await response.json().catch(()=>({}));
        if(retryAfterMs) data.__retryAfterMs=retryAfterMs;
        outcome=response.ok?'success':(isRetryable(status,data)?'transient-error':'error');
        if(response.ok){providerCooldowns.groq=0;return {ok:true,status,provider:'groq',modelUsed:current,data,text:jsonText(data),usage:data.usage||{},attempts:mi+attempt+1};}
        last={ok:false,status,data,model:current,transient:isRetryable(status,data)};
      }catch(err){
        status=err?.name==='AbortError'?504:503;
        data={error:{message:err?.name==='AbortError'?`A IA demorou mais de ${Math.round(TIMEOUT_MS/1000)}s para responder.`:(err?.message||'Falha de rede ao chamar o Groq.')}};
        last={ok:false,status,data,model:current,transient:true};
      }finally{
        clearTimeout(timer);
        await quota.finishCall(reservation.logId,{status:outcome,httpStatus:status,success:outcome==='success',latencyMs:Date.now()-started,errorMessage:data?.error?.message||'',retryable:isRetryable(status,data),provider:'groq',model:current});
      }
      if(!last?.transient) break;
    }
    if(current===VISION_MODEL) break;
  }
  const status=last?.status||503;
  const raw=last?.data?.error?.message||'';
  return {ok:false,status,provider:'groq',retryAfterMs:Number(last?.data?.__retryAfterMs||0),error:status===429?'O Groq atingiu o limite temporário de requisições.':status===503?'O Groq está temporariamente indisponível.':raw||`Erro HTTP ${status} da IA.`,code:status===429?'GROQ_429':status===504?'GROQ_504':'GROQ_ERROR',retryable:isRetryable(status,last?.data||{})};
}

async function callAI({messages,systemInstruction='',json=false,operation='mentor',uid,email,requestId:rid,maxTokens=1400,reasoningEffort='medium',model,geminiModel}){
  systemInstruction=normalizeSystemInstruction(systemInstruction);
  const order=providerOrder();
  let last=null;
  for(const provider of order){
    if(providerIsCoolingDown(provider)) continue;
    const result=provider==='gemini'
      ? await callGemini({messages,systemInstruction,json,operation,uid,email,requestId:rid,maxTokens,reasoningEffort,model:geminiModel||GEMINI_MODEL})
      : await callGroq({messages,systemInstruction,json,operation,uid,email,requestId:rid,maxTokens,reasoningEffort,model:model||TEXT_MODEL});
    if(result.ok) return result;
    last=result;
    if(result.code==='GEMINI_NOT_CONFIGURED' || result.code==='GROQ_NOT_CONFIGURED'){
      setProviderCooldown(provider,10*60*1000);
    }else if(result.code==='GEMINI_LOCAL_LIMIT' || result.code==='GROQ_LOCAL_LIMIT'){
      setProviderCooldown(provider,10*60*1000);
    }else if(result.retryable || [408,429,500,502,503,504].includes(result.status)){
      setProviderCooldown(provider,result.retryAfterMs||30*1000);
    }
  }
  const remaining=order.filter(providerIsCoolingDown);
  if(last && !last.retryAfterMs && remaining.length===order.length) last.retryAfterMs=Math.max(...remaining.map(providerCooldownRemaining));
  return last||{ok:false,status:503,error:'Nenhum provedor de IA está disponível.',code:'AI_NO_PROVIDER'};
}

function sniffMimeFromBase64(data, declared=''){
  const raw=String(data||'').replace(/\s/g,'');
  const declaredMime=String(declared||'').toLowerCase().split(';')[0].trim();
  try{
    const b=Buffer.from(raw,'base64');
    if(!b.length) return null;
    const head=b.subarray(0,16).toString('ascii');
    if(head.startsWith('%PDF-')) return 'application/pdf';
    if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47) return 'image/png';
    if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff) return 'image/jpeg';
    if(b.subarray(0,4).toString('ascii')==='RIFF'&&b.subarray(8,12).toString('ascii')==='WEBP') return 'image/webp';
  }catch(_){}
  return declaredMime||null;
}

function dataUrlFromPart(part){
  const d=part?.inline_data||part?.inlineData;
  if(!d?.data) return null;
  const detected=sniffMimeFromBase64(d.data,d.mime_type||d.mimeType||'');
  if(!detected || !/^image\/(png|jpeg|webp)$/i.test(detected)) return null;
  const raw=String(d.data).replace(/\s/g,'');
  try{ if(!Buffer.from(raw,'base64').length) return null; }catch(_){ return null; }
  return {mime:detected,dataUrl:`data:${detected};base64,${raw}`};
}

function normalizeExtractedPdfText(text){
  return String(text||'')
    .replace(/\r/g,'')
    .replace(/[\u00ad]/g,'')
    // Só junta palavra hifenizada: "--" no fim da linha é coluna vazia do SIGAA.
    .replace(/(?<=[a-zà-ú])-\n(?=[a-zà-ú])/g,'')
    .replace(/[ \t]+\n/g,'\n')
    .replace(/\n{3,}/g,'\n\n')
    .trim();
}

function splitIntoChunks(text, size=CHUNK_CHARS){
  const source=normalizeExtractedPdfText(text);
  if(!source) return [];
  const chunks=[];
  let start=0;
  while(start<source.length){
    let end=Math.min(source.length,start+size);
    if(end<source.length){
      const candidates=[source.lastIndexOf('\n\n',end),source.lastIndexOf('\n',end),source.lastIndexOf(' ',end)];
      const cut=candidates.find(v=>v>start+Math.floor(size*0.65));
      if(cut>0) end=cut;
    }
    chunks.push(source.slice(start,end).trim());
    start=end;
  }
  return chunks;
}

async function extractPdfText(contents){
  let pdfCount=0; const out=[]; let total=0;
  for(const c of (contents||[])){
    for(const part of (c?.parts||[])){
      const d=part?.inline_data||part?.inlineData;
      const detected=sniffMimeFromBase64(d?.data,d?.mime_type||d?.mimeType||'');
      if(d?.data && detected==='application/pdf'){
        pdfCount++;
        const buffer=Buffer.from(String(d.data),'base64');
        if(buffer.length>12*1024*1024) throw new Error('PDF muito grande. Envie um arquivo de até 12 MB.');
        try{
          const pdfParse=require('pdf-parse');
          const parsed=await pdfParse(buffer);
          const remaining=Math.max(0,PDF_MAX_TEXT_CHARS-total);
          const text=String(parsed.text||'').slice(0,remaining);
          if(text) out.push(text);
          total+=text.length;
          if(total>=PDF_MAX_TEXT_CHARS) break;
        }catch(err){ throw new Error(`Não consegui extrair o texto do PDF: ${err.message||'arquivo incompatível'}`); }
      }
    }
    if(total>=PDF_MAX_TEXT_CHARS) break;
  }
  const text=normalizeExtractedPdfText(out.join('\n\n--- NOVO PDF ---\n\n'));
  return {pdfCount,text,pdfChunks:splitIntoChunks(text)};
}

async function buildMessagesFromGemini(contents){
  const pdf=await extractPdfText(contents);
  const normalized=[];
  let hasImage=false;
  for(const c of (contents||[])){
    const role=c?.role==='model'?'assistant':'user';
    const parts=Array.isArray(c?.parts)?c.parts:[];
    const text=[]; const media=[];
    for(const part of parts){
      if(part?.text) text.push(String(part.text));
      const img=dataUrlFromPart(part);
      if(img){ hasImage=true; media.push({type:'image_url',image_url:{url:img.dataUrl}}); }
    }
    if(text.length || media.length) normalized.push({role,content:media.length?[{type:'text',text:text.join('\n')},...media]:text.join('\n')});
  }
  if(pdf.text){
    normalized.push({role:'user',content:`CONTEÚDO EXTRAÍDO DE PDF(S):\n${pdf.text}\n\nUse somente os dados presentes no conteúdo acima para a importação. Se algo não estiver legível ou presente, não invente.`});
  }
  return {messages:normalized,hasImage,pdfCount:pdf.pdfCount,pdfChunks:pdf.pdfChunks};
}



// Parser determinístico de histórico SIGAA. Serve como rede de segurança para
// PDFs cujo texto foi extraído corretamente, mas cuja resposta da IA não respeitou
// o schema. Não inventa dados: só aceita registros com período, código e situação.
function parseSigaaHistoryText(text){
  const source=normalizeExtractedPdfText(text);
  const statusRe='APR(?:N)?|CANC|DISP|MATR|REC|REP(?:F|MF|N|NF)?|TRANC|TRANS|INCORP|CUMP';
  const statusMap=new Set(['APR','APRN','CANC','DISP','MATR','REC','REP','REPF','REPMF','REPN','REPNF','TRANC','TRANS','INCORP','CUMP']);
  const rows=[];
  const cleanName=(value)=>String(value||'')
    .replace(/\s+/g,' ').replace(/^[-–—:]+|[-–—:]+$/g,'').trim()
    .replace(/\s+(?:Dr|Dra|Prof|Profa|MSc|Esp|Me|Ma)\.?(?:\s+[^\d]+)?$/i,'').trim();
  const toNum=(v)=>v==='--'?null:Number(String(v||'').replace(',','.'));
  const pushRow=(period,codigo,nome,nums,status)=>{
    period=String(period||'').trim(); codigo=String(codigo||'').replace(/\s+/g,'').toUpperCase();
    status=String(status||'').toUpperCase(); nome=cleanName(nome);
    if(!/^\d{4}\.\d$/.test(period)||!codigo||!statusMap.has(status)||!nome) return;
    if(/^ENADE$/i.test(nome)||/^(Histórico|Nome|Ano\/Período|Componentes|Página|Legenda)\b/i.test(nome)) return;
    const vals=(nums||[]).map(toNum);
    let notaFinal=null, frequencia=null;
    for(let i=vals.length-1;i>=0;i--){ if(vals[i]!==null){notaFinal=vals[i];break;} }
    if(/^(MATR|REC|TRANC|CANC)$/i.test(status)) notaFinal=null;
    if(vals.length>=4 && vals[3]!==null && vals[3]>=0 && vals[3]<=100) frequencia=vals[3];
    rows.push({periodo:period,codigo,nome,cargaHoraria:vals.length?Number(vals[0])||0:0,creditos:0,notaFinal,status,frequencia});
  };

  // Formato real do pdf-parse (SIGAA/UFOB): período numa linha, nome, docente e
  // as colunas grudadas: turma, situação, código, CH, freq., nota mín., hora-aula, média.
  const gluedRe=/^(?:\d{2}|--)(APRN|APR|CANC|DISP|MATR|REC|REPMF|REPNF|REPF|REPN|REP|TRANC|TRANS|INCORP|CUMP)([A-Z]{2,5}\d{4})(\d{2,3}?)(100,0|\d{1,2},\d|--)(\d{1,2}\.\d|--)[*e&#@§%]?(\d{2,3})(\d{1,2}\.\d|--)$/;
  let block=null;
  for(const line of source.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)){
    if(/^Componentes Curriculares Obrigat[óo]rios Pendentes/i.test(line)) break;
    if(/^\d{4}\.\d$/.test(line)){ block={periodo:line,nome:[],docente:false}; continue; }
    if(!block) continue;
    const m=line.match(gluedRe);
    if(m){
      const [,status,codigo,ch,freq,,,media]=m;
      pushRow(block.periodo,codigo,block.nome.join(' '),[ch,freq,null,media],status);
      block=null; continue;
    }
    if(/\(\d+h\)/.test(line)) block.docente=true;
    else if(!block.docente) block.nome.push(line);
  }
  const glued=rows.length>0;

  // SIGAA's extracted PDF text can place a complete row on one line.
  // Accept the row whenever period, component code, numeric columns and status are present,
  // even if the teacher/name spacing differs between PDF versions.
  const lineRows=source.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const headerRe=/^(\d{4}\.\d)\s+(.+)$/;
  const fullRowRe=new RegExp('^(\\d{4}\\.\\d)\\s+(.*?)\\s+([A-Z]{2,5}\\s?\\d{3,5})\\s+(.*?)(?:\\s+)(\\d{2,3})\\s+(\\d+)\\s+(\\d+)\\s+([\\d,.-]+|--)\\s+([\\d,.-]+|--)\\s+([\\d,.-]+|--)\\s+('+statusRe+')\\s*$','i');
  const tailRe=new RegExp('(?:^|\\s)([A-Z]{2,5}\\s?\\d{3,5})\\s+(\\d{2,3})\\s+(\\d+)\\s+(\\d+)\\s+([\\d,.-]+|--)\\s+([\\d,.-]+|--)\\s+([\\d,.-]+|--)\\s+('+statusRe+')\\s*$','i');
  let pendingPeriod='', pendingName='';
  for(const line of (glued?[]:lineRows)){
    if(/^(Componentes Curriculares Obrigatórios Pendentes|Componentes Extra Curriculares|Legenda\b)/i.test(line)) { pendingPeriod=''; pendingName=''; break; }
    const full=line.match(fullRowRe);
    if(full){
      const nums=[full[5],full[6],full[7],full[8],full[9],full[10]];
      pushRow(full[1],full[3],full[2],nums,full[11]);
      pendingPeriod=''; pendingName=''; continue;
    }
    const h=line.match(headerRe);
    if(h && !/^(Histórico|Nome:|Ano\/Período|Componentes|Página)/i.test(line)){
      pendingPeriod=h[1]; pendingName=h[2].trim();
      // A header can itself contain a course code and the trailing result columns.
      const tail=line.match(tailRe);
      if(tail){
        const namePart=line.slice(line.indexOf(h[1])+h[1].length, line.indexOf(tail[1])).trim();
        pushRow(h[1],tail[1],namePart,[tail[2],tail[3],tail[4],tail[5],tail[6],tail[7]],tail[8]);
        pendingPeriod=''; pendingName='';
      }
      continue;
    }
    if(pendingPeriod){
      const tail=line.match(tailRe);
      if(tail){
        const codeIndex=line.search(new RegExp(tail[1].replace(/([.*+?^${}()|[\]\\])/g,'\\$1'),'i'));
        const namePart=codeIndex>0 ? line.slice(0,codeIndex).trim() : pendingName;
        pushRow(pendingPeriod,tail[1],namePart || pendingName,[tail[2],tail[3],tail[4],tail[5],tail[6],tail[7]],tail[8]);
        pendingPeriod=''; pendingName=''; continue;
      }
      // If the line is just part of the discipline name, retain it for the next result line.
      if(!/^(Dr|Dra|Prof|Profa|MSc|Esp|Me|Ma)\.?\s/i.test(line) && !/^\d{2,3}\s+\d+\s+\d+/.test(line)) pendingName=`${pendingName} ${line}`.trim();
    }
  }

  // Fallback for PDFs where pdf-parse collapses line breaks into large blocks.
  if(!rows.length){
    const blockRe=/(^|\n)(\d{4}\.\d)\s+([\s\S]*?)(?=\n\d{4}\.\d\s+|\nPágina\s+\d+\s+de\s+\d+|\nComponentes Curriculares Obrigatórios Pendentes|\nComponentes Extra Curriculares|\nLegenda\b|$)/g;
    let match;
    while((match=blockRe.exec(source))){
      const periodo=match[2]; const block=match[3].replace(/\s+/g,' ').trim();
      if(!block || /^(ENADE\b|SISU\b)/i.test(block)) continue;
      const codeMatch=block.match(/\b([A-Z]{2,5}\s?\d{3,5})\b/); if(!codeMatch) continue;
      const statusMatch=block.match(new RegExp('\\b('+statusRe+')\\b\\s*$','i')); if(!statusMatch) continue;
      const before=block.slice(0,codeMatch.index).trim();
      const teacherAt=before.search(/\s+(?:Dr|Dra|Prof|Profa|MSc|Esp|Me|Ma)\.?\s+/i);
      const nome=cleanName(teacherAt>0?before.slice(0,teacherAt):before);
      const tail=block.slice(codeMatch.index+codeMatch[0].length,statusMatch.index);
      const nums=[...tail.matchAll(/(?:^|\s)(\d+(?:[.,]\d+)?|--)(?=\s|$)/g)].map(m=>m[1]);
      pushRow(periodo,codeMatch[1],nome,nums,statusMatch[1]);
    }
  }

  const periods={};
  for(const row of rows){
    if(!periods[row.periodo]) periods[row.periodo]=[];
    if(!periods[row.periodo].some(x=>x.codigo===row.codigo)) periods[row.periodo].push(row);
  }
  const periodos=Object.keys(periods).sort().map(periodo=>({periodo,disciplinas:periods[periodo]})).filter(p=>p.disciplinas.length);
  const atual=[...periodos].reverse().find(p=>p.disciplinas.some(d=>String(d.status||d.situacao||'').toUpperCase()==='MATR'||String(d.status||d.situacao||'').toUpperCase()==='REC'))?.periodo||'';
  return {periodos,periodoAtualDetectado:atual,equivalencias:[]};
}

// Atestado de matrícula do SIGAA: legenda (código → nome, docente, sala) e
// tabela de horários. Só entram turmas com status MATRICULADO.
function parseSigaaEnrollmentText(text){
  const lines=String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const all=lines.join('\n');
  if(!/ATESTADO DE MATR[ÍI]CULA/i.test(all)) return null;
  const turmas={};
  const table=lines.findIndex(l=>/^TABELA DE HOR[ÁA]RIOS/i.test(l));
  if(table<0) return null;
  for(let i=0;i<table;i++){
    if(!/^[A-Z]{2,5}\d{4}$/.test(lines[i])) continue;
    let t=i+1; while(t<table && !/^Tipo:/i.test(lines[t])) t++;
    const before=lines.slice(i+1,t);
    if(t>=table || before.length<2) continue;
    let e=t+1; while(e<table && !/^[A-Z]{2,5}\d{4}$/.test(lines[e])) e++;
    if(!lines.slice(t+1,e).some(l=>/^MATRICULADO$/i.test(l))) continue;
    turmas[lines[i]]={materia:before.slice(0,-1).join(' '),professor:before[before.length-1],local:(lines[t].split(/Local:/i)[1]||'').trim()};
  }
  const sala=(local,dia)=>{
    const porDia=[...local.matchAll(/\s*([^()]+?)\s*\(([2-7]+)[MTN]\d+\)/g)];
    return porDia.length ? (porDia.find(m=>m[2].includes(String(dia+1)))?.[1]||'') : local;
  };
  const dias=['domingo','segunda','terca','quarta','quinta','sexta','sabado'];
  const slots=[]; let times=[];
  for(const line of lines.slice(table+1)){
    if(/^ATEN[ÇC][ÃA]O/i.test(line)) break;
    const cells=line.match(/---|[A-Z]{2,5}\d{4}/g);
    if(cells && cells.join('')===line.replace(/\s+/g,'') && cells.length===7 && times.length>=2){
      const [inicio,fim]=times.slice(-2);
      cells.forEach((codigo,dia)=>{ if(turmas[codigo]) slots.push({codigo,dia,inicio,fim}); });
      times=[];
    }else times.push(...(line.match(/\d{2}:\d{2}/g)||[]));
  }
  const aulas=[];
  slots.sort((a,b)=>a.dia-b.dia||a.inicio.localeCompare(b.inicio)).forEach(s=>{
    const t=turmas[s.codigo]; const last=aulas[aulas.length-1];
    if(last && last.codigo===s.codigo && last.dia===dias[s.dia] && last.fim===s.inicio){ last.fim=s.fim; return; }
    aulas.push({codigo:s.codigo,materia:t.materia,dia:dias[s.dia],inicio:s.inicio,fim:s.fim,sala:sala(t.local,s.dia),professor:t.professor});
  });
  if(!aulas.length) return null;
  const periodo=all.match(/Per[íi]odo Letivo:\s*(\d{4}\.\d)\s*\(\d{2}\/\d{2}\/\d{4}\s*[àa]\s*(\d{2})\/(\d{2})\/(\d{4})/i);
  return {aulas,periodo:periodo?.[1]||'',periodoFim:periodo?`${periodo[4]}-${periodo[3]}-${periodo[2]}`:''};
}

// Agenda acadêmica em PDF (formato UFOB): linhas "público, datas, descrição".
// Só entram as linhas para estudantes e para toda a universidade.
function parseAcademicCalendarText(text){
  const lines=String(text||'').split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
  if(!lines.some(l=>/AGENDA ACAD[ÊE]MICA/i.test(l))) return null;
  const row=/(?:^| )(UFOB|Estudantes) ((?:Até |A partir (?:de )?)?\d{2}[\d\/]*(?: ?(?:a|até) \d{2}[\d\/]*)?)(?: (.*))?$/;
  const iso=(d,m,a)=>`${a}-${m}-${d}`;
  const eventos=[];
  lines.forEach((line,i)=>{
    const m=line.match(row); if(!m) return;
    const partes=m[2].replace(/^(Até|A partir( de)?) /,'').split(/ ?(?:a|até) /);
    const ultima=partes[partes.length-1].match(/^(\d{2})\/(\d{2})\/(?:\d{2}\/)?(\d{4})$/);
    if(!ultima) return;
    const [,d2,m2,ano]=ultima;
    const p=partes[0].match(/^(\d{2})(?:\/(\d{2}))?(?:\/(\d{4}))?$/);
    let inicio=partes.length>1 && p ? iso(p[1],p[2]||m2,p[3]||ano) : iso(d2,m2,ano);
    let fim=partes.length>1 ? iso(d2,m2,ano) : '';
    let titulo=(m[3]||'').trim();
    // Descrição que continua na linha de baixo (parêntese aberto ou frase cortada).
    const prox=lines[i+1]||'';
    if(prox && !row.test(prox) && (/\($|\b(de|do|da|mais|e|para)$/.test(titulo) || (titulo.match(/\(/g)||[]).length>(titulo.match(/\)/g)||[]).length || /^[a-zà-ú(]/.test(prox))) titulo+=' '+prox;
    if(!titulo) return;
    if(/Etapa \(\d+ dias\)/.test(titulo)) titulo='Estudos Temáticos: '+titulo;
    if(fim && fim<inicio){ titulo+=' (data final ilegível no PDF, confira)'; fim=''; }
    const prazo=fim && /%|trancamento/i.test(titulo);
    if(prazo) titulo='Último dia: '+titulo;
    else if(fim) titulo+=` (até ${fim.slice(8)}/${fim.slice(5,7)})`;
    eventos.push({data:prazo?fim:inicio,fim:prazo?'':fim,titulo:titulo.slice(0,160),tipo:'evento'});
  });
  const ano=(eventos[0]?.data||'').slice(0,4);
  const locais=String(text).replace(/\s+/g,' ').matchAll(/Feriados no Município de ([^()]+?) ?\(([\d\/ –-]+)\)/g);
  for(const f of locais) for(const d of f[2].match(/\d{2}\/\d{2}/g)||[]) if(ano) eventos.push({data:iso(d.slice(0,2),d.slice(3),ano),fim:'',titulo:`Feriado em ${f[1].trim()}`,tipo:'feriado'});
  return eventos.length?{eventos}:null;
}

function parseJsonResponse(text){
  const clean=String(text||'').replace(/```json|```/gi,'').trim();
  try{return JSON.parse(clean);}catch(_){
    const first=clean.indexOf('{'), last=clean.lastIndexOf('}');
    if(first>=0&&last>first){try{return JSON.parse(clean.slice(first,last+1));}catch(__){}}
    return null;
  }
}

function mergeJsonObjects(objects){
  const out={};
  for(const obj of objects){
    if(!obj || typeof obj!=='object') continue;
    for(const [key,value] of Object.entries(obj)){
      if(Array.isArray(value)){
        if(!Array.isArray(out[key])) out[key]=[];
        out[key].push(...value);
      }else if((out[key]===undefined || out[key]===null || out[key]==='') && value!==undefined && value!==null && value!=='') out[key]=value;
    }
  }
  for(const [key,value] of Object.entries(out)){
    if(!Array.isArray(value)) continue;
    const seen=new Set();
    out[key]=value.filter(item=>{
      if(item===null || item===undefined) return false;
      const norm=item&&typeof item==='object' ? Object.fromEntries(Object.entries(item).map(([k,v])=>[k,typeof v==='string'?v.trim():v])) : item;
      const signature=JSON.stringify(norm);
      if(seen.has(signature)) return false;
      seen.add(signature); return true;
    });
  }
  return out;
}

module.exports={TEXT_MODEL,SMALL_TEXT_MODEL,VISION_MODEL,GEMINI_MODEL,GEMINI_VISION_MODEL,requestId,geminiContentsToGroq,buildMessagesFromGemini,callAI,callGemini,callGroq,splitIntoChunks,parseJsonResponse,mergeJsonObjects,CHUNK_CHARS,sniffMimeFromBase64,normalizeExtractedPdfText,parseSigaaHistoryText,parseSigaaEnrollmentText,parseAcademicCalendarText};
