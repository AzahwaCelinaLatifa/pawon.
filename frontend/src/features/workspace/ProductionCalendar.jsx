import { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import indonesia from '@fullcalendar/core/locales/id';
import { dateInJakarta } from '../../services/workspace.js';

export default function ProductionCalendar({ tasks, onSelectDay }) {
  const [selected, setSelected] = useState(null);
  return <section className="workspace-card production-calendar" aria-label="Kalender produksi">
    <FullCalendar plugins={[dayGridPlugin]} initialView="dayGridMonth" locale={indonesia}
      initialDate={dateInJakarta()} now={() => dateInJakarta() + 'T12:00:00'} height="auto"
      headerToolbar={{ left: 'prev,next', center: 'title', right: 'today' }}
      events={tasks.map((task) => ({ id: task.id, title: task.name, start: task.due, allDay: true }))}
      eventClick={({ event }) => {
        setSelected(event.id);
        onSelectDay(event.startStr.slice(0,10));
      }} />
    {selected && tasks.filter((task) => task.id === selected).map((task) => <p role="status" key={task.id}>{task.name} · {task.due} · {task.assignee} · {task.status}</p>)}
  </section>;
}
