import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

const AdminLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className='min-h-screen p-4 bg-black text-white'>
      {/* <Navbar /> */}
      <Navbar showMenu toggleMenu={() => setOpen(true)} />

      <div className='flex'>
        {/* Desktop Sidebar */}
        <div className='hidden md:flex flex-col w-64 bg-zinc-900 border-r border-yellow-500/20 p-6 space-y-6'>
          <SidebarLinks />
        </div>

        {/* Mobile Drawer */}
        {open && (
          <div className='fixed inset-0 z-50 flex'>
            <div className='w-64 bg-zinc-900 p-6'>
              <SidebarLinks close={() => setOpen(false)} />
            </div>
            <div
              className='flex-1 bg-black/60'
              onClick={() => setOpen(false)}
            />
          </div>
        )}

        {/* Content */}
        <div className='flex-1 p-4 md:p-8'>
          {/* Mobile menu button */}
          {/* <div className='md:hidden mb-4'>
            <button
              onClick={() => setOpen(true)}
              className='gold-btn px-4 py-2'
            >
              ☰ Menu
            </button>
          </div> */}

          <Outlet />
        </div>
      </div>
    </div>
  );
};

const SidebarLinks = ({ close }) => (
  <div className='flex flex-col space-y-4'>
    <Link to='/admin' onClick={close} className='hover:text-yellow-500'>
      Dashboard
    </Link>
    <Link to='/admin/users' onClick={close} className='hover:text-yellow-500'>
      Manage Users
    </Link>
    <Link
      to='/admin/schedule'
      onClick={close}
      className='hover:text-yellow-500'
    >
      Schedule Manager
    </Link>
    <Link to='/admin/shifts' onClick={close} className='hover:text-yellow-500'>
      Shift Viewer
    </Link>
    <Link to='/admin/payroll' onClick={close} className='hover:text-yellow-500'>
      Payroll
    </Link>
  </div>
);

export default AdminLayout;
