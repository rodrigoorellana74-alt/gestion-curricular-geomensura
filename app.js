'use strict';
const SUBJECTS=[['Diseño Geométrico de Obras Viales',1,6,'COCV0170'],['Cálculo I',1,6,'MATV0024'],['Geología y Geomorfología',2,5,'CTIV0020'],['Cartografía y Fotogrametría Digital',2,5,'CTIV0342'],['Inglés Básico I',2,4,'IDIV0001'],['Inglés Básico II',3,4,'IDIV002'],['Métodos Topográficos Complementarios',3,5,'CTIV0334'],['Geofísica y Gravimetría',3,4,'CTIV0023'],['Sistemas Globales de Navegación por Satélite',4,5,'CTIV0335'],['Creatividad en la Innovación y Emprendimiento',4,3,'AMIV0070'],['Cultura y Valores',4,4,'ETCV0035'],['Probabilidades y Estadística',5,4,'MATV0004'],['Geodesia Geométrica',5,5,'CTIV0022'],['Legislación Laboral',6,3,'DRCV0042'],['Evaluación de Proyectos para Geomensura',6,4,'AMIV375'],['Inspección de Calidad de Obra',6,4,'COCV0135'],['Teledetección',7,5,'CTIV024'],['Proyectos Colaborativos Avanzados de Innovación Regional',7,4,'CTIV0324'],['Sistemas de Información Geográfico Avanzado',8,5,'CTIV0025'],['Integración de Competencias III',8,4,'CTIV0325'],['Proyectos Hidráulicos y Batimetría',8,5,'CTIV0336'],['Práctica Profesional',9,10,'CTI00327'],['Actividad de Titulación',10,12,'CTIV0328']];
const STATUSES=['Vigente','Retención','No Vigente','Error plan de estudio','Retiro voluntario','Otro'];
const HEAD=['N°','ID','NOMBRE','Correo Particular','Correo Institucional','CARRERA','ESTADO','BIMESTRE','PLAN',...SUBJECTS.map(x=>x[0]),'Bimestre de ingreso','Asignaturas aprobadas','Asignaturas pendientes','Porcentaje de Avance'];
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='geomensura-curricular-v1';let db={cycle:'B2-2027',students:[],closures:[],lastCursantes:null},charts={},editing=null;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.students))db={...db,...saved};}catch(e){console.warn('Respaldo local ilegible',e)}
function toast(text){$('toast').textContent=text;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),4500)}
function save(){try{localStorage.setItem(key,JSON.stringify(db));}catch(e){toast('Sin espacio de almacenamiento. Descarga un Excel de respaldo.');}render()}
function rut(v){return String(v??'').toUpperCase().replace(/[^0-9K]/g,'')}
function validRut(v){const r=rut(v);if(!/^\d{7,8}[0-9K]$/.test(r))return false;let sum=0,m=2;for(let i=r.length-2;i>=0;i--){sum+=Number(r[i])*m;m=m===7?2:m+1;}const d=11-sum%11;return (d===11?'0':d===10?'K':String(d))===r.at(-1)}
function validCycle(v){return /^B(?:[1-9]|10)-\d{4}$/.test(v)}
function state(v){const s=String(v??'').trim().toUpperCase();return s==='APR'||s==='RPR'?s:/^\d+(?:-\d+)*$/.test(s)?s:''}
function nrc(v){return !!v&&v!=='APR'&&v!=='RPR'}
function apr(s){return s.courses.filter(x=>x==='APR').length}
function advance(s){return apr(s)/23*100}
function student(id,name,personal='',institutional='',status='Vigente',cohort=db.cycle,courses=Array(23).fill('')){return {id:rut(id),name:String(name).trim(),personal:String(personal),institutional:String(institutional),status,cohort,career:'Ingeniería en Geomensura',plan:'CONTINUIDAD',courses:courses.map(state)}}
const barNumbers={id:'barNumbers',afterDatasetsDraw(chart){if(chart.canvas.id!=='subjectChart')return;const {ctx}=chart;ctx.save();ctx.font='bold 12px sans-serif';ctx.fillStyle='#1e293b';chart.getDatasetMeta(0).data.forEach((bar,i)=>{const value=chart.data.datasets[0].data[i];ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(String(value),Math.min(bar.x+6,chart.chartArea.right-25),bar.y);});ctx.restore();}};
if(window.Chart)Chart.register(barNumbers);
function drawChart(id,type,data,options={}){if(!window.Chart)return;if(charts[id])charts[id].destroy();charts[id]=new Chart($(id),{type,data,options:{responsive:true,maintainAspectRatio:false,...options}})}
function render(){ $('cycle').value=db.cycle;const total=db.students.length,v=db.students.filter(s=>s.status==='Vigente');const ret=db.students.filter(s=>s.status==='Retención').length;const other=total-v.length-ret;const avg=v.length?v.reduce((a,s)=>a+advance(s),0)/v.length:0;
$('kpis').innerHTML=[['Total',total],['Vigentes',v.length],['Retención',ret],['Otros estados',other],['Avance promedio',avg.toFixed(1)+'%']].map(([k,val])=>`<div class="card"><div class="text-sm text-slate-500">${k}</div><div class="text-3xl font-bold">${val}</div></div>`).join('');
const cohorts=[...new Set(db.students.map(s=>s.cohort))].sort((a,b)=>{const pa=/^B(\d+)-(\d{4})$/.exec(a),pb=/^B(\d+)-(\d{4})$/.exec(b);return pa&&pb?(+pa[2]-+pb[2])||(+pa[1]-+pb[1]):a.localeCompare(b)});drawChart('cohortChart','bar',{labels:cohorts,datasets:STATUSES.map((status,i)=>({label:status,data:cohorts.map(c=>db.students.filter(s=>s.cohort===c&&s.status===status).length),backgroundColor:['#16a34a','#eab308','#64748b','#f97316','#dc2626'][i]}))},{scales:{x:{stacked:true},y:{stacked:true,beginAtZero:true}}});
$('progressDetail').textContent=`De ${v.length} estudiantes vigentes, el avance promedio es ${avg.toFixed(1)}% de las 23 asignaturas. Los porcentajes de cada tramo representan la proporción de estudiantes vigentes, no créditos.`;
const bins=[0,0,0,0,0];v.forEach(s=>{const a=advance(s);bins[a===0?0:a<=25?1:a<=50?2:a<=75?3:4]++});drawChart('progressChart','doughnut',{labels:['0%','1–25%','26–50%','51–75%','76–100%'],datasets:[{data:bins,backgroundColor:['#94a3b8','#f59e0b','#3b82f6','#8b5cf6','#16a34a']}]},{plugins:{tooltip:{callbacks:{label:context=>`${context.label}: ${context.raw} estudiantes (${v.length?(100*context.raw/v.length).toFixed(1):'0.0'}%)`}}}});
drawChart('subjectChart','bar',{labels:SUBJECTS.map((s,i)=>`${i+1}. ${s[0]}`),datasets:[{label:'Alumnos cursando (NRC)',data:SUBJECTS.map((_,i)=>db.students.filter(s=>s.status==='Vigente'&&nrc(s.courses[i])).length),backgroundColor:'#2563eb'}]},{indexAxis:'y',scales:{y:{ticks:{autoSkip:false,font:{size:11}}},x:{beginAtZero:true,ticks:{precision:0},grace:'12%'}}});
const statuses=$('filterStatus'),cohortFilter=$('filterCohort');const oldS=statuses.value,oldC=cohortFilter.value;statuses.innerHTML='<option value="">Todos los estados</option>'+STATUSES.map(s=>`<option>${esc(s)}</option>`).join('');cohortFilter.innerHTML='<option value="">Todas las cohortes</option>'+cohorts.map(s=>`<option>${esc(s)}</option>`).join('');statuses.value=oldS;cohortFilter.value=oldC;
renderStudents();
const last=db.lastCursantes;
const base=last?.students||[];
$('snapshotInfo').textContent=base.length?`Base registrada: ${last.cycle} · ${base.length} cursantes. Debe corresponder al bimestre inmediatamente anterior al período que se desea proyectar.`:'Sin fotografía histórica: registre los cursantes antes de cerrar el bimestre.';
const pre={5:4,7:2,8:6,16:3,18:3};
function projectedBreakdown(i,optimistic){
 let advancing=0,repeating=0;
 for(const old of base){
  const current=db.students.find(s=>s.id===old.id);
  if(!current||current.status!=='Vigente')continue;
  const states=current.courses.map(x=>optimistic&&nrc(x)?'APR':x);
  const target=states[i];
  if(target!=='RPR'&&target!=='')continue;
  const priorLevel=Math.max(0,...old.courses.map((x,j)=>nrc(x)?SUBJECTS[j][1]:0));
  const nextLevel=Math.min(10,priorLevel+1);
  if(target!=='RPR'&&SUBJECTS[i][1]!==nextLevel)continue;
  if(pre[i]!==undefined&&states[pre[i]]!=='APR')continue;
  if(target==='RPR')repeating++;else advancing++;
 }
 const total=advancing+repeating;
 return {advancing,repeating,total,sections:Math.ceil(total/50)};
}
$('demandGrid').innerHTML=SUBJECTS.map(([name,bim,credits,banner],i)=>{
 const a=projectedBreakdown(i,false),b=projectedBreakdown(i,true);
 const show=(label,r)=>`<div class="mt-2 p-2 rounded bg-slate-50 text-sm"><strong>${label}</strong><div>Avance normal: ${base.length?r.advancing:'—'} · Repetición RPR: ${base.length?r.repeating:'—'}</div><div class="font-semibold">Total: ${base.length?r.total:'—'} estudiantes · ${base.length?r.sections:'—'} sección(es)</div></div>`;
 return `<div class="border rounded-lg p-3"><div class="text-xs text-blue-700">B${bim} · ${esc(banner)} · ${credits} créditos</div><strong>${esc(name)}</strong>${show('Conservador · solo APR',a)}${show('Proyectado · NRC aprobados',b)}<div class="text-xs text-slate-500 mt-2">Capacidad: 50 por sección. ${pre[i]===undefined?'':`Prerrequisito: ${esc(SUBJECTS[pre[i]][0])}.`}</div></div>`;
}).join('');}
function renderStudents(){const q=$('search').value.toLowerCase(),st=$('filterStatus').value,co=$('filterCohort').value,al=$('filterAlert').value;const rows=db.students.filter(s=>(s.name+' '+s.id+' '+s.personal+' '+s.institutional).toLowerCase().includes(q)&&(!st||s.status===st)&&(!co||s.cohort===co)&&(!al||(al==='rpr'?s.courses.includes('RPR'):s.status==='Vigente'&&!s.courses.some(nrc))));$('studentRows').innerHTML=rows.map(s=>`<tr><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.status)}</td><td>${esc(s.cohort)}</td><td>${apr(s)}</td><td>${advance(s).toFixed(1)}%</td><td><div class="flex gap-1 min-w-[240px]" title="Cantidad APR por bimestre de la malla">${Array.from({length:10},(_,b)=>{const n=SUBJECTS.reduce((a,sub,i)=>a+(sub[1]===b+1&&s.courses[i]==='APR'?1:0),0);return `<span class="text-center rounded text-xs px-1 ${n?'bg-green-200 text-green-900':'bg-slate-100 text-slate-500'}" title="Bimestre ${b+1}: ${n} aprobadas">${n}</span>`}).join('')}</div></td><td><div class="flex gap-1"><button class="btn viewProgress" data-id="${esc(s.id)}">Ver y editar malla</button></div></td></tr>`).join('')||'<tr><td colspan="8">Sin registros para los filtros seleccionados.</td></tr>';}
function showApproved(id){
 const s=db.students.find(x=>x.id===id);if(!s)return;
 $('studentDetailHint').textContent=`${s.name} · RUT ${s.id} · ${s.status} · Cohorte ${s.cohort} · ${apr(s)} de 23 asignaturas aprobadas (${advance(s).toFixed(1)}%). Los bimestres corresponden a la ubicación de cada asignatura en la malla, no a la fecha en que fue aprobada.`;
 $('approvedByTerm').innerHTML=Array.from({length:10},(_,i)=>{
  const list=SUBJECTS.map((sub,j)=>({...{name:sub[0],bim:sub[1]},approved:s.courses[j]==='APR'})).filter(x=>x.bim===i+1);
  const n=list.filter(x=>x.approved).length;
  return `<div class="approved-term"><h3>Bimestre ${i+1} · ${n}/${list.length} APR</h3>${list.map(x=>`<div class="${x.approved?'approved-course':'not-approved'}">${x.approved?'✓':'○'} ${esc(x.name)}</div>`).join('')}</div>`;
 }).join('');
}
function openStudent(id){const s=db.students.find(x=>x.id===id);if(!s)return;editing=structuredClone(s);$('modalTitle').textContent=s.name+' · '+s.id;$('studentFields').innerHTML=`<label>Estado<select id="editStatus" class="field w-full">${STATUSES.map(x=>`<option ${x===s.status?'selected':''}>${esc(x)}</option>`).join('')}</select></label><label>Cohorte<input id="editCohort" class="field w-full" value="${esc(s.cohort)}"></label><label>Correo institucional<input id="editEmail" class="field w-full" value="${esc(s.institutional)}"></label>`;$('curriculum').innerHTML=Array.from({length:10},(_,b)=>`<div class="border rounded-xl p-3"><h3 class="font-bold mb-2">Bimestre ${b+1}</h3>${SUBJECTS.map(([name,bi,cr,code],i)=>bi!==b+1?'':`<div class="course mb-2 ${editing.courses[i]==='APR'?'apr':editing.courses[i]==='RPR'?'rpr':nrc(editing.courses[i])?'nrc':''}"><div class="text-sm font-semibold">${esc(name)}</div><div class="text-xs mb-1">${esc(code)} · ${cr} créditos</div><select class="field courseState w-full text-sm" data-index="${i}"><option value="">Pendiente</option><option value="APR" ${editing.courses[i]==='APR'?'selected':''}>APR</option><option value="RPR" ${editing.courses[i]==='RPR'?'selected':''}>RPR</option><option value="NRC" ${nrc(editing.courses[i])?'selected':''}>Cursando NRC</option></select><input class="field w-full mt-1 nrcInput ${nrc(editing.courses[i])?'':'hidden'}" data-index="${i}" placeholder="1798 o 1318-1319" value="${nrc(editing.courses[i])?esc(editing.courses[i]):''}"></div>`).join('')}</div>`).join('');$('modal').showModal();}
$('curriculum').addEventListener('change',e=>{if(!e.target.matches('.courseState'))return;const i=+e.target.dataset.index;const input=$(`curriculum`).querySelector(`.nrcInput[data-index="${i}"]`);input.classList.toggle('hidden',e.target.value!=='NRC');});
$('saveStudent').onclick=()=>{if(!editing)return;editing.status=$('editStatus').value;editing.cohort=$('editCohort').value.trim();editing.institutional=$('editEmail').value.trim();if(!validCycle(editing.cohort))return toast('Cohorte inválida: usa B1-2027.');for(const el of document.querySelectorAll('.courseState')){const i=+el.dataset.index;const val=el.value;const code=document.querySelector(`.nrcInput[data-index="${i}"]`).value.trim();if(val==='NRC'&&!/^\d+(?:-\d+)*$/.test(code))return toast('NRC inválido en '+SUBJECTS[i][0]);editing.courses[i]=val==='NRC'?code:val;}const idx=db.students.findIndex(s=>s.id===editing.id);db.students[idx]=editing;$('modal').close();save();};
function readExcel(file){return file.arrayBuffer().then(buffer=>{
 if(!window.XLSX)throw Error('No se cargó SheetJS. Comprueba conexión a internet.');
 const wb=XLSX.read(buffer,{type:'array'}),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',raw:false});
 const h=rows.findIndex(r=>String(r[0]).trim()==='N°'&&String(r[1]).trim()==='ID');
 if(h<0)throw Error('No se encontró encabezado N° / ID');
 const header=rows[h].map(x=>String(x).trim());
 if(HEAD.slice(0,9).some((x,i)=>header[i]!==x))throw Error('Encabezados de identificación incompatibles.');
 const positions=SUBJECTS.map(s=>header.indexOf(s[0]));
 if(positions.some(i=>i<0))throw Error('Faltan asignaturas oficiales en el Excel.');
 const result=[],warnings=[];const seen=new Set();
 for(let i=h+1;i<rows.length;i++){
  const row=rows[i],num=String(row[0]??'').trim();if(!/^\d+$/.test(num))break;
  const id=rut(row[1]);if(!id)throw Error(`Falta RUT en fila ${i+1}`);
  if(!validRut(id))warnings.push(`Fila ${i+1}: revisar dígito verificador de RUT`);
  if(seen.has(id)){warnings.push(`Fila ${i+1}: RUT repetido en el Excel; registro omitido para revisión`);continue;}
  seen.add(id);
  const courses=positions.map(j=>state(row[j]));const status=String(row[6]||'Vigente').trim(),cohort=String(row[7]||'').trim();
  if(!STATUSES.includes(status)||!validCycle(cohort))throw Error(`Estado o cohorte inválidos en fila ${i+1}`);
  result.push(student(id,row[2],row[3],row[4],status,cohort,courses));
 }
 return {result,warnings};
});}
async function importFile(initial){const file=$('excel').files[0];if(!file)return toast('Selecciona un Excel.');if(initial&&db.students.length)return toast('La carga inicial solo se permite con base vacía. Usa carga incremental.');
 try{const {result:incoming,warnings}=await readExcel(file),ids=new Set(db.students.map(s=>s.id));let added=0,duplicate=0;
 for(const s of incoming){if(ids.has(s.id)){duplicate++;continue;}ids.add(s.id);db.students.push(s);added++;}
 save();$('importReport').textContent=`${added} registros incorporados; ${duplicate} ya existentes omitidos. ${warnings.length} observaciones: ${warnings.join(' | ')}`;toast(`${added} incorporados. Revisa informe de importación.`);
 }catch(e){toast('Importación detenida: '+e.message)}}
function exportExcel(){if(!window.XLSX)return toast('SheetJS no disponible.');const meta=[['BIMESTRE',...Array(8).fill(''),...SUBJECTS.map(s=>s[1])],['CREDITOS',...Array(8).fill(''),...SUBJECTS.map(s=>s[2])],['COD- BANNER',...Array(8).fill(''),...SUBJECTS.map(s=>s[3])]];const rows=[...meta,HEAD,...db.students.map((s,i)=>[i+1,s.id,s.name,s.personal,s.institutional,s.career,s.status,s.cohort,s.plan,...s.courses,s.cohort,apr(s),23-apr(s),advance(s)/100])];const ws=XLSX.utils.aoa_to_sheet(rows);const last=HEAD.length-1;for(let i=4;i<rows.length;i++){const address=XLSX.utils.encode_cell({r:i,c:last});ws[address]={t:'n',v:advance(db.students[i-4])/100,z:'0.00%'};}ws['!cols']=HEAD.map((x,i)=>({wch:i===2?35:i>=9&&i<32?27:19}));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Avance Curricular');XLSX.writeFile(wb,`avance_curricular_${db.cycle}.xlsx`);}
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;document.querySelectorAll('.view').forEach(v=>v.classList.toggle('hidden',v.id!==b.dataset.tab));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===b));};
$('studentRows').onclick=e=>{const b=e.target.closest('button[data-id]');if(!b)return;if(b.classList.contains('edit'))openStudent(b.dataset.id);else if(b.classList.contains('viewProgress')){showApproved(b.dataset.id);openStudent(b.dataset.id);}};
$('dismiss').onclick=()=>$('modal').close();
$('cycle').onchange=e=>{if(!validCycle(e.target.value))return toast('Formato esperado B1-2027.');db.cycle=e.target.value;save()};
$('close').onclick=()=>{
 const count=db.students.reduce((a,s)=>a+s.courses.filter(nrc).length,0);
 if(db.closures.includes(db.cycle))return toast('Este bimestre ya fue cerrado.');
 if(count)return toast(`No se puede cerrar ${db.cycle}: quedan ${count} NRC sin resultado. Registra APR o RPR en cada ficha.`);
 if(!confirm(`¿Cerrar ${db.cycle}? No se cambiarán estados curriculares.`))return;
 db.closures.push(db.cycle);save();toast('Bimestre cerrado sin modificar aprobaciones.');
};
$('snapshot').onclick=()=>{
 const students=db.students.filter(s=>s.status==='Vigente'&&s.courses.some(nrc)).map(s=>({id:s.id,courses:[...s.courses]}));
 if(!students.length)return toast('No hay estudiantes vigentes con NRC para registrar.');
 if(!confirm(`Registrar ${students.length} cursantes de ${db.cycle} como fotografía del período? Reemplazará la fotografía anterior.`))return;
 db.lastCursantes={cycle:db.cycle,students};save();toast('Fotografía curricular guardada.');
};
$('initial').onclick=()=>importFile(true);$('merge').onclick=()=>importFile(false);$('export').onclick=exportExcel;
for(const id of ['search','filterStatus','filterCohort','filterAlert'])$(id).addEventListener('input',renderStudents);
render();
