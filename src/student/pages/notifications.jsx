import React, { useEffect, useState } from 'react';
import styles from './tasks.module.css';

import {
    fetchNotifications
} from '../toBackE/notFromBE';


export default function StudentNotifications({
    onCountChange
}) {

    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');


    useEffect(() => {
        loadData();
    }, []);


    useEffect(() => {
        onCountChange?.(notifications.length);
    }, [notifications]);


    async function loadData() {

        setLoading(true);
        setError('');

        try {

            const res = await fetchNotifications(true);

            if (res.success) {

                setNotifications(res.data);

            } else {

                setError(
                    res.data?.error ||
                    res.err ||
                    'Could not fetch notifications'
                );

            }

        } finally {

            setLoading(false);

        }

    }


    function getTargetLabel(notification) {

        if (notification.targetType === 'all') {
            return 'All Students';
        }

        if (notification.targetType === 'course') {
            return 'Entire Course';
        }

        if (notification.targetType === 'group') {
            return 'Group Notification';
        }

        if (notification.targetType === 'students') {
            return 'Personal Notification';
        }

        return 'Notification';

    }


    return (

        <div className={styles.taskCard}>

            <div className={styles.cardHeader}>

                <h3>
                    My Notifications{' '}

                    {loading && (
                        <span className={styles.syncText}>
                            (Syncing...)
                        </span>
                    )}
                </h3>

            </div>


            {error && (
                <p style={{ color: 'red' }}>
                    {error}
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
                            </tr>
                        </thead>

                        <tbody>

                            {notifications.map(notification => {

                                const id =
                                    notification._id || notification.id;

                                return (

                                    <tr key={id}>

                                        <td className={styles.primaryText}>
                                            {notification.title}
                                        </td>

                                        <td>
                                            {notification.message}
                                        </td>

                                        <td>
                                            {notification.time
                                                ? new Date(
                                                    notification.time
                                                ).toLocaleString()
                                                : 'No Date'}
                                        </td>

                                        <td>
                                            <span className={styles.targetBadge}>
                                                {getTargetLabel(notification)}
                                            </span>
                                        </td>

                                    </tr>

                                );

                            })}

                        </tbody>

                    </table>

                )}

            </div>

        </div>

    );

}