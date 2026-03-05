import { useRef, useState } from 'react';
import styles from './InputPhoto.module.css';
import Button from '../button/Button';
import { AlertCircle, Check, Info } from 'lucide-react';
const InputPhoto = ({
  onChange,
  disabled = false,
  id,
  initialUrl = null,
  initialFileName = null,
  helper,
  maxSize = 5 * 1024 * 1024,
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileError, setFileError] = useState(null);

  const inputRef = useRef(null);

  const handleFile = (file) => {
    setFileError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError('Format non supporté. Utilisez JPG, PNG ou WEBP.');
      return;
    }
    if (file.size > maxSize) {
      setFileError('Le fichier dépasse la taille maximale de 5 Mo');
      return;
    }
    setSelectedFile(file);
    onChange?.(file);
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setCurrentUrl(null);
    setFileError(null);
    onChange?.(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const isFilled = selectedFile !== null || currentUrl !== null;

  const displayName = selectedFile
    ? selectedFile.name
    : initialFileName || currentUrl?.split('/').pop();

  return (
    <div className={styles.photoField}>
      <div
        className={`${styles.dropzone} ${isFilled ? styles.filled : ''} ${isDragOver ? styles.dragOver : ''}`}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
      >
        <input
          type="file"
          ref={inputRef}
          id={id}
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0])}
          disabled={disabled}
          className={styles.hiddenInput}
        />

        {isFilled ? (
          <div className={styles.filledRow}>
            <span className={styles.filename}>
              <Check size={16} className={styles.checkIcon} aria-hidden="true" />
              {displayName}
            </span>
            <div className={styles.buttonWrapper}>
              <Button variant="ghost" onClick={handleRemove} disabled={disabled}>
                Supprimer
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className={styles.hint}> Glissez une photo</p>
            <p className={styles.hint}> ou</p>
            <div className={styles.buttonWrapper}>
              <Button variant="ghost" onClick={() => inputRef.current?.click()}>
                Choisir un fichier
              </Button>
            </div>
          </>
        )}
      </div>
      <div className={styles.messageWrapper}>
        {fileError ? (
          <div className={`${styles.message} ${styles.messageError}`}>
            <AlertCircle className={styles.errorIcon} aria-hidden="true" />
            <p>{fileError}</p>
          </div>
        ) : (
          helper && (
            <div className={styles.message}>
              <Info className={styles.helperIcon} aria-hidden="true" />
              <p>{helper}</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default InputPhoto;
