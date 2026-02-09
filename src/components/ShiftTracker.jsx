import { useState, useContext } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { AuthContext } from '../context/AuthContext';

const ShiftTracker = () => {
  const { user } = useContext(AuthContext);

  const [clockIn, setClockIn] = useState('');
  const [clockOut, setClockOut] = useState('');
  const [breakMinutes, setBreakMinutes] = useState(0);

  const calculateTotalHours = () => {
    if (!clockIn || !clockOut) return 0;

    const start = new Date(clockIn);
    const end = new Date(clockOut);

    let diff = (end - start) / (1000 * 60 * 60); // hours
    diff -= breakMinutes / 60;

    return diff.toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const totalHours = calculateTotalHours();

    await addDoc(collection(db, 'shifts'), {
      userId: user.uid,
      date: new Date().toISOString().split('T')[0],
      clockIn: new Date(clockIn),
      clockOut: new Date(clockOut),
      breakMinutes: Number(breakMinutes),
      totalHours: Number(totalHours),
      createdAt: serverTimestamp(),
    });

    alert('Shift saved!');
  };

  return (
    <form onSubmit={handleSubmit} className='card space-y-4'>
      <h3 className='gold-text text-xl font-semibold'>Clock In / Clock Out</h3>

      <input
        type='datetime-local'
        className='input-field'
        onChange={(e) => setClockIn(e.target.value)}
      />

      <input
        type='datetime-local'
        className='input-field'
        onChange={(e) => setClockOut(e.target.value)}
      />

      <input
        type='number'
        placeholder='Break minutes'
        className='input-field'
        onChange={(e) => setBreakMinutes(e.target.value)}
      />

      <div className='text-gray-400'>
        Total Hours:{' '}
        <span className='gold-text font-semibold'>{calculateTotalHours()}</span>
      </div>

      <button className='gold-btn w-full'>Save Shift</button>
    </form>
  );
};

export default ShiftTracker;
