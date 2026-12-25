import { useEffect, useState } from 'react';
import styles from './App.module.css';

import Courses from './pages/courses';
import Lessons from './pages/lessons';
import Resources from './pages/resources';
import Tasks from './pages/tasks';
import Payments from './pages/payments';
import Akodee from './pages/AKoDeE';
import StudentNotifications from './pages/notifications';

import {
  fetchCourses,
  fetchLessons,
} from './toBackE/lesFromBE';

import { fetchStudentResources } from './toBackE/resFromBE';
import { fetchTasks } from './toBackE/tasksFromBE';

import { getCash, setCash } from './cashe';
import { apiReq } from './toBackend/api';


const MENU_ITEMS = [
  { key: 'courses', label: 'Courses' },
  { key: 'lessons', label: 'Lessons' },
  { key: 'resources', label: 'Resources' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'notifications', label: 'Notifications', icon: '🔔' },
  { key: 'payments', label: 'Payments' },
  { key: 'AKoDee', label: 'AKodeE' },
];


export default function App({ user: propUser, onLogout }) {

  const [activeTab, setActiveTab] = useState('courses');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);


  const [currentUser, setCurrentUser] = useState(
    () => propUser || getCash('user', {})
  );

  const userInitial = (currentUser?.name || 'S')
    .charAt(0)
    .toUpperCase();

  const isPaid = Boolean(currentUser?.isPaid);


  const [counts, setCounts] = useState({
    courses: 0,
    lessons: 0,
    resources: 0,
    tasks: 0,
  });


  const updateCount = (key, value) => {

    setCounts(prev => ({
      ...prev,
      [key]: value,
    }));

  };


  // ==========================================
  // HANDLE LOGOUT
  // ==========================================

  function handleLogoutClick() {

    setProfileOpen(false);

    localStorage.clear();

    setCash('user', null);
    setCash('token', null);

    setCash('studentCourses', null);
    setCash('studentLessons', null);
    setCash('studentResources', null);
    setCash('student_notifications', null);

    setCash('tasks', null);

    if (onLogout) {

      onLogout();

    } else {

      window.location.href = '/login';

    }

  }


  // ==========================================
  // LOAD PROFILE AND DASHBOARD METRICS
  // ==========================================

  useEffect(() => {

    async function syncProfileAndMetrics() {

      try {

        const token =
          getCash('token') ||
          currentUser?.token ||
          '';

        const profileRes = await apiReq(
          '/merlitech/profile',
          {
            method: 'GET',

            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (profileRes?.success && profileRes.data) {

          const updatedUser = {
            ...currentUser,
            ...profileRes.data,
            token
          };

          setCurrentUser(updatedUser);

          setCash('user', updatedUser);

        }


        const [
          coursesRes,
          lessonsRes,
          resourcesRes,
          tasksRes,
        ] = await Promise.all([

          fetchCourses(true),

          fetchLessons(true),

          fetchStudentResources(true),

          fetchTasks(true),

        ]);


        setCounts({

          courses:
            coursesRes?.success
              ? coursesRes.data.length
              : 0,

          lessons:
            lessonsRes?.success
              ? lessonsRes.data.length
              : 0,

          resources:
            resourcesRes?.success
              ? resourcesRes.data.length
              : 0,

          tasks:
            tasksRes?.success
              ? tasksRes.data.length
              : 0,

        });

      } catch (error) {

        console.error(
          'Failed to load dashboard data:',
          error
        );

      }

    }

    syncProfileAndMetrics();

  }, []);


  // ==========================================
  // HANDLE SIDEBAR NAVIGATION
  // ==========================================

  function handleNavigation(tab) {

    setActiveTab(tab);

    setMobileMenuOpen(false);

  }


  return (

    <div className={styles.appShell}>

      {/* =====================================
          MOBILE TOP BAR
      ===================================== */}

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

          <span>Student Dashboard</span>

        </div>

      </header>


      {/* =====================================
          SIDEBAR
      ===================================== */}

      <aside
        className={`${styles.leftSidebar} ${
          mobileMenuOpen ? styles.open : ''
        }`}
      >

        <div className={styles.sidebarHeader}>

          <div className={styles.brandLogo}>
            MERLITeCH Student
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
                activeTab === item.key
                  ? styles.active
                  : ''
              }`}

              onClick={() => handleNavigation(item.key)}

              aria-current={
                activeTab === item.key
                  ? 'page'
                  : undefined
              }
            >

              {item.icon && (

                <span
                  aria-hidden="true"
                  style={{
                    marginRight: '10px',
                    fontSize: '18px'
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


      {/* =====================================
          MOBILE BACKDROP
      ===================================== */}

      {mobileMenuOpen && (

        <div
          className={styles.backdrop}
          onClick={() => setMobileMenuOpen(false)}
        />

      )}


      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main className={styles.mainArea}>

        <div className={styles.headerRow}>

          <div className={styles.pageHeader}>

            <h1>Student Dashboard</h1>

            <p>
              Welcome Back {currentUser?.name || 'Student'}
            </p>

          </div>


          {/* =====================================
              PROFILE AVATAR
          ===================================== */}

          <div
            className={styles.profileWrapper}
            style={{ zIndex: 300 }}
          >

            <button
              type="button"
              className={styles.avatarBtn}
              onClick={() =>
                setProfileOpen(prev => !prev)
              }
              title="Account"
            >
              {userInitial}
            </button>


            {profileOpen && (

              <div className={styles.profileDropdown}>

                <div className={styles.profileInfo}>

                  <span className={styles.profileName}>
                    {currentUser?.name || 'Student'}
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


        {/* =====================================
            DASHBOARD METRICS
            NO NOTIFICATIONS METRIC
        ===================================== */}

        <section className={styles.metricsGrid}>

          {/* COURSES */}

          <div
            className={`${styles.metricCard} ${
              activeTab === 'courses'
                ? styles.metricActive
                : ''
            }`}
            onClick={() => handleNavigation('courses')}
          >

            <div className={styles.metricNumber}>
              {counts.courses}
            </div>

            <div className={styles.metricName}>
              Courses
            </div>

          </div>


          {/* LESSONS */}

          <div
            className={`${styles.metricCard} ${
              activeTab === 'lessons'
                ? styles.metricActive
                : ''
            }`}
            onClick={() => handleNavigation('lessons')}
          >

            <div className={styles.metricNumber}>
              {counts.lessons}
            </div>

            <div className={styles.metricName}>
              Lessons
            </div>

          </div>


          {/* RESOURCES */}

          <div
            className={`${styles.metricCard} ${
              activeTab === 'resources'
                ? styles.metricActive
                : ''
            }`}
            onClick={() => handleNavigation('resources')}
          >

            <div className={styles.metricNumber}>
              {counts.resources}
            </div>

            <div className={styles.metricName}>
              Resources
            </div>

          </div>


          {/* TASKS */}

          <div
            className={`${styles.metricCard} ${
              activeTab === 'tasks'
                ? styles.metricActive
                : ''
            }`}
            onClick={() => handleNavigation('tasks')}
          >

            <div className={styles.metricNumber}>
              {counts.tasks}
            </div>

            <div className={styles.metricName}>
              Tasks
            </div>

          </div>


          {/* PAYMENTS */}

          <div
            className={`${styles.metricCard} ${
              activeTab === 'payments'
                ? styles.metricActive
                : ''
            }`}
            onClick={() => handleNavigation('payments')}
          >

            <div className={styles.metricNumber}>
              MWK
            </div>

            <div className={styles.metricName}>
              Payments
            </div>

          </div>

        </section>


        {/* =====================================
            ACTIVE CONTENT
        ===================================== */}

        <section className={styles.contentCard}>

          {activeTab === 'courses' && (

            <Courses
              onCountChange={count =>
                updateCount('courses', count)
              }
            />

          )}


          {activeTab === 'lessons' && (

            <Lessons
              onCountChange={count =>
                updateCount('lessons', count)
              }
            />

          )}


          {activeTab === 'resources' && (

            <Resources
              onCountChange={count =>
                updateCount('resources', count)
              }
            />

          )}


          {activeTab === 'tasks' && (

            <Tasks
              onCountChange={count =>
                updateCount('tasks', count)
              }
            />

          )}


          {/* STUDENT NOTIFICATIONS */}

          {activeTab === 'notifications' && (

            <StudentNotifications />

          )}


          {activeTab === 'payments' && (

            <Payments />

          )}


          {activeTab === 'AKoDee' && (

            <Akodee />

          )}

        </section>


        {!isPaid && activeTab !== 'notifications' && (

          <div className={styles.paymentLockOverlay}>

            <div className={styles.paymentBannerBox}>

              <div className={styles.paymentBannerHeader}>

                <span className={styles.lockBadge}>
                  ACCOUNT PENDING PAYMENT
                </span>

                <h2>
                  Complete Your Payment to Unlock Full Access
                </h2>

                <p>
                  Once you send your payment proof,
                  an administrator will verify and unlock
                  your portal.
                </p>

              </div>

              <Payments />

            </div>

          </div>

        )}

      </main>

    </div>

  );

}