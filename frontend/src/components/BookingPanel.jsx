import { useState, useEffect } from 'react';
import { api } from '../services/api';
import Icon from './Icon';

export default function BookingPanel({ sessionId }) {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({ studentName: '', studentEmail: '', topic: '', slotId: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshSlots = () =>
    api
      .getSlots()
      .then((data) => setSlots(data.slots?.slice(0, 12) || []))
      .catch(console.error);

  useEffect(() => {
    refreshSlots();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!form.slotId || !form.studentName || !form.studentEmail) return;
    setLoading(true);
    setStatus(null);
    try {
      const result = await api.bookAppointment({ ...form, sessionId });
      setStatus({
        type: 'success',
        message: `Booked! ID: ${String(result.confirmationId).slice(-8)}`,
      });
      setForm({ studentName: '', studentEmail: '', topic: '', slotId: '' });
      refreshSlots();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
          <Icon name="calendar" className="w-4 h-4 text-emerald-600" />
        </div>
        <h3 className="font-semibold text-ink-800">Book Advising</h3>
      </div>
      <form onSubmit={handleBook} className="space-y-3">
        <input
          type="text"
          placeholder="Your name"
          value={form.studentName}
          onChange={(e) => setForm({ ...form, studentName: e.target.value })}
          className="input-field"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.studentEmail}
          onChange={(e) => setForm({ ...form, studentEmail: e.target.value })}
          className="input-field"
          required
        />
        <select
          value={form.slotId}
          onChange={(e) => setForm({ ...form, slotId: e.target.value })}
          className="input-field cursor-pointer"
          required
        >
          <option value="">Select a slot...</option>
          {slots.map((s) => (
            <option key={s.id} value={s.id}>
              {s.advisorName.split(' ').slice(-1)[0]} · {new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} {s.startTime}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Topic (optional)"
          value={form.topic}
          onChange={(e) => setForm({ ...form, topic: e.target.value })}
          className="input-field"
        />
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center flex items-center gap-2">
          {loading ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Booking...
            </>
          ) : (
            <>
              <Icon name="calendar" className="w-4 h-4" strokeWidth={2} />
              Book Appointment
            </>
          )}
        </button>
      </form>
      {status && (
        <div
          className={`mt-3 px-3 py-2 rounded-lg text-xs font-medium ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
          }`}
        >
          {status.message}
        </div>
      )}
    </div>
  );
}
