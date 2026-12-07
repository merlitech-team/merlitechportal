import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import styles from "./loading.module.css";

export default function LoadingP() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    },6000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className={styles.loadingContainer}>
      <div className={styles.spinnerWrapper}>
        <div className={styles.spinner}></div>

        <img
          src={logo}
          alt="MerliTech"
          className={styles.logo}
        />
      </div>

      <div className={styles.loadingText}>
        <span className={`${styles.word} ${styles.word1}`}>
          Code
        </span>

        <span className={styles.dot}>•</span>

        <span className={`${styles.word} ${styles.word2}`}>
          Build
        </span>

        <span className={styles.dot}>•</span>

        <span className={`${styles.word} ${styles.word3}`}>
          Solve
        </span>
      </div>
    </div>
  );
}