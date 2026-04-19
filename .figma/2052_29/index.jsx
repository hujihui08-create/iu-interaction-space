import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.container4}>
      <div className={styles.container} />
      <div className={styles.autoWrapper}>
        <div className={styles.container2}>
          <div className={styles.heading3}>
            <p className={styles.text}>身边人</p>
          </div>
          <div className={styles.paragraph}>
            <p className={styles.text2}>查看附近动态</p>
          </div>
        </div>
        <div className={styles.container3}>
          <div className={styles.icon}>
            <div className={styles.vector2}>
              <div className={styles.vector} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
