import { useCallback, useState } from 'react';

import { animated, useSpring, config } from '@react-spring/web';

import { reduceMotion } from '../initial_state';

import { ShortNumber } from './short_number';

const obfuscatedCount = (count: number) => {
  if (count < 0) {
    return 0;
  } else if (count <= 1) {
    return count;
  } else {
    return '1+';
  }
};

const AnimatedNumberTransition: React.FC<{
  value: number;
  previousValue: number;
  obfuscate?: boolean;
  onRest: () => void;
}> = ({ value, previousValue, obfuscate, onRest }) => {
  const direction = value > previousValue ? -1 : 1;

  const [styles] = useSpring(
    () => ({
      from: { transform: `translateY(${100 * direction}%)` },
      to: { transform: 'translateY(0%)' },
      reset: true,
      onRest,
      config: { ...config.gentle, duration: 200 },
    }),
    [value, previousValue],
  );

  return (
    <span className='animated-number'>
      <animated.span style={styles}>
        {obfuscate ? obfuscatedCount(value) : <ShortNumber value={value} />}
      </animated.span>
      <animated.span
        style={{
          ...styles,
          position: 'absolute',
          top: `${-100 * direction}%`, // Adds extra space on top of translateY
        }}
        role='presentation'
      >
        {obfuscate ? (
          obfuscatedCount(previousValue)
        ) : (
          <ShortNumber value={previousValue} />
        )}
      </animated.span>
    </span>
  );
};

interface Props {
  value: number;
  obfuscate?: boolean;
}
export const AnimatedNumber: React.FC<Props> = ({ value, obfuscate }) => {
  const [previousValue, setPreviousValue] = useState(value);
  const handleRest = useCallback(() => {
    setPreviousValue(value);
  }, [value]);

  if (reduceMotion) {
    return obfuscate ? (
      <>{obfuscatedCount(value)}</>
    ) : (
      <ShortNumber value={value} />
    );
  }

  if (value === previousValue) {
    return (
      <span className='animated-number'>
        <span>
          {obfuscate ? obfuscatedCount(value) : <ShortNumber value={value} />}
        </span>
      </span>
    );
  }

  return (
    <AnimatedNumberTransition
      value={value}
      previousValue={previousValue}
      obfuscate={obfuscate}
      onRest={handleRest}
    />
  );
};
