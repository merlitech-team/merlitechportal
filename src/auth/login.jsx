import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setCash } from '../student/cashe';
import styles from './login.module.css';
import { apiReq } from '../student/toBackend/api';

export default function Login({ yathekaAuth }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    
    const [step, setStep] = useState('form');
    const [pendingEmail, setPendingEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    
    const tryLoging = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');
        setLoading(true);

        const submittedEmail = email.trim().toLowerCase();

        const response = await apiReq("/merlitech/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: submittedEmail,
                password: password,
            }),
        });
        setLoading(false);

        setEmail('');
        setPassword('');

        if (response.success) {
            setCash('token', response.data.token);
            setCash('user', {
                ...response.data.user,
                token: response.data.token,
            });
           navigate("/loading");

           setTimeout(() => {
            if (yathekaAuth) yathekaAuth();
           }, 100);
        } else if (response.data?.requiresVerification) {
            setPendingEmail(response.data.email || submittedEmail);
            setStep('verify');
        } else {
            const errorMsg =
                response.data?.error ||
                response.data?.message ||
                response.errorTxt ||
                response.err ||
                "Incorrect email or password";

            setErrorMessage(errorMsg);
        }
    };

    
    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setLoading(true);

        const response = await apiReq("/merlitech/verifyEmail", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: pendingEmail,
                code: code.trim(),
            }),
        });
        setLoading(false);

        if (response.success) {
            setCash('token', response.data.token);
            setCash('user', {
                ...response.data.user,
                token: response.data.token,
            });
           navigate("/loading");

            setTimeout(() => {
            if (yathekaAuth) yathekaAuth();
            }, 100);
        } else {
            setErrorMessage(
                response.data?.error || "Invalid or expired verification code"
            );
        }
    };

    
    const handleSendResetCode = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');
        setLoading(true);

        const targetEmail = pendingEmail.trim().toLowerCase();

        const response = await apiReq("/merlitech/forgotPas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: targetEmail }),
        });
        setLoading(false);

        if (response.success) {
            setPendingEmail(targetEmail);
            setCode('');
            setNewPassword('');
            setConfirmNewPassword('');
            setStep('reset');
        } else {
            setErrorMessage(
                response.data?.error || "Could not send reset code"
            );
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (newPassword !== confirmNewPassword) {
            setErrorMessage("Passwords do not match!");
            setNewPassword('');
            setConfirmNewPassword('');
            return;
        }

        if (newPassword.length < 8) {
            setErrorMessage("New password must be at least 8 characters");
            return;
        }

        setLoading(true);
        const response = await apiReq("/merlitech/resetPas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: pendingEmail,
                code: code.trim(),
                newPassword: newPassword,
            }),
        });
        setLoading(false);

        if (response.success) {
            setCode('');
            setNewPassword('');
            setConfirmNewPassword('');
            setSuccessMessage("Password updated! Please log in with your new password.");
            setStep('form');
        } else {
            setErrorMessage(
                response.data?.error || "Invalid or expired reset code"
            );
        }
    };

    const errorBanner = errorMessage && (
        <div
            style={{
                backgroundColor: '#fef3f2',
                color: '#d92d20',
                border: '1px solid #fecdca',
                borderRadius: '8px',
                padding: '0.65rem 0.85rem',
                fontSize: '0.88rem',
                fontWeight: '600',
                marginBottom: '0.75rem',
                textAlign: 'center',
            }}
        >
            {errorMessage}
        </div>
    );

    const successBanner = successMessage && (
        <div
            style={{
                backgroundColor: '#ecfdf3',
                color: '#027a48',
                border: '1px solid #a6f4c5',
                borderRadius: '8px',
                padding: '0.65rem 0.85rem',
                fontSize: '0.88rem',
                fontWeight: '600',
                marginBottom: '0.75rem',
                textAlign: 'center',
            }}
        >
            {successMessage}
        </div>
    );

    return (
        <div className={styles.pageContainer}>
            <div className={styles.wholeForm}>
                {/* apa tikuloga*/}
                {step === 'form' && (
                    <form className={styles.formContainer} onSubmit={tryLoging}>
                        <h1 className={styles.heading1}>MERLITECH  PORTAL</h1>
                        <p className={styles.heading2}>Trust The Process</p>

                        {errorBanner}
                        {successBanner}

                        <label className={styles.labels}>Enter email</label>
                        <input
                            className={styles.inputs}
                            type="email"
                            autoComplete="off"
                            placeholder="janetbanda@gmail.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className={styles.labels}>Password</label>
                            <button
                                type="button"
                                className={styles.link}
                                onClick={() => {
                                    setPendingEmail(email);
                                    setErrorMessage('');
                                    setSuccessMessage('');
                                    setStep('forgot');
                                }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: 0,
                                    fontSize: '0.82rem',
                                    marginBottom: '0.35em',
                                }}
                            >
                                Forgot password?
                            </button>
                        </div>

                        <input
                            className={styles.inputs}
                            type="password"
                            autoComplete="new-password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Signing in...' : 'Login'}
                        </button>

                        <p className={styles.signUpText}>
                            Don't have an account?{' '}
                            <Link className={styles.link} to="/signup">
                                Sign Up
                            </Link>
                        </p>
                    </form>
                )}

                                {/* STEP 2: kutsimkikiza email  */}
                {step === 'verify' && (
                    <form className={styles.formContainer} onSubmit={handleVerifyCode}>
                        <h1 className={styles.heading1}>Verify Your Email</h1>
                        <h2 className={styles.heading2}>
                            Enter the 6-digit code sent to <strong>{pendingEmail}</strong>
                        </h2>

                        {errorBanner}

                        <label className={styles.labels}>6-Digit Verification Code</label>
                        <input
                            className={styles.inputs}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="123456"
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            style={{ textAlign: 'center', letterSpacing: '6px', fontSize: '1.25rem', fontWeight: '700' }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </button>

                        <p className={styles.signUpText}>
                            <button
                                type="button"
                                className={styles.link}
                                onClick={() => {
                                    setStep('form');
                                    setCode('');
                                    setErrorMessage('');
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                                ← Back to Login
                            </button>
                        </p>
                    </form>
                )}

                {/* STEP 3: FORGOT PASSWORD (ENTER EMAIL) */}
                {step === 'forgot' && (
                    <form className={styles.formContainer} onSubmit={handleSendResetCode}>
                        <h1 className={styles.heading1}>Reset Password</h1>
                        <h2 className={styles.heading2}>
                            Enter your registered email to receive a 6-digit reset code
                        </h2>

                        {errorBanner}

                        <label className={styles.labels}>Registered Email</label>
                        <input
                            className={styles.inputs}
                            type="email"
                            autoComplete="off"
                            placeholder="janetbanda@gmail.com"
                            value={pendingEmail}
                            onChange={(e) => {
                                setPendingEmail(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Sending Code...' : 'Send Reset Code'}
                        </button>

                        <p className={styles.signUpText}>
                            <button
                                type="button"
                                className={styles.link}
                                onClick={() => {
                                    setStep('form');
                                    setErrorMessage('');
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                                ← Back to Login
                            </button>
                        </p>
                    </form>
                )}

                {/* STEP 4: ENTER CODE & NEW PASSWORD */}
                {step === 'reset' && (
                    <form className={styles.formContainer} onSubmit={handleResetPassword}>
                        <h1 className={styles.heading1}>Set New Password</h1>
                        <h2 className={styles.heading2}>
                            Enter the code sent to <strong>{pendingEmail}</strong>
                        </h2>

                        {errorBanner}

                        <label className={styles.labels}>6-Digit Reset Code</label>
                        <input
                            className={styles.inputs}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="123456"
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            style={{ textAlign: 'center', letterSpacing: '6px', fontSize: '1.2rem', fontWeight: '700' }}
                            required
                        />

                        <label className={styles.labels}>New Password</label>
                        <input
                            className={styles.inputs}
                            type="password"
                            autoComplete="new-password"
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => {
                                setNewPassword(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <label className={styles.labels}>Confirm New Password</label>
                        <input
                            className={styles.inputs}
                            type="password"
                            autoComplete="new-password"
                            placeholder="••••••••"
                            value={confirmNewPassword}
                            onChange={(e) => {
                                setConfirmNewPassword(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Updating Password...' : 'Update Password'}
                        </button>

                        <p className={styles.signUpText}>
                            <button
                                type="button"
                                className={styles.link}
                                onClick={() => {
                                    setStep('forgot');
                                    setCode('');
                                    setErrorMessage('');
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                                Resend code
                            </button>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}

