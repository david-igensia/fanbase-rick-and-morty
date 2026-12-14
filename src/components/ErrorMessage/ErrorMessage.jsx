import './ErrorMessage.css';

function ErrorMessage({ titre = 'Une erreur est survenue', message }) {
  return (
    <div className="error" role="alert">
      <strong>{titre}</strong>
      <p>{message}</p>
    </div>
  );
}

export default ErrorMessage;