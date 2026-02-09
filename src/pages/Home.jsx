import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <div className='min-h-screen p-8 space-y-12'>
      <Navbar />

      <div className='text-center mt-20'>
        <h1 className='text-5xl font-bold gold-text'>
          Employee Management System
        </h1>

        <p className='mt-6 text-gray-400 text-lg max-w-2xl mx-auto'>
          Manage staff shifts, calculate payroll, and monitor daily activity for
          your clothing store with a modern black & gold interface.
        </p>
      </div>

      <div className='grid md:grid-cols-3 gap-6 mt-16'>
        <div className='card text-center'>
          <h3 className='gold-text text-xl font-semibold'>Shift Tracking</h3>
          <p className='text-gray-400 mt-2'>
            Employees log daily start and end times.
          </p>
        </div>

        <div className='card text-center'>
          <h3 className='gold-text text-xl font-semibold'>Payroll</h3>
          <p className='text-gray-400 mt-2'>
            Automatically calculate monthly salary.
          </p>
        </div>

        <div className='card text-center'>
          <h3 className='gold-text text-xl font-semibold'>Admin Control</h3>
          <p className='text-gray-400 mt-2'>
            Full management over staff and shifts.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
