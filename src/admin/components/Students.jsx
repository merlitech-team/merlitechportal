import React, { useState, useEffect } from 'react';
import styles from './Students.module.css';
import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

export default function Students({ onCountChange }) {
  const [students, setStudents] = useState(
    () => getCash('admin_students', []) || []
  );

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // Active student tab
  const [activeTab, setActiveTab] = useState('all');

  // Authentication headers
  function getAuthHedaz() {
    const user = getCash('user');

    const headers = {
      'Content-Type': 'application/json',
    };

    if (user?.token) {
      headers.Authorization = `Bearer ${user.token}`;
    }

    return headers;
  }

  // Notify parent about total students
  useEffect(() => {
    onCountChange?.(students.length);
  }, [students, onCountChange]);

  // Fetch students from backend
  async function fetchStudents() {
    setLoading(true);

    try {
      const response = await apiReq('/merlitech/allSt', {
        method: 'GET',
        headers: getAuthHedaz(),
      });

      if (response.success) {
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.students ||
            response.data?.users ||
            [];

        setStudents(list);
        setCash('admin_students', list);
      } else {
        console.error(
          'Failed to load students:',
          response.err || response.data?.message
        );
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  // Toggle payment status
  async function togglePaid(student) {
    const studentId = student._id || student.id;
    const newPaidStatus = !student.isPaid;

    setUpdatingId(studentId);

    try {
      const response = await apiReq('/merlitech/makePaid', {
        method: 'PATCH',
        headers: getAuthHedaz(),
        body: JSON.stringify({
          id: studentId,
          isPaid: newPaidStatus,
        }),
      });

      if (response.success) {
        const updated = students.map((s) =>
          (s._id || s.id) === studentId
            ? { ...s, isPaid: newPaidStatus }
            : s
        );

        setStudents(updated);
        setCash('admin_students', updated);
      } else {
        alert(
          response.err ||
          response.data?.message ||
          'Failed to update payment status.'
        );
      }
    } catch (error) {
      console.error('Payment update error:', error);
      alert('Something went wrong while updating payment status.');
    } finally {
      setUpdatingId(null);
    }
  }

  // Toggle admin role
  async function toggleAdmin(student) {
    const studentId = student._id || student.id;

    const currentlyAdmin =
      student.isAdmin || student.role === 'admin';

    const newAdminStatus = !currentlyAdmin;

    setUpdatingId(studentId);

    try {
      const response = await apiReq('/merlitech/changeRole', {
        method: 'PATCH',
        headers: getAuthHedaz(),
        body: JSON.stringify({
          id: studentId,
          role: newAdminStatus ? 'admin' : 'student',
        }),
      });

      if (response.success) {
        const updated = students.map((s) =>
          (s._id || s.id) === studentId
            ? {
                ...s,
                isAdmin: newAdminStatus,
                role: newAdminStatus ? 'admin' : 'student',
              }
            : s
        );

        setStudents(updated);
        setCash('admin_students', updated);
      } else {
        alert(
          response.err ||
          response.data?.message ||
          'Failed to update admin status.'
        );
      }
    } catch (error) {
      console.error('Role update error:', error);
      alert('Something went wrong while updating admin status.');
    } finally {
      setUpdatingId(null);
    }
  }

  // Delete student
  async function deleteStudent(studentId) {
    setDeletingId(studentId);

    try {
      const response = await apiReq('/merlitech/deleteUser', {
        method: 'POST',
        headers: getAuthHedaz(),
        body: JSON.stringify({
          id: studentId,
        }),
      });

      if (response.success) {
        const updated = students.filter(
          (s) => (s._id || s.id) !== studentId
        );

        setStudents(updated);
        setCash('admin_students', updated);
      } else {
        alert(
          response.err ||
          response.data?.message ||
          'Failed to delete student.'
        );
      }
    } catch (error) {
      console.error('Delete student error:', error);
      alert('Something went wrong while deleting the student.');
    } finally {
      setDeletingId(null);
    }
  }

  // =====================================
  // STUDENT TOTALS
  // =====================================

  const totalStudents = students.length;

  const totalPaid = students.filter(
    (student) => student.isPaid === true
  ).length;

  const totalUnpaid = students.filter(
    (student) => student.isPaid !== true
  ).length;

  // =====================================
  // FILTER AND SORT STUDENTS
  // =====================================

  const filteredStudents = students
    .filter((student) => {
      if (activeTab === 'paid') {
        return student.isPaid === true;
      }

      if (activeTab === 'unpaid') {
        return student.isPaid !== true;
      }

      return true;
    })
    .sort((a, b) =>
      (a.name || '').localeCompare(
        b.name || '',
        undefined,
        { sensitivity: 'base' }
      )
    );

  // =====================================
  // COMPONENT UI
  // =====================================

  return (
    <div>

      {/* HEADER */}
      <div className={styles.cardHeader}>
        <h3>Students</h3>
      </div>

      {/* CONNECTED FILTER TABS */}
      <div className={styles.studentTabs} role="group" aria-label="Filter students">

        <button
          type="button"
          className={`${styles.studentTab} ${
            activeTab === 'all' ? styles.activeTab : ''
          }`}
          onClick={() => setActiveTab('all')}
          aria-pressed={activeTab === 'all'}
        >
          <span className={styles.tabCount}>
            {totalStudents}
          </span>
          All
        </button>

        <button
          type="button"
          className={`${styles.studentTab} ${
            activeTab === 'paid' ? styles.activeTab : ''
          }`}
          onClick={() => setActiveTab('paid')}
          aria-pressed={activeTab === 'paid'}
        >
          <span className={styles.tabCount}>
            {totalPaid}
          </span>
          Paid
        </button>

        <button
          type="button"
          className={`${styles.studentTab} ${
            activeTab === 'unpaid' ? styles.activeTab : ''
          }`}
          onClick={() => setActiveTab('unpaid')}
          aria-pressed={activeTab === 'unpaid'}
        >
          <span className={styles.tabCount}>
            {totalUnpaid}
          </span>
          Unpaid
        </button>

      </div>

      {/* STUDENTS TABLE */}
      <div className={styles.tableScroll}>

        {loading && students.length === 0 ? (
          <p style={{ padding: '1rem' }}>
            Loading students...
          </p>
        ) : (

          <table className={styles.cleanTable}>

            <thead>
              <tr>
                <th>STUDENT / NAME</th>
                <th>COURSES</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredStudents.length === 0 ? (

                <tr>
                  <td
                    colSpan={3}
                    className={styles.emptyState}
                  >
                    No students found.
                  </td>
                </tr>

              ) : (

                filteredStudents.map((student) => {

                  const studentId = student._id || student.id;

                  const isAdmin =
                    student.isAdmin ||
                    student.role === 'admin';

                  const courseCount = Array.isArray(student.courses)
                    ? `${student.courses.length} courses`
                    : student.courses || '0 courses';

                  const isUpdating = updatingId === studentId;
                  const isDeleting = deletingId === studentId;

                  return (
                    <tr key={studentId}>

                      {/* STUDENT NAME */}
                      <td>
                        <div className={styles.primaryText}>
                          {student.name}
                        </div>

                        {isAdmin && (
                          <span className={styles.pillBlue}>
                            Admin
                          </span>
                        )}
                      </td>

                      {/* COURSES */}
                      <td>
                        <span className={styles.pillLight}>
                          {courseCount}
                        </span>
                      </td>

                      {/* ACTION BUTTONS */}
                      <td>
                        <div className={styles.btnGroup}>

                          {/* PAYMENT */}
                          <button
                            type="button"
                            className={`${styles.btnAction} ${
                              student.isPaid
                                ? styles.btnPaid
                                : ''
                            }`}
                            onClick={() => togglePaid(student)}
                            disabled={isUpdating || isDeleting}
                          >
                            {isUpdating
                              ? 'Updating...'
                              : student.isPaid
                              ? 'Paid ✓'
                              : 'Set Paid'}
                          </button>

                          {/* ADMIN ROLE */}
                          <button
                            type="button"
                            className={styles.btnAction}
                            onClick={() => toggleAdmin(student)}
                            disabled={isUpdating || isDeleting}
                          >
                            {isAdmin
                              ? 'Remove Admin'
                              : 'Make Admin'}
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            className={styles.btnDelete}
                            onClick={() => deleteStudent(studentId)}
                            disabled={isDeleting || isUpdating}
                          >
                            {isDeleting
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })

              )}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}