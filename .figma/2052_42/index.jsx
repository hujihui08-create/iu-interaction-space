import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.container5}>
      <div className={styles.container} />
      <div className={styles.container2}>
        <div className={styles.heading3}>
          <p className={styles.text}>电影台词</p>
        </div>
        <div className={styles.paragraph}>
          <p className={styles.text2}>共鸣灵魂对白</p>
        </div>
      </div>
      <div className={styles.container4}>
        <div className={styles.container3}>
          <img src="../image/mo1k5rye-p6d195l.svg" className={styles.icon} />
        </div>
      </div>
    </div>
  );
}

export default Component;
