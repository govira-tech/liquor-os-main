import React from 'react';

interface ConfirmDialogProps {
  open: boolean;
  message: string;
  onYes: () => void;
  onNo: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  message,
  onYes,
  onNo,
}) => {
  if (!open) return null;
  return (
    <div className="lc-backdrop" role="dialog" aria-modal="true">
      <div className="lc-confirm-modal">
        <div className="lc-confirm-text">{message}</div>
        <div className="lc-confirm-actions">
          <button type="button" className="lc-btn-dialog" onClick={onYes}>
            YES
          </button>
          <button type="button" className="lc-btn-dialog" onClick={onNo}>
            NO
          </button>
        </div>
      </div>
    </div>
  );
};

interface AlertDialogProps {
  open: boolean;
  message: string;
  onOk: () => void;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({ open, message, onOk }) => {
  if (!open) return null;
  return (
    <div className="lc-backdrop" role="dialog" aria-modal="true">
      <div className="lc-confirm-modal">
        <div className="lc-confirm-text">{message}</div>
        <div className="lc-confirm-actions">
          <button type="button" className="lc-btn-dialog" onClick={onOk}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
