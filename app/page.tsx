"use client";

import DailyShort from '@/components/DailyShort';
import { useEffect, useState } from 'react';

export default function Page() {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => (typeof window === 'undefined' ? 'default' : ('Notification' in window ? Notification.permission : 'unsupported')));

  useEffect(() => {
    if (!('Notification' in window)) setPermission('unsupported');
  }, []);

  const requestNotify = async () => {
    if (!('Notification' in window)) return;
    const res = await Notification.requestPermission();
    setPermission(res);
    if (res === 'granted') scheduleLocalReminder();
  };

  const scheduleLocalReminder = () => {
    try {
      const now = new Date();
      const target = new Date(now);
      target.setHours(13, 0, 0, 0);
      if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
      const delay = Math.min(24 * 60 * 60 * 1000, Math.max(0, target.getTime() - now.getTime()));
      setTimeout(() => {
        new Notification('ASMR Daily Short', { body: 'Your 1pm short is ready. Tap to open.', tag: 'asmr-daily' });
      }, delay);
    } catch {}
  };

  const icsUrl = '/api/ics';

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1 className="h1">ASMR Daily Short</h1>
          <p className="p">A soothing, satisfying mini-experience delivered every day at 1:00 PM your time.</p>
        </div>
        <div className="controls">
          {permission === 'granted' ? (
            <button className="btn secondary" onClick={scheduleLocalReminder}>Reschedule local reminder</button>
          ) : (
            <button className="btn" onClick={requestNotify} disabled={permission === 'unsupported'}>
              {permission === 'unsupported' ? 'Notifications unsupported' : 'Enable local reminder'}
            </button>
          )}
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <DailyShort />
      </div>

      <div style={{ marginTop: 16 }} className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="caption">Prefer calendar alerts?</div>
            <div className="small">Subscribe once; your calendar will remind you daily at 1pm.</div>
          </div>
          <a className="btn secondary" href={icsUrl}>Add to Calendar (.ics)</a>
        </div>
      </div>

      <p className="small" style={{ marginTop: 12 }}>Tip: Keep this tab open to receive a local notification at exactly 1:00 PM. For system-level alerts, subscribe via calendar.</p>
    </div>
  );
}
