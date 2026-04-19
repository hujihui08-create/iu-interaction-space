import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.header}>
      <div className={styles.heading1}>
        <p className={styles.soulStar}>SoulStar</p>
      </div>
      <div className={styles.container2}>
        <img src="../image/mo1jrhp1-xn6ggvd.svg" className={styles.icon} />
        <div className={styles.icon2}>
          <div className={styles.text} />
        </div>
        <div className={styles.container}>
          <img src="../image/mo1jrhp3-4fmzv28.png" className={styles.imageAvatar} />
        </div>
      </div>
    </div>
  );
}

export default Component;
