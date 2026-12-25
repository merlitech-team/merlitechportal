import React, { useState } from 'react';
import styles from './App.module.css';
import { getCash, setCash } from './cashe';

import Courses from './components/Courses';
import Students from './components/Students';
import Groups from './components/Groups';
import Lessons from './components/Lessons';
import Tasks from './components/Tasks';
import Resources from './components/Resources';
import Accounts from './components/Accounts';
import Notifications from './components/Notifications';
import Akodee from '../student/pages/AKoDeE';

const MENU_ITEMS = [
  { key: 'courses', label: 'Courses' },
  { key: 'students', label: 'Students' },
  { key: 'groups', label: 'Groups' },
  { key: 'lessons', label: 'Lessons' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'resources', label: 'Resources' },
  { key: 'notifications', label: 'Notifications', icon: '🔔' },
  { key: 'accounts', label: 'Accounts' },
  { key: 'AKoDee', label: 'AKoDiI' },
];

export default function App({ user: propUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('students');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const currentUser = propUser || getCash('user', {});
  const userInitial = (currentUser?.name || 'A')
    .charAt(0)
    .toUpperCase();

  const [counts, setCounts] = useState(() => ({
    courses: getCash('admin_courses', []).length,
    students: getCash('admin_students', []).length,
    groups: getCash('admin_groups', []).length,
    lessons: getCash('admin_lessons', []).length,
    tasks: getCash('admin_tasks', []).length,
    resources: getCash('admin_resources', []).length,
  }));

  const [accountBalance, setAccountBalance] = useState(() =>
    getCash('admin_balance', 0)
  );

  const updateCount = (key, count) => {
    setCounts(prev => ({
      ...prev,
      [key]: count,
    }));
  };

  function handleNavigation(tab) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  }

  function handleLogoutClick() {
    setProfileOpen(false);

    localStorage.clear();

    setCash('user', null);
    setCash('token', null);
    setCash('admin_notifications', null);
    setCash('student_notifications', null);

    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/login';
    }
  }

  return (
    <div className={styles.appShell}>

      {/* MOBILE TOP BAR */}
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.hamburgerBtn}
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          ☰
        </button>

        <div className={styles.brandTitle}>
          <strong>MERLITeCH PORTAL</strong>
          <span>Admin Dashboard</span>
        </div>
      </header>

      {/* SIDEBAR */}
      <aside
        className={`${styles.leftSidebar} ${
          mobileMenuOpen ? styles.open : ''
        }`}
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.brandLogo}>
            EduAdmin
          </div>

          <button
            type="button"
            className={styles.closeDrawer}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          {MENU_ITEMS.map(item => (
            <button
              type="button"
              key={item.key}
              className={`${styles.menuItem} ${
                activeTab === item.key ? styles.active : ''
              }`}
              onClick={() => handleNavigation(item.key)}
              aria-current={
                activeTab === item.key ? 'page' : undefined
              }
            >
              {item.icon && (
                <span
                  aria-hidden="true"
                  style={{
                    marginRight: '10px',
                    fontSize: '18px',
                  }}
                >
                  {item.icon}
                </span>
              )}

              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* MOBILE BACKDROP */}
      {mobileMenuOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className={styles.mainArea}>

        {/* HEADER */}
        <div className={styles.headerRow}>
          <div className={styles.pageHeader}>
            <h1>MERLITeCH Admin Dashboard</h1>
            <p>Trust The Process</p>
          </div>

          {/* PROFILE */}
          <div className={styles.profileWrapper}>
            <button
              type="button"
              className={styles.avatarBtn}
              onClick={() => setProfileOpen(prev => !prev)}
              title="Admin Account"
            >
              {userInitial}
            </button>

            {profileOpen && (
              <div className={styles.profileDropdown}>
                <div className={styles.profileInfo}>
                  <span className={styles.profileName}>
                    {currentUser?.name || 'Admin'}
                  </span>

                  {currentUser?.email && (
                    <span className={styles.profileEmail}>
                      {currentUser.email}
                    </span>
                  )}
                </div>

                <div className={styles.dropdownDivider} />

                <button
                  type="button"
                  className={styles.logoutBtn}
                  onClick={handleLogoutClick}
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* METRIC CARDS */}
        {/* Notifications and AKoDee are excluded */}
        <section className={styles.metricsGrid}>
          {MENU_ITEMS
            .filter(item =>
              item.key !== 'AKoDee' &&
              item.key !== 'notifications'
            )
            .map(item => {
              const isSelected = activeTab === item.key;

              const displayValue =
                item.key === 'accounts'
                  ? `MWK ${Number(accountBalance).toLocaleString()}`
                  : counts[item.key];

              return (
                <div
                  key={item.key}
                  className={`${styles.metricCard} ${
                    isSelected ? styles.activeCard : ''
                  }`}
                  onClick={() => handleNavigation(item.key)}
                >
                  <div
                    className={`${styles.metricNumber} ${
                      item.key === 'accounts'
                        ? styles.balanceText
                        : ''
                    }`}
                  >
                    {displayValue}
                  </div>

                  <div className={styles.metricName}>
                    {item.label}
                  </div>
                </div>
              );
            })}
        </section>

        {/* ACTIVE COMPONENT */}
        <section className={styles.contentCard}>

          {activeTab === 'courses' && (
            <Courses
              onCountChange={c => updateCount('courses', c)}
            />
          )}

          {activeTab === 'students' && (
            <Students
              onCountChange={c => updateCount('students', c)}
            />
          )}

          {activeTab === 'groups' && (
            <Groups
              onCountChange={c => updateCount('groups', c)}
            />
          )}

          {activeTab === 'lessons' && (
            <Lessons
              onCountChange={c => updateCount('lessons', c)}
            />
          )}

          {activeTab === 'tasks' && (
            <Tasks
              onCountChange={c => updateCount('tasks', c)}
            />
          )}

          {activeTab === 'resources' && (
            <Resources
              onCountChange={c => updateCount('resources', c)}
            />
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <Notifications />
          )}

          {activeTab === 'accounts' && (
            <Accounts
              onBalanceChange={bal => setAccountBalance(bal)}
            />
          )}

          {activeTab === 'AKoDee' && <Akodee />}

        </section>
      </main>
    </div>
  );
}