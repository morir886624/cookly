import styles from './Stepper.module.css';

const Stepper = ({ steps, currentStep, onStepChange }) => {
  const stepArray = Array.from({ length: steps });

  return (
    <div className={styles.stepper}>
      {stepArray.map((_, index) => {
        const stepNumber = index + 1;

        const isCompleted = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;

        return (
          <div key={index} className={styles.stepWrapper}>
            {index !== 0 && (
              <div
                className={`${styles.line} ${stepNumber <= currentStep ? styles.lineActive : ''}`}
              />
            )}

            <button
              type="button"
              className={`${styles.dot}
                ${isCompleted ? styles.completed : ''}
                ${isActive ? styles.active : ''}
                ${stepNumber <= currentStep ? styles.clickable : styles.disabled}
              `}
              onClick={() => {
                if (stepNumber <= currentStep) {
                  onStepChange(stepNumber);
                }
              }}
            >
              {isCompleted && '✓'}
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Stepper;
