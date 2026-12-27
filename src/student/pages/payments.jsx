import React, { useEffect, useState } from 'react';
import styles from './payment.module.css';

import { getPaymentInfo, startPayment,} from '../toBackE/payFromBE';

export default function Payment() {
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const [paymentInfo, setPaymentInfo] = useState(null);
  const [complaint, setComplaint] = useState('');
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);

      const res = await getPaymentInfo();

      if (res.success) {
        setPaymentInfo(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment() {
    try {
      if (!paymentInfo) return;
      const enteredAmount = Number(amount);
      const requiredAmount = Number(
        paymentInfo.totalAmount
      );

      if (!enteredAmount || enteredAmount <= 0) {
        setAmountError(
          'Please enter a valid amount.'
        );
        return;
      }

      if (enteredAmount < requiredAmount) {
        setAmountError(
          `Please enter the full amount of MWK ${requiredAmount.toLocaleString()}`
        );
        return;
      }

      setAmountError('');
      setPaying(true);

     const response =await startPayment( enteredAmount );


      if (!response.success) {
        alert(
          response?.data?.message ||
            'Failed to initialize payment'
        );
        return;
      }

    const checkoutUrl =
        response?.data?.paymentData?.data?.checkout_url ||
        response?.data?.paymentData?.checkout_url ||
        response?.data?.paymentData?.data?.authorization_url ||
        response?.data?.paymentData?.authorization_url;

    if (!checkoutUrl) { return;}
     window.location.href =checkoutUrl;
    } catch (err) {
      console.error(err);
      alert('Unable to start payment');
    } finally {
      setPaying(false);
    }
  }

  function sendComplaintEmail() {
    if (!complaint.trim()) { return;}

    const subject ='Student Complaint';

    const body = `
        Student Name:
        ${paymentInfo?.name || ''}
        Student Email:
        ${paymentInfo?.email || ''}
        Complaint:
        ${complaint}
    `;

    window.location.href =
      `mailto:merlitech.jb@gmail.com?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(
        body
      )}`;
  }

  function sendComplaintWhatsApp() {
    if (!complaint.trim()) {return;}

    const message = `
      STUDENT COMPLAINT
      Student Name:
      ${paymentInfo?.name || ''}
      Student Email:
      ${paymentInfo?.email || ''}
      Complaint:
      ${complaint}
    `;

    window.open(
      `https://wa.me/265986416261?text=${encodeURIComponent(
        message
      )}`,
      '_blank'
    );
  }

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading...
      </div>
    );
  }

  return (
    <div className={styles.paymentPage}>
      <div className={styles.paymentCard}>
        <h2>
          Payment Information
        </h2>

        <div className={styles.detailRow}>
          <span>Student</span>
          <strong>
            {paymentInfo?.name}
          </strong>
        </div>

        <div className={styles.detailRow}>
          <span>Email</span>
          <strong>
            {paymentInfo?.email}
          </strong>
        </div>

        <div className={styles.detailRow}>
          <span>
            Courses Enrolled
          </span>
          <strong>
            {
              paymentInfo?.courseCount
            }
          </strong>
        </div>

        <div className={styles.detailRow}>
          <span>
            price per fortnight
          </span>
          <strong>
            MWK 9,000
          </strong>
        </div>

        <div className={styles.totalRow}>
          TOTAL DUE: MWK{' '}
          {Number(
            paymentInfo?.totalAmount || 0
          ).toLocaleString()}
        </div>

        <div style={{  marginTop: '20px', }}>
          <label>
            Enter Payment Amount
          </label>

          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(
                e.target.value
              );
              setAmountError('');
            }}
            placeholder={`Enter MWK ${Number(paymentInfo?.totalAmount || 0).toLocaleString()}`}
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '8px',
              borderRadius: '8px',
            }}
          />

          {amountError && (
            <p
              style={{
                color: 'red',
                marginTop: '8px',
              }}
            >
              {amountError}
            </p>
          )}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.payBtn}
            onClick={handlePayment}
            disabled={paying}
          >
            {paying
              ? 'Starting Payment...'
              : 'Pay Now'}
          </button>
        </div>
      </div>

      <div
        className={
          styles.complaintCard
        }
      >
        <h3>
          Complaint / Support
        </h3>

        <textarea
          value={complaint}
          onChange={(e) =>
            setComplaint(
              e.target.value
            )
          }
          placeholder="Describe your issue here..."
        />

        <div className={styles.actions}>
          <button
            className={
              styles.emailBtn
            }
            onClick={
              sendComplaintEmail
            }
          >
            Email Complaint
          </button>

          <button
            className={
              styles.whatsappBtn
            }
            onClick={
              sendComplaintWhatsApp
            }
          >
            WhatsApp Complaint
          </button>
        </div>
      </div>
    </div>
  );
}