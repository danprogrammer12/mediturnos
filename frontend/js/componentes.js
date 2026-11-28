/**
 * MEDITURNOS — COMPONENTES DE INTERFAZ (componentes.js)
 * Funciones puras de renderizado HTML para tarjetas, tablas, estados de carga y paneles.
 */

const IconosEspecialidad = {
  'heart-pulse': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/></svg>`,
  baby: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/></svg>`,
  sparkles: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
  brain: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04Z"/></svg>`,
  bone: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"/></svg>`,
  stethoscope: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>`
};

function escaparHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function obtenerBadgeEstadoCita(estado = '') {
  const est = estado.toLowerCase();
  if (est === 'confirmada' || est === 'completada' || est === 'finalizada') {
    return `<span class="badge badge-success">${escaparHtml(estado)}</span>`;
  }
  if (est === 'pendiente' || est === 'en seguimiento') {
    return `<span class="badge badge-warning">${escaparHtml(estado)}</span>`;
  }
  if (est === 'cancelada') {
    return `<span class="badge badge-danger">${escaparHtml(estado)}</span>`;
  }
  return `<span class="badge badge-info">${escaparHtml(estado)}</span>`;
}

const ComponentesUI = {
  renderCargando(mensaje = 'Consultando datos en la API...') {
    return `<div class="loading-state">${escaparHtml(mensaje)}</div>`;
  },

  renderError(mensaje = 'Error al consultar la API') {
    return `<div class="error-state">${escaparHtml(mensaje)}</div>`;
  },

  renderVacio(mensaje = 'No se encontraron registros para los filtros seleccionados.') {
    return `<div class="empty-state">${escaparHtml(mensaje)}</div>`;
  },

  // 1. Renderizar KPIs del Dashboard
  renderDashboardKPIs({ totalMedicos, medicosDisponibles, totalEspecialidades, totalCitas, citasPendientes }) {
    return `
      <div class="kpi-card">
        <div class="kpi-label">Total de Médicos</div>
        <div class="kpi-value">${totalMedicos}</div>
        <div class="kpi-sub">${medicosDisponibles} profesionales disponibles hoy</div>
      </div>
      <div class="kpi-card kpi-success">
        <div class="kpi-label">Especialidades Médicas</div>
        <div class="kpi-value">${totalEspecialidades}</div>
        <div class="kpi-sub">Unidades de consulta activas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Citas Registradas</div>
        <div class="kpi-value">${totalCitas}</div>
        <div class="kpi-sub">Total en base de datos JSON</div>
      </div>
      <div class="kpi-card kpi-warning">
        <div class="kpi-label">Citas Pendientes</div>
        <div class="kpi-value">${citasPendientes}</div>
        <div class="kpi-sub">Por confirmar o atender</div>
      </div>
    `;
  },

  // 2. Renderizar tarjetas de Especialidades
  renderTarjetaEspecialidad(esp) {
    const svg = IconosEspecialidad[esp.icono] || IconosEspecialidad.stethoscope;
    return `
      <article class="item-card">
        <div>
          <div class="item-card-top">
            <div class="icon-box" aria-hidden="true">${svg}</div>
            <div>
              <span class="item-subtitle">${escaparHtml(esp.codigo)} • ${escaparHtml(esp.ubicacion)}</span>
              <h3 class="item-title">${escaparHtml(esp.nombre)}</h3>
            </div>
          </div>
          <p class="item-desc" style="margin-top: 0.7rem;">${escaparHtml(esp.descripcion)}</p>
        </div>

        <div>
          <ul class="item-meta-list">
            <li><strong>Profesionales asociados:</strong> ${esp.cantidadMedicos} médicos</li>
            <li><strong>Disponibles actualmente:</strong> ${esp.medicosDisponibles} en turno</li>
          </ul>
          <div class="item-actions" style="margin-top: 0.65rem;">
            <button type="button" class="btn btn-primary btn-sm" data-action="filtrar-medicos-esp" data-slug="${escaparHtml(esp.slug)}">
              Ver profesionales (${esp.cantidadMedicos})
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-action="detalle-especialidad" data-id="${esp.id}">
              Detalle API (#${esp.id})
            </button>
          </div>
        </div>
      </article>
    `;
  },

  // 3. Renderizar tarjetas de Profesionales
  renderTarjetaMedico(medico) {
    const badgeDisp = medico.disponible
      ? `<span class="badge badge-success">Disponible</span>`
      : `<span class="badge badge-warning">No disponible</span>`;

    return `
      <article class="item-card">
        <div>
          <div class="item-card-top">
            <div class="avatar-circle">${escaparHtml(medico.iniciales || 'MD')}</div>
            <div style="flex:1">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                <span class="item-subtitle">${escaparHtml(medico.especialidad)}</span>
                ${badgeDisp}
              </div>
              <h3 class="item-title">${escaparHtml(medico.nombre)}</h3>
            </div>
          </div>

          <ul class="item-meta-list" style="margin-top: 0.75rem;">
            <li><strong>Experiencia:</strong> ${escaparHtml(medico.experiencia)} (${escaparHtml(medico.registroProfesional)})</li>
            <li><strong>Consultorio:</strong> ${escaparHtml(medico.consultorio)}</li>
            <li><strong>Horario habitual:</strong> ${escaparHtml(medico.horariosResumen)}</li>
            <li><strong>Bloques en agenda:</strong> ${medico.cuposDisponibles ?? 0} horarios abiertos</li>
          </ul>
        </div>

        <div class="item-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="detalle-medico" data-id="${medico.id}">
            Ver ficha completa
          </button>
          <button type="button" class="btn btn-outline btn-sm" data-action="ver-agenda-medico" data-id="${medico.id}">
            Ver disponibilidad
          </button>
        </div>
      </article>
    `;
  },

  // 4. Renderizar bloques de Disponibilidad
  renderTarjetaDisponibilidad(bloque) {
    return `
      <article class="slot-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="slot-time">${escaparHtml(bloque.horaInicio)} - ${escaparHtml(bloque.horaFin)}</span>
          <span class="badge badge-success">Disponible</span>
        </div>
        <div style="font-weight:700; color:var(--color-text-main); font-size:0.92rem;">
          ${escaparHtml(bloque.medicoNombre)}
        </div>
        <div style="font-size:0.82rem; color:var(--color-primary-dark); font-weight:600;">
          ${escaparHtml(bloque.especialidadNombre)} • ${escaparHtml(bloque.modalidad)}
        </div>
        <div style="font-size:0.8rem; color:var(--color-text-muted); display:flex; justify-content:space-between; margin-top:0.2rem;">
          <span>📅 ${escaparHtml(bloque.fecha)}</span>
          <span>📍 ${escaparHtml(bloque.consultorio)}</span>
        </div>
      </article>
    `;
  },

  // 5. Renderizar tabla de Citas
  renderTablaCitas(citas, resumida = false) {
    if (!citas || citas.length === 0) {
      return this.renderVacio('No se encontraron citas médicas con los filtros aplicados.');
    }

    const filas = citas
      .map(
        (c) => `
        <tr>
          <td><strong>${escaparHtml(c.codigo)}</strong></td>
          <td>${escaparHtml(c.paciente)}</td>
          <td>${escaparHtml(c.medicoNombre)}</td>
          ${resumida ? '' : `<td>${escaparHtml(c.especialidadNombre)}</td>`}
          <td>${escaparHtml(c.fecha)} • ${escaparHtml(c.hora)}</td>
          <td>${obtenerBadgeEstadoCita(c.estado)}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" data-action="detalle-cita" data-id="${c.id}">
              Detalle
            </button>
          </td>
        </tr>
      `
      )
      .join('');

    return `
      <table class="data-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Paciente (Ficticio)</th>
            <th>Médico</th>
            ${resumida ? '' : '<th>Especialidad</th>'}
            <th>Fecha / Hora</th>
            <th>Estado</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    `;
  },

  // 6. Renderizar tabla de Consultas Médicas
  renderTablaConsultas(consultas) {
    if (!consultas || consultas.length === 0) {
      return this.renderVacio('No se encontraron registros de consultas para los criterios indicados.');
    }

    const filas = consultas
      .map(
        (con) => `
        <tr>
          <td><strong>${escaparHtml(con.codigo)}</strong></td>
          <td>${escaparHtml(con.medicoNombre)}<br><small style="color:var(--color-text-muted)">${escaparHtml(con.especialidadNombre)}</small></td>
          <td>${escaparHtml(con.paciente)} <small>(#${con.pacienteId})</small></td>
          <td>${escaparHtml(con.fecha)}<br><small>${escaparHtml(con.hora)}</small></td>
          <td>${escaparHtml(con.tipoAtencion)}</td>
          <td>${obtenerBadgeEstadoCita(con.estado)}</td>
          <td>
            <button type="button" class="btn btn-primary btn-sm" data-action="detalle-consulta" data-id="${con.id}">
              Ver detalle
            </button>
          </td>
        </tr>
      `
      )
      .join('');

    return `
      <table class="data-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Profesional</th>
            <th>Paciente Demo</th>
            <th>Fecha</th>
            <th>Tipo de Atención</th>
            <th>Estado</th>
            <th>Consulta API</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    `;
  },

  // 7. Vistas detalladas para el Panel Lateral
  renderDetalleMedico(m) {
    const horariosHtml =
      m.horarios && m.horarios.length > 0
        ? m.horarios
            .map(
              (h) =>
                `<li>📅 <strong>${escaparHtml(h.fecha)}</strong> (${escaparHtml(h.horaInicio)} - ${escaparHtml(h.horaFin)}) • ${escaparHtml(h.modalidad)}</li>`
            )
            .join('')
        : '<li>Sin bloques registrados</li>';

    return `
      <div>
        <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem;">
          <div class="avatar-circle">${escaparHtml(m.iniciales || 'MD')}</div>
          <div>
            <div style="font-weight:700; font-size:1rem;">${escaparHtml(m.nombre)}</div>
            <div style="font-size:0.82rem; color:var(--color-primary-dark); font-weight:600;">${escaparHtml(m.especialidad)} (${escaparHtml(m.codigo)})</div>
          </div>
        </div>
        <p style="font-size:0.85rem; color:var(--color-text-secondary); margin-bottom:0.75rem;">${escaparHtml(m.biografia)}</p>
        <div class="detail-list">
          <div class="detail-row"><strong>Registro Médico:</strong> <span>${escaparHtml(m.registroProfesional)}</span></div>
          <div class="detail-row"><strong>Experiencia:</strong> <span>${escaparHtml(m.experiencia)}</span></div>
          <div class="detail-row"><strong>Formación:</strong> <span>${escaparHtml(m.formacion)}</span></div>
          <div class="detail-row"><strong>Consultorio:</strong> <span>${escaparHtml(m.consultorio)}</span></div>
          <div class="detail-row"><strong>Correo institucional:</strong> <span>${escaparHtml(m.correo)}</span></div>
          <div class="detail-row"><strong>Teléfono:</strong> <span>${escaparHtml(m.telefono)}</span></div>
          <div class="detail-row"><strong>Citas asignadas:</strong> <span>${m.totalCitasAsignadas ?? 0} citas</span></div>
        </div>
        <div class="detail-highlight-box">
          <strong>Horarios disponibles en agenda (${m.horarios ? m.horarios.length : 0}):</strong>
          <ul style="margin-top:0.4rem; padding-left:1rem; display:grid; gap:0.25rem;">
            ${horariosHtml}
          </ul>
        </div>
      </div>
    `;
  },

  renderDetalleEspecialidad(esp) {
    const listaMedicos =
      esp.medicos && esp.medicos.length > 0
        ? esp.medicos
            .map((m) => `<li><strong>${escaparHtml(m.nombre)}</strong> (${escaparHtml(m.consultorio)})</li>`)
            .join('')
        : '<li>No hay profesionales asociados</li>';

    return `
      <div>
        <div class="detail-list">
          <div class="detail-row"><strong>Código:</strong> <span>${escaparHtml(esp.codigo)}</span></div>
          <div class="detail-row"><strong>Slug filtro:</strong> <code>${escaparHtml(esp.slug)}</code></div>
          <div class="detail-row"><strong>Ubicación:</strong> <span>${escaparHtml(esp.ubicacion)}</span></div>
          <div class="detail-row"><strong>Total médicos:</strong> <span>${esp.cantidadMedicos} profesionales</span></div>
        </div>
        <p style="font-size:0.86rem; color:var(--color-text-secondary);">${escaparHtml(esp.descripcion)}</p>
        <div class="detail-highlight-box">
          <strong>Profesionales adscritos a ${escaparHtml(esp.nombre)}:</strong>
          <ul style="margin-top:0.4rem; padding-left:1.1rem; display:grid; gap:0.25rem;">
            ${listaMedicos}
          </ul>
        </div>
      </div>
    `;
  },

  renderDetalleCita(cita) {
    return `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem;">
          <strong>Código: ${escaparHtml(cita.codigo)}</strong>
          ${obtenerBadgeEstadoCita(cita.estado)}
        </div>
        <div class="detail-list">
          <div class="detail-row"><strong>Paciente Demo:</strong> <span>${escaparHtml(cita.paciente)}</span></div>
          <div class="detail-row"><strong>Médico:</strong> <span>${escaparHtml(cita.medicoNombre)} (ID #${cita.medicoId})</span></div>
          <div class="detail-row"><strong>Especialidad:</strong> <span>${escaparHtml(cita.especialidadNombre)}</span></div>
          <div class="detail-row"><strong>Fecha y Hora:</strong> <span>${escaparHtml(cita.fecha)} a las ${escaparHtml(cita.hora)}</span></div>
          <div class="detail-row"><strong>Consultorio:</strong> <span>${escaparHtml(cita.consultorio)}</span></div>
        </div>
        <div class="detail-highlight-box">
          <strong>Motivo de consulta (Simulación):</strong>
          <p style="margin-top:0.25rem;">${escaparHtml(cita.motivo)}</p>
        </div>
      </div>
    `;
  },

  renderDetalleConsulta(con) {
    return `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem;">
          <strong>Registro: ${escaparHtml(con.codigo)}</strong>
          ${obtenerBadgeEstadoCita(con.estado)}
        </div>
        <div class="detail-list">
          <div class="detail-row"><strong>Paciente Demo:</strong> <span>${escaparHtml(con.paciente)} (ID #${con.pacienteId})</span></div>
          <div class="detail-row"><strong>Profesional:</strong> <span>${escaparHtml(con.medicoNombre)}</span></div>
          <div class="detail-row"><strong>Especialidad:</strong> <span>${escaparHtml(con.especialidadNombre)}</span></div>
          <div class="detail-row"><strong>Fecha / Hora:</strong> <span>${escaparHtml(con.fecha)} • ${escaparHtml(con.hora)}</span></div>
          <div class="detail-row"><strong>Tipo Atención:</strong> <span>${escaparHtml(con.tipoAtencion)} (${escaparHtml(con.modalidad)})</span></div>
        </div>
        <div class="detail-highlight-box">
          <strong>Resumen Demostrativo (No clínico):</strong>
          <p style="margin-top:0.25rem;">${escaparHtml(con.resumenDemostrativo)}</p>
        </div>
        <div class="detail-highlight-box" style="margin-top:0.5rem;">
          <strong>Orientación Preventiva General:</strong>
          <p style="margin-top:0.25rem;">${escaparHtml(con.orientacionGeneral)}</p>
        </div>
      </div>
    `;
  }
};

window.ComponentesUI = ComponentesUI;
