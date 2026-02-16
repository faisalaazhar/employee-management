import { useEffect, useState } from 'react';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { FiEdit } from 'react-icons/fi';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ScheduleManager = () => {
  const [users, setUsers] = useState([]);
  const [schedules, setSchedules] = useState({});
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedDays, setSelectedDays] = useState([]);
  const [editingUser, setEditingUser] = useState(null);

  // Fetch users + schedules
  useEffect(() => {
    const fetchData = async () => {
      // USERS
      const userSnapshot = await getDocs(collection(db, 'users'));
      const userData = userSnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((user) => user.role !== 'admin');
      setUsers(userData);

      // SCHEDULES
      const scheduleSnapshot = await getDocs(collection(db, 'schedules'));
      let scheduleMap = {};

      scheduleSnapshot.docs.forEach((doc) => {
        scheduleMap[doc.id] = doc.data().weekdays;
      });

      setSchedules(scheduleMap);
    };

    fetchData();
  }, []);

  // Toggle weekday selection
  const toggleDay = (index) => {
    if (selectedDays.includes(index)) {
      setSelectedDays(selectedDays.filter((d) => d !== index));
    } else {
      setSelectedDays([...selectedDays, index]);
    }
  };

  // Save schedule
  const saveSchedule = async () => {
    if (!selectedUser) return alert('Select user first');

    await setDoc(doc(db, 'schedules', selectedUser), {
      userId: selectedUser,
      weekdays: selectedDays,
    });

    alert(editingUser ? 'Schedule updated!' : 'Schedule saved!');

    // Update UI instantly
    setSchedules({
      ...schedules,
      [selectedUser]: selectedDays,
    });

    setSelectedUser('');
    setSelectedDays([]);
    setEditingUser(null);
  };

  return (
    <div className='space-y-8'>
      {/* ===== SCHEDULE LIST SECTION ===== */}
      <div className='card'>
        <h2 className='gold-text text-xl mb-4'>Current Schedules</h2>

        <div className='space-y-3'>
          {users.map((user) => (
            <div
              key={user.id}
              className={`flex flex-wrap justify-between items-center border-b border-gray-700 pb-2 p-2 rounded ${
                editingUser === user.id ? 'bg-gray-800' : ''
              }`}
            >
              <span className='font-medium'>{user.name}</span>

              <div className='flex items-center gap-3 mt-2 md:mt-0'>
                {/* Weekdays */}
                <div className='flex flex-wrap gap-2'>
                  {(schedules[user.id] || [])
                    .slice()
                    .sort((a, b) => a - b)
                    .map((dayIndex) => (
                      <span
                        key={dayIndex}
                        className='px-3 py-1 text-xs bg-yellow-500 text-black rounded-full'
                      >
                        {weekdays[dayIndex]}
                      </span>
                    ))}

                  {(schedules[user.id] || []).length === 0 && (
                    <span className='text-gray-500 text-sm'>No schedule</span>
                  )}
                </div>

                {/* Edit Icon */}
                <button
                  onClick={() => {
                    setSelectedUser(user.id);
                    setSelectedDays(schedules[user.id] || []);
                    setEditingUser(user.id);
                  }}
                  className='text-yellow-500 hover:text-yellow-400 transition'
                >
                  <FiEdit size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== ASSIGN SCHEDULE SECTION ===== */}
      <div className='card space-y-4'>
        <h2 className='gold-text text-xl'>Assign Schedule</h2>

        <select
          onChange={(e) => {
            const uid = e.target.value;
            setSelectedUser(uid);
            setSelectedDays(schedules[uid] || []);
          }}
          className='input'
        >
          <option value=''>Select Employee</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>

        <div className='grid grid-cols-3 gap-3'>
          {weekdays.map((day, index) => (
            <label key={index} className='flex items-center space-x-2'>
              <input
                type='checkbox'
                checked={selectedDays.includes(index)}
                onChange={() => toggleDay(index)}
              />
              <span>{day}</span>
            </label>
          ))}
        </div>

        <button onClick={saveSchedule} className='gold-btn w-full'>
          Save Schedule
        </button>
        {editingUser && (
          <button
            onClick={() => {
              setSelectedUser('');
              setSelectedDays([]);
              setEditingUser(null);
            }}
            className='w-full border border-yellow-500 text-yellow-500 py-2 rounded hover:bg-yellow-500 hover:text-black transition'
          >
            Cancel Edit
          </button>
        )}
      </div>
    </div>
  );
};

export default ScheduleManager;
