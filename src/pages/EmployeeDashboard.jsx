import Navbar from '../components/Navbar';
import ShiftTracker from '../components/ShiftTracker';
import ShiftList from '../components/ShiftList';

const EmployeeDashboard = () => {
  return (
    <div className='min-h-screen p-8 space-y-8'>
      <Navbar />

      <div className='grid md:grid-cols-2 gap-6'>
        <ShiftTracker />
        <ShiftList />
      </div>
    </div>
  );
};

export default EmployeeDashboard;
