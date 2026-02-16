import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { AuthContext } from '../context/AuthContext';

const Navbar = ({ showMenu, toggleMenu }) => {
  const { user, role, name } = useContext(AuthContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const shortName = name ? name.split(' ').slice(0, 2).join(' ') : '';

  return (
    <div className='card flex justify-between items-center relative'>
      <div className='flex items-center space-x-4'>
        {/* Mobile Menu Button */}
        {/* {showMenu && (
          <button
            onClick={toggleMenu}
            className='md:hidden font-bold gold-text text-xl'
          >
            ☰
          </button>
        )} */}
        <Link to='/' className='text-xl font-bold gold-text'>
          Al-Rayyan
        </Link>
      </div>

      {!user && (
        <Link to='/login' className='gold-btn'>
          Login
        </Link>
      )}

      {user && (
        <div className='relative'>
          <button
            onClick={() => setOpen(!open)}
            className='px-4 py-2 bg-yellow-500 text-black rounded-full font-semibold text-sm'
          >
            Hi! {shortName}
          </button>

          {open && (
            <div className='absolute right-0 mt-2 w-44 bg-gray-900 border border-yellow-500 rounded-lg shadow-lg z-50'>
              {role === 'employee' && (
                <Link
                  to='/employee'
                  className='block px-4 py-2 hover:bg-yellow-500 hover:text-black'
                >
                  Dashboard
                </Link>
              )}

              {role === 'admin' && (
                <>
                  <Link
                    to='/admin'
                    className='block px-4 py-2 hover:bg-yellow-500 hover:text-black'
                  >
                    Dashboard
                  </Link>
                  <Link
                    to='/admin/users'
                    className='block px-4 py-2 hover:bg-yellow-500 hover:text-black'
                  >
                    Manage Users
                  </Link>
                  <Link
                    to='/admin/schedule'
                    className='block px-4 py-2 hover:bg-yellow-500 hover:text-black'
                  >
                    Schedule Manager
                  </Link>
                  <Link
                    to='/admin/shifts'
                    className='block px-4 py-2 hover:bg-yellow-500 hover:text-black'
                  >
                    Shift Viewer
                  </Link>
                  <Link
                    to='/admin/payroll'
                    className='block px-4 py-2 hover:bg-yellow-500 hover:text-black'
                  >
                    Payroll
                  </Link>
                  <hr className='border-gray-700 my-1' />
                </>
              )}

              <button
                onClick={handleLogout}
                className='w-full text-left px-4 py-2 bg-yellow-500 text-black'
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Navbar;
