import Navbar from '../components/Navbar';

const AdminDashboard = () => {
  return (
    <div className='min-h-screen p-8 space-y-8'>
      <Navbar />

      <div className='card'>
        <h2 className='text-3xl gold-text font-bold'>Admin Dashboard</h2>

        <p className='text-gray-400 mt-2'>
          Manage employees, shifts and payroll.
        </p>
      </div>

      <div className='grid md:grid-cols-3 gap-6'>
        <div className='card text-center'>
          <h3 className='gold-text font-semibold'>Today's Shifts</h3>
        </div>

        <div className='card text-center'>
          <h3 className='gold-text font-semibold'>Monthly Payroll</h3>
        </div>

        <div className='card text-center'>
          <h3 className='gold-text font-semibold'>Employee List</h3>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
