
import { useEffect, useState } from 'react';
import axios from 'axios';

function Users() {
    const [users, setUsers] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // ข้อมูลผู้ใช้ที่ Login อยู่
    const currentUser = JSON.parse(
        localStorage.getItem('user') || '{}'
    );

    const token = localStorage.getItem('token');

    // ข้อมูลสำหรับเพิ่มผู้ใช้
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        full_name: '',
        role: 'staff'
    });

    // ดึงรายชื่อผู้ใช้
    const fetchUsers = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/users',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsers(response.data);
            setError('');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load users'
            );
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // เปลี่ยนค่าของ Form
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    // เพิ่มผู้ใช้งานใหม่
    const createUser = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        try {
            await axios.post(
                'http://localhost:5000/api/users',
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess('User created successfully');

            // ล้าง Form
            setFormData({
                username: '',
                password: '',
                full_name: '',
                role: 'staff'
            });

            // โหลดรายชื่อใหม่
            await fetchUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to create user'
            );
        }
    };

    // เปลี่ยน Role
    const changeRole = async (userId, newRole) => {
        setError('');
        setSuccess('');

        try {
            await axios.put(
                `http://localhost:5000/api/users/${userId}/role`,
                { role: newRole },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess('User role updated successfully');

            await fetchUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update role'
            );

            // โหลดข้อมูลเดิมกลับมา
            await fetchUsers();
        }
    };

    // ลบผู้ใช้
    const deleteUser = async (userId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this user?'
        );

        if (!confirmDelete) return;

        setError('');
        setSuccess('');

        try {
            await axios.delete(
                `http://localhost:5000/api/users/${userId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess('User deleted successfully');

            await fetchUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete user'
            );
        }
    };

    // ตรวจสอบว่าเป็นบัญชีของตัวเองหรือไม่
    const isCurrentUser = (userId) => {
        const currentUserId =
            currentUser.userId || currentUser.user_id;

        return Number(userId) === Number(currentUserId);
    };

    return (
        <div className="users-page">

            {/* Header */}
            <div className="users-header">
                <div>
                    <h1>User Management</h1>
                    <p>Manage user accounts and permissions</p>
                </div>
            </div>

            {/* Message */}
            {error && (
                <p className="error">{error}</p>
            )}

            {success && (
                <p className="success">{success}</p>
            )}

            {/* Add User Form */}
            <div className="users-form">
                <h2>Add New User</h2>

                <form onSubmit={createUser}>

                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Enter username"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="At least 8 characters"
                            minLength={8}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            placeholder="Enter full name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Role</label>

                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                        >
                            <option value="admin">Admin</option>
                            <option value="manager">Manager</option>
                            <option value="staff">Staff</option>
                        </select>
                    </div>

                    <button type="submit" className="add-btn">
                        Add User
                    </button>

                </form>
            </div>

            {/* User Table */}
            <div className="users-table">

                <h2>All Users</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Full Name</th>
                            <th>Role</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((user) => (
                            <tr key={user.user_id}>

                                <td>{user.username}</td>

                                <td>{user.full_name}</td>

                                <td>
                                    <select
                                        value={user.role}
                                        disabled={isCurrentUser(user.user_id)}
                                        onChange={(e) =>
                                            changeRole(
                                                user.user_id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="manager">Manager</option>
                                        <option value="staff">Staff</option>
                                    </select>

                                    {isCurrentUser(user.user_id) && (
                                        <small>
                                            {' '}Your account
                                        </small>
                                    )}
                                </td>

                                <td>
                                    <button
                                        className="delete-btn"
                                        disabled={isCurrentUser(user.user_id)}
                                        onClick={() =>
                                            deleteUser(user.user_id)
                                        }
                                    >
                                        Delete
                                    </button>
                                </td>

                            </tr>
                        ))}

                        {users.length === 0 && (
                            <tr>
                                <td colSpan="4">
                                    No users found
                                </td>
                            </tr>
                        )}

                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default Users;
