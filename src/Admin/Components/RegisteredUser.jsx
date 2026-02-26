import React, { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import httpClient from "../../Api/axios";
import { u } from "framer-motion/client";

const RegisteredUser = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await httpClient.get("/api/employees/getAll");
        console.log("API Response:", response.data); // Debug: Check API response
        setUsers(response.data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch users");
        setLoading(false);
        console.error("Error fetching users:", err);
      }
    };

    fetchUsers();
  }, []);

  // Delete user
  const handleDelete = async (id) => {
    try {
      await httpClient.delete(`/api/employees/${id}`);
      setUsers(users.filter((user) => user.id !== id));
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user");
    }
  };

  // Enhanced format date function
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };


  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center text-red-500">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen flex flex-col items-center justify-center">
      <div className="w-full max-w-6xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Registered Users</h2>
        
        {/* Debug info - remove this in production */}
        <div className="mb-4 p-3 bg-yellow-100 rounded-lg text-sm">
          <p className="font-semibold">Debug Info: Check browser console for API response</p>
          <p>Total users: {users.length} | Users with payment data: {users.filter(u => u.paymentDone).length}</p>
        </div>

        <div className="overflow-x-auto shadow-lg rounded-lg bg-white">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                <th className="py-3 px-4 text-left">Sr No</th>
                <th className="py-3 px-4 text-left">Full Name</th>
                <th className="py-3 px-4 text-left">Email</th>
                <th className="py-3 px-4 text-left">Mobile No</th>
                <th className="py-3 px-4 text-left">Designation</th>
                <th className="py-3 px-4 text-left">Age</th>
                <th className="py-3 px-4 text-left">Payment Date</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user, index) => {
                  const paymentDate =user.paymentDate; //getPaymentDate(user);
                  console.log(`User ${user.id}:`, user); // Debug each user
                  
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-100 transition duration-200 border-b"
                    >
                      <td className="py-3 px-4">{index + 1}</td>
                      <td className="py-3 px-4 font-medium text-gray-800">{user.FullName}</td>
                      <td className="py-3 px-4 text-gray-600">{user.email}</td>
                      <td className="py-3 px-4">{user.MobileNo}</td>
                      <td className="py-3 px-4">{user.designation}</td>
                      <td className="py-3 px-4">{user.age}</td>
                      <td className="py-3 px-4">
                        {formatDate(paymentDate)}
                        {/* Debug info - remove in production */}
                        {paymentDate && (
                          <div className="text-xs text-gray-500">
                          
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block w-20 text-center px-3 py-1 rounded-full text-sm font-medium ${
                            user.paymentDone
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {user.paymentDone ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition duration-200"
                          title="Delete User"
                        >
                          <Trash2 className="text-red-500 hover:text-red-700" size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="py-6 text-center text-gray-500">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RegisteredUser;