/* Proyección APR: complemento para app.js existente. No altera datos curriculares. */
(function () {
  'use strict';
  const prerequisites = {5:4, 7:2, 8:6, 16:3, 18:3};
  function calculate(subjectIndex) {
    let regular = 0, repeat = 0;
    const active = db.students.filter(s => s.status === 'Vigente');
    for (const s of active) {
      const values = s.courses;
      const status = values[subjectIndex];
      if (status !== '' && status !== 'RPR') continue;
      const prereq = prerequisites[subjectIndex];
      if (prereq !== undefined && values[prereq] !== 'APR') continue;
      const firstIncomplete = Array.from({length: 10}, (_, i) => i + 1)
        .find(b => SUBJECTS.some((subject, i) => subject[1] === b && values[i] !== 'APR'));
      if (status === 'RPR') repeat++;
      else if (SUBJECTS[subjectIndex][1] === firstIncomplete) regular++;
    }
    const total = regular + repeat;
    return {regular, repeat, total, sections: Math.ceil(total / 50)};
  }
  function draw() {
    const root = document.getElementById('demandGrid');
    if (!root) return;
    const section = root.closest('section');
    const paragraph = section && section.querySelector('p.text-sm');
    if (paragraph) paragraph.textContent = 'Proyección conservadora según asignaturas aprobadas (APR), sin utilizar cohortes de ingreso. Se consideran asignaturas pendientes del primer bimestre incompleto de la malla y asignaturas RPR que cumplen sus prerrequisitos. Los NRC indican inscripciones vigentes, no aprobaciones. Máximo 50 alumnos por sección. Estimación preliminar.';
    const snapshot = document.getElementById('snapshot');
    if (snapshot) snapshot.hidden = true;
    const info = document.getElementById('snapshotInfo');
    if (info) info.hidden = true;
    root.innerHTML = SUBJECTS.map(([name, bim, credits, banner], i) => {
      const r = calculate(i);
      const prereq = prerequisites[i];
      return `<div class="border rounded-lg p-3"><div class="text-xs text-blue-700">B${bim} · ${esc(banner)} · ${credits} créditos</div><strong>${esc(name)}</strong><div class="mt-2 text-sm">Avance normal: <b>${r.regular}</b> · Repetición RPR: <b>${r.repeat}</b></div><div class="text-xl font-bold mt-1">${r.total} estudiantes potenciales</div><div class="font-semibold text-indigo-700">${r.sections} sección(es) estimada(s)</div><div class="text-xs text-slate-500 mt-2">Capacidad máxima: 50 por sección. ${prereq === undefined ? '' : `Prerrequisito APR: ${esc(SUBJECTS[prereq][0])}.`}</div></div>`;
    }).join('');
  }
  const originalRender = render;
  render = function () { originalRender(); draw(); };
  draw();
})();
