import { useContext, useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const EmployeeDashboard = () => {
  const { user } = useContext(AuthContext);

  const [shifts, setShifts] = useState([]);
  const [activeShift, setActiveShift] = useState(null);
  const [breakMinutes, setBreakMinutes] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [toast, setToast] = useState('');
  const [highlightId, setHighlightId] = useState(null);

  const todayString = new Date().toISOString().split('T')[0];

  // ===== FORMAT FUNCTIONS =====

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-GB'); // dd/mm/yyyy
  };

  const formatDay = (dateString) => {
    const d = new Date(dateString);
    return d.getDate().toString().padStart(2, '0'); // ensures 01, 02, 03 ...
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

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 5000);
  };

  // ===== FETCH SHIFTS =====

  const fetchShifts = async () => {
    const q = query(collection(db, 'shifts'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);

    let data = [];
    snapshot.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() });
    });

    // const filtered = data
    //   .filter((shift) => shift.date.startsWith(selectedMonth))
    //   .sort((a, b) => new Date(b.date) - new Date(a.date));

    const filtered = data
      .filter((shift) => shift.date.startsWith(selectedMonth))
      .sort((a, b) => {
        if (!b.clockIn) return -1;
        if (!a.clockIn) return 1;
        return b.clockIn.toDate() - a.clockIn.toDate();
      });

    setShifts(filtered);

    const active = data.find(
      (shift) => shift.date === todayString && !shift.clockOut,
    );

    setActiveShift(active || null);
  };

  useEffect(() => {
    fetchShifts();
  }, [selectedMonth]);

  // ===== CLOCK IN =====

  const SHOP_LAT = 52.47105;
  const SHOP_LNG = -1.861338;
  const ALLOWED_RADIUS = 30; // meters

  const getDistanceInMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const toRad = (value) => (value * Math.PI) / 180;

    const φ1 = toRad(lat1);
    const φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lon2 - lon1);

    const a =
      Math.sin(Δφ / 2) ** 2 +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    } else {
      const miles = meters / 1609.34;
      return `${miles.toFixed(2)} mi`;
    }
  };

  const handleClockInOld = async () => {
    if (!window.confirm('Are you sure you want to Clock In?')) return;

    const docRef = await addDoc(collection(db, 'shifts'), {
      userId: user.uid,
      date: todayString,
      clockIn: Timestamp.now(),
      clockOut: null,
      breakMinutes: 0,
      totalMinutes: 0,
    });

    showToast('Clock In Started Successfully!');
    setHighlightId(docRef.id);

    fetchShifts();
  };

  const handleClockIn = async () => {
    if (!window.confirm('Are you sure you want to Clock In?')) return;

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;

          const distance = getDistanceInMeters(
            userLat,
            userLng,
            SHOP_LAT,
            SHOP_LNG,
          );

          if (distance > ALLOWED_RADIUS) {
            alert(
              `You are ${formatDistance(distance)} away from the shop.\nYou must be inside the shop to clock in.`,
            );
            return;
          }

          const docRef = await addDoc(collection(db, 'shifts'), {
            userId: user.uid,
            date: todayString,
            clockIn: Timestamp.now(),
            clockOut: null,
            breakMinutes: 0,
            totalMinutes: 0,
            clockInLocation: {
              lat: userLat,
              lng: userLng,
              distance: Math.round(distance),
            },
          });

          showToast('Clock In Started Successfully!');
          setHighlightId(docRef.id);
          fetchShifts();
        } catch (error) {
          console.error('Clock In Error:', error);
          alert('Something went wrong. Please try again.');
        }
      },
      (error) => {
        if (error.code === 1) {
          alert('Location permission denied. Please enable location.');
        } else if (error.code === 2) {
          alert('Location unavailable. Try again.');
        } else if (error.code === 3) {
          alert('Location request timed out.');
        } else {
          alert('Unable to retrieve location.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  // ===== CLOCK OUT =====

  const handleClockOutOld = async () => {
    if (!activeShift) return;
    if (!window.confirm('Are you sure you want to Clock Out?')) return;

    const shiftRef = doc(db, 'shifts', activeShift.id);
    const now = Timestamp.now();

    const totalMinutesRaw =
      (now.toDate() - activeShift.clockIn.toDate()) / (1000 * 60);

    const netMinutes = Math.floor(
      totalMinutesRaw - (Number(breakMinutes) || 0),
    );

    await updateDoc(shiftRef, {
      clockOut: now,
      breakMinutes: Number(breakMinutes) || 0,
      totalMinutes: netMinutes > 0 ? netMinutes : 0,
    });

    setBreakMinutes('');
    fetchShifts();
  };

  const handleClockOut = async () => {
    if (!activeShift) return;
    if (!window.confirm('Are you sure you want to Clock Out?')) return;

    if (!navigator.geolocation) {
      alert('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        const distance = getDistanceInMeters(
          userLat,
          userLng,
          SHOP_LAT,
          SHOP_LNG,
        );

        if (distance > ALLOWED_RADIUS) {
          alert(
            `You are ${Math.round(distance)}m away from shop. Clock out denied.`,
          );
          return;
        }

        const shiftRef = doc(db, 'shifts', activeShift.id);
        const now = Timestamp.now();

        const totalMinutesRaw =
          (now.toDate() - activeShift.clockIn.toDate()) / (1000 * 60);

        const netMinutes = Math.floor(
          totalMinutesRaw - (Number(breakMinutes) || 0),
        );

        await updateDoc(shiftRef, {
          clockOut: now,
          breakMinutes: Number(breakMinutes) || 0,
          totalMinutes: netMinutes > 0 ? netMinutes : 0,
          clockOutLocation: {
            lat: userLat,
            lng: userLng,
          },
        });

        setBreakMinutes('');
        fetchShifts();
        showToast('Clock Out Successful!');
      },
      () => {
        alert('Location permission denied!');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  const totalMonthMinutes = shifts.reduce(
    (sum, shift) => sum + (shift.totalMinutes || 0),
    0,
  );

  return (
    <div className='min-h-screen p-8 space-y-8'>
      <Navbar />
      <h2 className='text-3xl gold-text'>My Shifts</h2>

      {/* TOAST */}
      {toast && (
        <div className='fixed bottom-6 right-6 bg-yellow-500 text-black px-6 py-3 rounded-lg shadow-lg animate-pulse z-50'>
          {toast}
        </div>
      )}

      {/* CLOCK SECTION */}
      <div className='card'>
        {!activeShift ? (
          <button onClick={handleClockIn} className='gold-btn w-full'>
            Clock In
          </button>
        ) : (
          <>
            <div className='mb-4'>
              <label className='text-sm text-gray-300'>Break (minutes)</label>
              <input
                type='number'
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(e.target.value)}
                placeholder='e.g. 30'
                className='w-full mt-2 px-4 py-2 bg-black border border-yellow-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 appearance-none'
              />
            </div>

            <button onClick={handleClockOut} className='gold-btn w-full'>
              Clock Out
            </button>
          </>
        )}
      </div>

      {/* MONTH SELECTOR */}
      <input
        type='month'
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value)}
        className='w-full bg-black border border-yellow-500 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500'
      />

      {/* SHIFT TABLE */}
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
              <tr
                key={shift.id}
                className={`border-t border-gray-700 ${
                  shift.id === highlightId
                    ? 'animate-pulse bg-yellow-500/10'
                    : ''
                }`}
              >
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
    </div>
  );
};

export default EmployeeDashboard;
