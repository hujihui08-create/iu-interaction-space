import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.container5}>
      <div className={styles.container} />
      <div className={styles.autoWrapper}>
        <div className={styles.container2}>
          <div className={styles.heading3}>
            <p className={styles.text}>歌曲匹配</p>
          </div>
          <div className={styles.paragraph}>
            <p className={styles.text2}>在旋律中遇见 TA</p>
          </div>
        </div>
        <div className={styles.container4}>
          <div className={styles.container3}>
            <img src="../image/mo1jth2w-fb39wi5.svg" className={styles.icon} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
