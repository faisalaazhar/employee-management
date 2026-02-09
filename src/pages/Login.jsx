import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      navigate('/');
    } catch (err) {
      alert('Invalid credentials');
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center p-8'>
      <form onSubmit={handleLogin} className='card w-full max-w-md space-y-6'>
        <h2 className='text-2xl font-bold gold-text text-center'>Login</h2>

        <input
          type='email'
          placeholder='Email'
          className='input-field'
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type='password'
          placeholder='Password'
          className='input-field'
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className='gold-btn w-full'>Sign In</button>
      </form>
    </div>
  );
};

export default Login;
