import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useEffect, useState } from 'react';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [scheduledToday, setScheduledToday] = useState([]);

  const today = new Date();

  const formatted = today.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  useEffect(() => {
    const fetchData = async () => {
      const todayIndex = new Date().getDay(); // 0-6 (Sun-Sat)

      // Fetch users
      const userSnapshot = await getDocs(collection(db, 'users'));
      const userData = userSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(userData);

      // Fetch schedules
      const scheduleSnapshot = await getDocs(collection(db, 'schedules'));

      const scheduledUserIds = [];

      scheduleSnapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (data.weekdays?.includes(todayIndex)) {
          scheduledUserIds.push(data.userId);
        }
      });

      // Match with users
      const workingToday = userData.filter((user) =>
        scheduledUserIds.includes(user.id),
      );

      setScheduledToday(workingToday);
    };

    fetchData();
  }, []);

  return (
    <div className='space-y-6'>
      {/* Today Card */}
      <div className='card text-center'>
        <h2 className='gold-text text-xl'>Today</h2>
        <p className='text-lg mt-2'>{formatted}</p>
      </div>

      <div className='card'>
        <h2 className='gold-text text-xl mb-4'>Working Today</h2>

        {scheduledToday.length === 0 ? (
          <p className='text-gray-400'>No employees scheduled today.</p>
        ) : (
          <div className='space-y-2'>
            {scheduledToday.map((user) => (
              <div
                key={user.id}
                className='flex justify-between items-center border-b border-gray-700 pb-2'
              >
                <span>{user.name}</span>
                <span className='text-yellow-500 text-sm'>Scheduled</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payroll Due */}
      <div className='card'>
        <h3 className='gold-text mb-4'>Last Month Pay Due</h3>
        <p className='text-gray-400'>Coming soon...</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
