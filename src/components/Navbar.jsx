import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, role, name } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  // Get first 2 words of name
  const shortName = name ? name.split(' ').slice(0, 2).join(' ') : '';

  return (
    <div className='card flex justify-between items-center'>
      <Link to='/' className='text-2xl font-bold gold-text'>
        Al-Rayyan
      </Link>

      <div className='flex gap-4 items-center'>
        {!user && (
          <Link to='/login' className='gold-btn'>
            Login
          </Link>
        )}

        {user && (
          <>
            <span className='px-4 py-1 rounded-full border border-[#D4AF37] text-sm'>
              Hi! <span className='gold-text font-semibold'>{shortName}</span>
            </span>

            {role === 'employee' && (
              <Link to='/employee' className='gold-btn'>
                Dashboard
              </Link>
            )}

            {role === 'admin' && (
              <Link to='/admin' className='gold-btn'>
                Admin
              </Link>
            )}

            <button onClick={handleLogout} className='gold-btn'>
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
