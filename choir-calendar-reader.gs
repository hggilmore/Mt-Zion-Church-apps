// Choir Book calendar reader, v1.0.0
// Read only. Sends the Choir Book app the choir rehearsal times from the church Google Calendar.
// It never changes the calendar. Only events whose title has the word "rehearsal" and a choir name
// (Adult, Ensemble, Women, Men or Choir) are sent. "Dress Rehearsal" for a play is left out.
// Setup: paste this whole file into a new Apps Script project, press Run on "testIt" once and approve
// the permissions, then Deploy as a web app: Execute as "Me", Who has access "Anyone".
// Paste the web app address (ends in /exec) into Choir Book, More, Google Calendar link.

const CAL_ID = '8dpt1qpd7f3dv44mohfi88j7c8@group.calendar.google.com'; // Mount Zion Baptist Church
const DAYS_AHEAD = 60;

function doGet() {
  try {
    const cal = CalendarApp.getCalendarById(CAL_ID);
    if (!cal) return out({ ok: false, error: 'Calendar not found' });
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = new Date(from.getTime() + DAYS_AHEAD * 86400000);
    const events = [];
    cal.getEvents(from, to).forEach(ev => {
      const t = ev.getTitle() || '';
      if (!/rehears/i.test(t)) return;
      if (!/adult|ensemble|women|men|choir/i.test(t)) return;
      events.push({ t: t, l: ev.getLocation() || '', s: ev.getStartTime().getTime(), e: ev.getEndTime().getTime(), a: ev.isAllDayEvent() ? 1 : 0 });
    });
    return out({ ok: true, events: events });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once to approve permissions and see what the app will receive.
function testIt() {
  Logger.log(doGet().getContent());
}
