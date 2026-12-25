import React, { useState, useEffect, useCallback } from 'react';
import styles from './Accounts.module.css';

import {
  fetchAllPayments,
  deletePayment
} from './accFromBE';

export default function Accounts({ onBalanceChange }) {

  const [balance, setBalance] = useState(1250000);
  const [amount, setAmount] = useState('');

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');



  useEffect(() => {
    onBalanceChange?.(balance);
  }, [balance, onBalanceChange]);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetchAllPayments();

      if (res.success) {
        const list = Array.isArray(res.data)
          ? res.data
          : [];

        const sorted = [...list].sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        );

        setPayments(sorted);
      } else {
        setError(
          res.data?.message ||
          res.data?.error ||
          res.err ||
          'Could not fetch payments'
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  // ==========================================
  // DEPOSIT
  // ==========================================

  function handleDeposit(e) {
    e.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      return;
    }

    setBalance(prev => prev + value);
    setAmount('');
  }

  // ==========================================
  // WITHDRAW
  // ==========================================

  function handleWithdraw(e) {
    e.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      return;
    }

    if (value > balance) {
      alert('Insufficient balance');
      return;
    }

    setBalance(prev => prev - value);
    setAmount('');
  }

  // ==========================================
  // DELETE PAYMENT
  // ==========================================

  async function handleDelete(id) {
    if (
      !window.confirm(
        'Are you sure you want to delete this payment record?'
      )
    ) {
      return;
    }

    setDeletingId(id);
    setError('');
    setSuccess('');

    try {
      const res = await deletePayment(id);

      if (res.success) {
        setPayments(prev =>
          prev.filter(payment => payment._id !== id)
        );

        setSuccess('Payment deleted successfully');
      } else {
        setError(
          res.data?.message ||
          res.data?.error ||
          res.err ||
          'Could not delete payment'
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // ==========================================
  // FORMAT MONEY
  // ==========================================

  function formatMoney(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return 'MWK 0';
    }

    return `MWK ${number.toLocaleString('en-US')}`;
  }

  // ==========================================
  // FORMAT DATE
  // ==========================================

  function formatDate(date) {
    if (!date) return 'No Date';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return 'No Date';
    }

    return parsed.toLocaleString();
  }

  // ==========================================
  // PAYMENT SUMMARY
  // ==========================================

  const successfulPayments = payments.filter(
    payment => payment.status === 'success'
  );

  const totalReceived = successfulPayments.reduce(
    (total, payment) =>
      total + (Number(payment.amount) || 0),
    0
  );

  // ==========================================
  // COMPONENT
  // ==========================================

  return (
    <div className={styles.wrapper}>

      {/* CURRENT BALANCE */}

      <div className={styles.balanceBox}>
        <span className={styles.label}>
          Current Balance
        </span>

        <h2 className={styles.balanceAmount}>
          {formatMoney(balance)}
        </h2>
      </div>

      {/* DEPOSIT AND WITHDRAW */}

      <form
        className={styles.actionForm}
        onSubmit={e => e.preventDefault()}
      >
        <input
          type="number"
          min="1"
          placeholder="Enter amount (MWK)"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className={styles.amountInput}
        />

        <div className={styles.btnRow}>
          <button
            type="button"
            onClick={handleDeposit}
            className={styles.btnDeposit}
          >
            + Deposit
          </button>

          <button
            type="button"
            onClick={handleWithdraw}
            className={styles.btnWithdraw}
          >
            − Withdraw
          </button>
        </div>
      </form>

      {/* PAYMENT HISTORY */}

      <section className={styles.paymentsSection}>

        {/* HEADER */}

        <div className={styles.paymentsHeader}>
          <div>
            <h3>Student Payments</h3>
            <p>All student payment transactions</p>
          </div>

          <button
            type="button"
            onClick={loadPayments}
            disabled={loading}
            className={styles.refreshBtn}
          >
            {loading ? 'Syncing...' : 'Refresh'}
          </button>
        </div>

        {/* PAYMENT METRICS */}

        <div className={styles.paymentSummary}>

          <div className={styles.summaryCard}>
            <span>Total Payments</span>
            <h3>{payments.length}</h3>
          </div>

          <div className={styles.summaryCard}>
            <span>Successful Payments</span>
            <h3>{successfulPayments.length}</h3>
          </div>

          <div className={styles.summaryCard}>
            <span>Total Received</span>
            <h3>{formatMoney(totalReceived)}</h3>
          </div>

        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <p className={styles.errorBox}>
            {error}
          </p>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <p style={{ color: '#15803d' }}>
            {success}
          </p>
        )}

        {/* LOADING */}

        {loading && (
          <p className={styles.loadingText}>
            Loading payments...
          </p>
        )}

        {/* PAYMENTS TABLE */}

        {!loading && !error && (
          <div className={styles.tableWrapper}>

            {payments.length === 0 ? (
              <div className={styles.emptyState}>
                No payment records found.
              </div>
            ) : (
              <table className={styles.paymentsTable}>

                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>EMAIL</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>TRANSACTION</th>
                    <th>DATE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map(payment => {
                    const id = payment._id;

                    return (
                      <tr key={id}>

                        <td>
                          {payment.student?.name || 'Unknown'}
                        </td>

                        <td>
                          {payment.student?.email || 'N/A'}
                        </td>

                        <td className={styles.amountCell}>
                          {formatMoney(payment.amount)}
                        </td>

                        <td>
                          <span
                            className={`${styles.statusBadge} ${
                              payment.status === 'success'
                                ? styles.statusSuccess
                                : payment.status === 'pending'
                                ? styles.statusPending
                                : styles.statusFailed
                            }`}
                          >
                            {payment.status || 'Unknown'}
                          </span>
                        </td>

                        <td className={styles.txRef}>
                          {payment.tx_ref || 'N/A'}
                        </td>

                        <td>
                          {formatDate(payment.createdAt)}
                        </td>

                        <td>
                          <button
                            type="button"
                            disabled={deletingId === id}
                            onClick={() => handleDelete(id)}
                            className={styles.deleteBtn}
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
        )}

      </section>

    </div>
  );
}