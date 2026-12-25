import React, { useEffect, useState } from 'react';
import styles from './Tasks.module.css';

import {
  fetchNotifications,
  fetchCourses,
  fetchGroups,
  fetchStudents,
  createNotification,
  deleteNotification,
} from './notFromBE';

const initialForm = {
  title: '',
  message: '',
  targetType: 'all',
  course: '',
  groupId: '',
  attenders: [],
};

export default function Notifications() {
  // ==========================================
  // STATES
  // ==========================================

  const [notifications, setNotifications] = useState([]);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Track expanded notification messages
  const [expandedMessages, setExpandedMessages] = useState({});

  // ==========================================
  // LOAD DATA
  // ==========================================

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [
        notificationsRes,
        coursesRes,
        groupsRes,
        studentsRes,
      ] = await Promise.all([
        fetchNotifications(true),
        fetchCourses(),
        fetchGroups(),
        fetchStudents(),
      ]);

      if (notificationsRes.success) {
        setNotifications(notificationsRes.data);
      } else {
        setError(
          notificationsRes.data?.error ||
          notificationsRes.data?.message ||
          notificationsRes.err ||
          'Could not fetch notifications'
        );
      }

      if (coursesRes.success) {
        setCourses(coursesRes.data);
      }

      if (groupsRes.success) {
        setGroups(groupsRes.data);
      }

      if (studentsRes.success) {
        setStudents(studentsRes.data);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // READ MORE / READ LESS
  // ==========================================

  function toggleReadMore(id) {
    setExpandedMessages(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function getShortMessage(message, wordLimit = 15) {
    if (!message || !message.trim()) {
      return '';
    }

    const words = message.trim().split(/\s+/);

    if (words.length <= wordLimit) {
      return message;
    }

    return words.slice(0, wordLimit).join(' ') + '...';
  }

  function isLongMessage(message, wordLimit = 8) {
    if (!message || !message.trim()) {
      return false;
    }

    return message.trim().split(/\s+/).length > wordLimit;
  }

  // ==========================================
  // FORM HELPERS
  // ==========================================

  function updateForm(field, value) {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }));
  }

  function openDialog() {
    setForm(initialForm);
    setError('');
    setSuccess('');
    setDialogOpen(true);
  }

  function closeDialog() {
    if (saving) return;

    setDialogOpen(false);
    setForm(initialForm);
  }

  function toggleStudent(id) {
    setForm(prev => ({
      ...prev,
      attenders: prev.attenders.includes(id)
        ? prev.attenders.filter(studentId => studentId !== id)
        : [...prev.attenders, id],
    }));
  }

  // ==========================================
  // TARGET LABEL
  // ==========================================

  function getTargetLabel(notification) {
    if (notification.targetType === 'all') {
      return 'All Students';
    }

    if (notification.targetType === 'course') {
      return 'Entire Course';
    }

    if (notification.targetType === 'group') {
      return 'Group';
    }

    if (notification.targetType === 'students') {
      return `${notification.attenders?.length || 0} Students`;
    }

    return 'Unknown Target';
  }

  // ==========================================
  // CREATE NOTIFICATION
  // ==========================================

  async function handleCreate(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.message.trim()) {
      setError('Title and message are required');
      return;
    }

    if (form.targetType === 'course' && !form.course) {
      setError('Please select a course');
      return;
    }

    if (form.targetType === 'group' && !form.groupId) {
      setError('Please select a group');
      return;
    }

    if (
      form.targetType === 'students' &&
      form.attenders.length === 0
    ) {
      setError('Please select at least one student');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        title: form.title.trim(),
        message: form.message.trim(),
        targetType: form.targetType,

        course:
          form.targetType === 'course'
            ? form.course
            : undefined,

        groupId:
          form.targetType === 'group'
            ? form.groupId
            : undefined,

        attenders:
          form.targetType === 'students'
            ? form.attenders
            : [],
      };

      const res = await createNotification(payload);

      if (res.success) {
        setDialogOpen(false);
        setForm(initialForm);

        setSuccess(
          res.data?.emailSent
            ? 'Notification created and email request accepted.'
            : 'Notification saved. Email delivery was not confirmed.'
        );

        await loadData();
      } else {
        setError(
          res.data?.error ||
          res.data?.message ||
          res.err ||
          'Could not create notification'
        );
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // DELETE NOTIFICATION
  // ==========================================

  async function handleDelete(id) {
    if (!window.confirm('Delete this notification?')) {
      return;
    }

    setDeletingId(id);
    setError('');
    setSuccess('');

    try {
      const res = await deleteNotification(id);

      if (res.success) {
        setNotifications(prev =>
          prev.filter(
            notification =>
              (notification._id || notification.id) !== id
          )
        );

        // Remove deleted notification from expanded state
        setExpandedMessages(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });

        setSuccess('Notification deleted successfully');
      } else {
        setError(
          res.data?.error ||
          res.data?.message ||
          res.err ||
          'Could not delete notification'
        );
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // ==========================================
  // FORM FIELD STYLING
  // ==========================================

  const fieldStyle = {
    display: 'block',
    width: '100%',
    padding: '10px',
    marginTop: '6px',
    marginBottom: '15px',
    border: '1px solid #d1d5db',
    borderRadius: '7px',
    boxSizing: 'border-box',
  };

  // ==========================================
  // COMPONENT
  // ==========================================

  return (
    <div className={styles.taskCard}>

      {/* HEADER */}

      <div
        className={styles.cardHeader}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <h3>
          Notifications{' '}
          {loading && (
            <span className={styles.syncText}>
              (Syncing...)
            </span>
          )}
        </h3>

        <button
          type="button"
          onClick={openDialog}
          style={{
            background: '#155eef',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 15px',
            cursor: 'pointer',
          }}
        >
          + Create Notification
        </button>
      </div>
      {error && (
        <p style={{ color: '#dc2626' }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{ color: '#15803d' }}>
          {success}
        </p>
      )}

      <div className={styles.tableScroll}>

        {notifications.length === 0 && !loading ? (
          <div className={styles.emptyState}>
            No notifications found.
          </div>
        ) : (
          <table className={styles.cleanTable}>

            <thead>
              <tr>
                <th>TITLE</th>
                <th>MESSAGE</th>
                <th>DATE</th>
                <th>TARGET</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {notifications.map(notification => {
                const id = notification._id || notification.id;

                const date =
                  notification.time || notification.createdAt;

                const expanded = Boolean(expandedMessages[id]);

                return (
                  <tr key={id}>

                    {/* TITLE */}

                    <td className={styles.primaryText}>
                      {notification.title}
                    </td>

                    {/* MESSAGE WITH READ MORE */}

                    <td className={styles.messageCell}>

                      <div className={styles.messageContent}>
                        {expanded
                          ? notification.message
                          : getShortMessage(notification.message)}
                      </div>

                      {isLongMessage(notification.message) && (
                        <button
                          type="button"
                          className={styles.readMoreBtn}
                          onClick={() => toggleReadMore(id)}
                          aria-expanded={expanded}
                        >
                          {expanded
                            ? 'Read Less'
                            : 'Read More'}
                        </button>
                      )}

                    </td>

                    {/* DATE */}

                    <td>
                      {date
                        ? new Date(date).toLocaleString()
                        : 'No Date'}
                    </td>

                    {/* TARGET */}

                    <td>
                      <span className={styles.targetBadge}>
                        {getTargetLabel(notification)}
                      </span>
                    </td>

                    {/* DELETE */}

                    <td>
                      <button
                        type="button"
                        disabled={deletingId === id}
                        onClick={() => handleDelete(id)}
                        style={{
                          padding: '7px 12px',
                          background: '#dc2626',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        {deletingId === id
                          ? 'Deleting...'
                          : 'Delete'}
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        )}

      </div>

      {/* ==========================================
          dialog yopangira uthenga
      ========================================== */}

      {dialogOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '15px',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-dialog-title"
            style={{
              background: '#fff',
              color: '#111827',
              width: '100%',
              maxWidth: '520px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
              borderRadius: '12px',
              boxSizing: 'border-box',
            }}
          >
            <h3 id="notification-dialog-title">
              Create Notification
            </h3>

            <p>
              Select who should receive this announcement.
            </p>

            <form onSubmit={handleCreate}>

              {/* TITLE */}

              <label>
                Title

                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={e =>
                    updateForm('title', e.target.value)
                  }
                  style={fieldStyle}
                />
              </label>

              {/* MESSAGE */}

              <label>
                Message

                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={e =>
                    updateForm('message', e.target.value)
                  }
                  style={fieldStyle}
                />
              </label>

              {/* TARGET TYPE */}

              <label>
                Send To

                <select
                  value={form.targetType}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      targetType: e.target.value,
                      course: '',
                      groupId: '',
                      attenders: [],
                    }))
                  }
                  style={fieldStyle}
                >
                  <option value="all">
                    All Students
                  </option>

                  <option value="course">
                    Entire Course
                  </option>

                  <option value="group">
                    Specific Group
                  </option>

                  <option value="students">
                    Selected Students
                  </option>
                </select>
              </label>

              {/* COURSE */}

              {form.targetType === 'course' && (
                <label>
                  Select Course

                  <select
                    required
                    value={form.course}
                    onChange={e =>
                      updateForm('course', e.target.value)
                    }
                    style={fieldStyle}
                  >
                    <option value="">
                      Choose Course
                    </option>

                    {courses.map(course => (
                      <option
                        key={course._id || course.id}
                        value={course._id || course.id}
                      >
                        {course.title || course.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {/* GROUP */}

              {form.targetType === 'group' && (
                <label>
                  Select Group

                  <select
                    required
                    value={form.groupId}
                    onChange={e =>
                      updateForm('groupId', e.target.value)
                    }
                    style={fieldStyle}
                  >
                    <option value="">
                      Choose Group
                    </option>

                    {groups.map(group => (
                      <option
                        key={group._id || group.id}
                        value={group._id || group.id}
                      >
                        {group.name || group.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}

             

              {form.targetType === 'students' && (
                <fieldset
                  style={{
                    maxHeight: '220px',
                    overflowY: 'auto',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    padding: '12px',
                  }}
                >
                  <legend>Select Students</legend>

                  {students.length === 0 && (
                    <p>No students available.</p>
                  )}

                  {students.map(student => {
                    const id = student._id || student.id;

                    return (
                      <label
                        key={id}
                        style={{
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center',
                          marginBottom: '10px',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={form.attenders.includes(id)}
                          onChange={() => toggleStudent(id)}
                        />

                        <span>
                          {student.name} ({student.email})
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              )}

              {/* BUTTONS */}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '24px',
                }}
              >
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeDialog}
                  style={{
                    padding: '10px 16px',
                    background: '#fff',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: '10px 16px',
                    background: '#155eef',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  {saving? 'Sending...': 'Create & Send'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}