import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.mainLayout}>
      <div className={styles.container3}>
        <div className={styles.container}>
          <img src="../image/mo1kez23-ztzp5ji.svg" className={styles.icon} />
        </div>
        <div className={styles.container2}>
          <img src="../image/mo1kez23-8qdxpfh.svg" className={styles.icon2} />
        </div>
      </div>
      <div className={styles.container6}>
        <div className={styles.container4}>
          <img src="../image/mo1kez23-zp0nue5.svg" className={styles.icon} />
        </div>
        <div className={styles.container5}>
          <img src="../image/mo1kez23-09ytkzv.svg" className={styles.icon3} />
        </div>
      </div>
      <div className={styles.container8}>
        <div className={styles.container7}>
          <img src="../image/mo1kez23-gwsxpkk.svg" className={styles.icon4} />
        </div>
      </div>
    </div>
  );
}

export default Component;
