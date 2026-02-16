import { useEffect, useState } from 'react';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/firebase';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    const snapshot = await getDocs(collection(db, 'users'));
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleActive = async (userId, current) => {
    await updateDoc(doc(db, 'users', userId), {
      active: !current,
    });
    fetchUsers();
  };

  return (
    <div className='card overflow-x-auto'>
      <h2 className='gold-text text-xl mb-4'>Manage Users</h2>

      <table className='w-full text-sm text-center'>
        <thead className='gold-text border-b border-yellow-500'>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Pay Rate</th>
            <th>Role</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id} className='border-t border-gray-700'>
              <td className='text-left'>{user.name}</td>
              <td>{user.email}</td>
              <td>£{user.payRate}/hr</td>
              <td>{user.role}</td>
              <td>
                <button
                  onClick={() => toggleActive(user.id, user.active)}
                  className='gold-btn'
                >
                  {user.active ? 'Disable' : 'Enable'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageUsers;
