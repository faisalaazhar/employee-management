import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebase';

const ShiftViewer = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [shifts, setShifts] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );

  // ===== FORMAT FUNCTIONS (same as employee) =====

  const formatDay = (dateString) => {
    const d = new Date(dateString);
    return d.getDate().toString().padStart(2, '0');
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '-';
    return timestamp.toDate().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatMinutesToHM = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  // ===== FETCH USERS =====

  useEffect(() => {
    const fetchUsers = async () => {
      const snapshot = await getDocs(collection(db, 'users'));
      const userData = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((user) => user.role !== 'admin');

      setUsers(userData);
    };

    fetchUsers();
  }, []);

  // ===== FETCH SHIFTS =====

  const fetchShifts = async () => {
    if (!selectedUser) return;

    const q = query(
      collection(db, 'shifts'),
      where('userId', '==', selectedUser),
    );

    const snapshot = await getDocs(q);

    let data = [];
    snapshot.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() });
    });

    const filtered = data
      .filter((shift) => shift.date.startsWith(selectedMonth))
      .sort((a, b) => {
        if (!b.clockIn) return -1;
        if (!a.clockIn) return 1;
        return b.clockIn.toDate() - a.clockIn.toDate();
      });

    setShifts(filtered);
  };

  useEffect(() => {
    fetchShifts();
  }, [selectedUser, selectedMonth]);

  const totalMonthMinutes = shifts.reduce(
    (sum, shift) => sum + (shift.totalMinutes || 0),
    0,
  );

  return (
    <div className='space-y-8'>
      <h2 className='text-3xl gold-text'>Shift Viewer</h2>

      {/* EMPLOYEE SELECT */}
      <select
        value={selectedUser}
        onChange={(e) => setSelectedUser(e.target.value)}
        className='w-full bg-black border border-yellow-500 rounded-lg px-4 py-2 text-white'
      >
        <option value=''>Select Employee</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>

      {/* MONTH SELECT */}
      <input
        type='month'
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value)}
        className='w-full bg-black border border-yellow-500 rounded-lg px-4 py-2 text-white'
      />

      {/* TABLE */}
      {selectedUser && (
        <div className='card overflow-x-auto'>
          <table className='w-full text-sm text-center'>
            <thead className='gold-text border-b border-yellow-500'>
              <tr>
                <th>Day</th>
                <th>Date</th>
                <th>In</th>
                <th>Out</th>
                <th>Break</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {shifts.map((shift, index) => (
                <tr key={shift.id} className='border-t border-gray-700'>
                  <td>{index + 1}</td>
                  <td>{formatDay(shift.date)}</td>
                  <td>{formatTime(shift.clockIn)}</td>
                  <td>{formatTime(shift.clockOut)}</td>
                  <td>{shift.breakMinutes || 0} min</td>
                  <td>
                    {shift.totalMinutes
                      ? formatMinutesToHM(shift.totalMinutes)
                      : '0h 0m'}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot className='gold-text font-bold border-t border-yellow-500'>
              <tr>
                <td colSpan='5'>Total</td>
                <td>{formatMinutesToHM(totalMonthMinutes)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

export default ShiftViewer;
