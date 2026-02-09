import { useEffect, useState, useContext } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { AuthContext } from '../context/AuthContext';

const ShiftList = () => {
  const { user } = useContext(AuthContext);
  const [shifts, setShifts] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth());
  const [year] = useState(new Date().getFullYear());

  useEffect(() => {
    const fetchShifts = async () => {
      const q = query(
        collection(db, 'shifts'),
        where('userId', '==', user.uid),
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs
        .map((doc) => doc.data())
        .filter((shift) => {
          const shiftDate = new Date(shift.date);
          return (
            shiftDate.getMonth() === month && shiftDate.getFullYear() === year
          );
        });

      setShifts(data);
    };

    if (user) fetchShifts();
  }, [user, month, year]);

  const totalMonthHours = shifts
    .reduce((sum, shift) => sum + shift.totalHours, 0)
    .toFixed(2);

  return (
    <div className='card space-y-4'>
      <div className='flex justify-between items-center'>
        <h3 className='gold-text text-xl font-semibold'>Monthly Shifts</h3>

        <select
          className='input-field w-40'
          onChange={(e) => setMonth(Number(e.target.value))}
          value={month}
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <option key={i} value={i}>
              {new Date(0, i).toLocaleString('default', { month: 'long' })}
            </option>
          ))}
        </select>
      </div>

      {shifts.map((shift, index) => (
        <div key={index} className='border-b border-[#2a2a2a] pb-2'>
          <div>Date: {shift.date}</div>
          <div>Worked: {shift.totalHours} hrs</div>
        </div>
      ))}

      <div className='text-right font-semibold gold-text'>
        Total This Month: {totalMonthHours} hrs
      </div>
    </div>
  );
};

export default ShiftList;
