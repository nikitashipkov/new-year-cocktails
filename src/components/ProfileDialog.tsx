import { Heart, Share2, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ProfileDialogProps {
  open: boolean;
  currentName: string;
  hasNamedProfile: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  syncEnabled?: boolean;
}

export function ProfileDialog({
  open,
  currentName,
  hasNamedProfile,
  onClose,
  onSave,
  syncEnabled = false,
}: ProfileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');

  useEffect(() => {
    if (open) {
      setName(hasNamedProfile ? currentName : '');
    }
  }, [currentName, hasNamedProfile, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="profile-modal"
      aria-labelledby="profile-dialog-title"
      onClose={onClose}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <button
        type="button"
        className="modal-close modal-close--dark"
        onClick={() => dialogRef.current?.close()}
        aria-label="Закрыть окно профиля"
      >
        <X size={20} aria-hidden="true" />
      </button>

      <div className="profile-modal__icon" aria-hidden="true">
        <UserRound size={27} strokeWidth={1.7} />
      </div>
      <span className="profile-modal__kicker">Профиль на этом устройстве</span>
      <h2 id="profile-dialog-title">
        {hasNamedProfile ? `Привет, ${currentName}!` : 'Как вас зовут?'}
      </h2>
      <p className="profile-modal__lead">
        {syncEnabled
          ? 'Имя необязательно. Если ввести его, друзья увидят ваши лайки под этим именем — а лайки, расчёт гостей, запас и чек-лист приборов автоматически синхронизируются между устройствами.'
          : 'Имя необязательно. Если ввести его, сайт запомнит ваши лайки отдельно от других профилей — удобно, если друзья голосуют с одного телефона или ноутбука.'}
      </p>

      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(name);
          dialogRef.current?.close();
        }}
      >
        <label htmlFor="profile-name">Ваше имя</label>
        <input
          ref={inputRef}
          id="profile-name"
          name="profile-name"
          type="text"
          maxLength={40}
          autoComplete="given-name"
          placeholder="Например, Аня"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="profile-form__actions">
          <button type="submit" className="button button--gold">
            Сохранить имя
          </button>
          <button
            type="button"
            className="button button--ghost-dark"
            onClick={() => {
              onSave('');
              dialogRef.current?.close();
            }}
          >
            {hasNamedProfile ? 'Продолжить без имени' : 'Остаться гостем'}
          </button>
        </div>
      </form>

      <div className="profile-modal__tips">
        <div>
          <Heart size={17} aria-hidden="true" />
          <p>
            {syncEnabled ? (
              <>
                <b>Всё общее — в реальном времени.</b> Имя видят друзья в счётчиках; без имени вы
                останетесь «Гостем». Лайки, гости, лёд и приборы обновляются у всех, а при потере
                сети изменения отправятся позже.
              </>
            ) : (
              <>
                <b>Лайки сохраняются в браузере.</b> Имя нужно только для профилей на этом
                устройстве.
              </>
            )}
          </p>
        </div>
        <div>
          <Share2 size={17} aria-hidden="true" />
          <p>
            {syncEnabled ? (
              <>
                <b>Хотите перенести выбор?</b> Кнопка «Поделиться выбором» в каталоге переносит
                лайки на другое устройство или в другой браузер.
              </>
            ) : (
              <>
                <b>Хотите собрать голоса друзей?</b> Пусть каждый поставит лайки и нажмёт
                «Поделиться выбором» в каталоге — вы откроете ссылку и увидите его голос у себя.
              </>
            )}
          </p>
        </div>
      </div>
    </dialog>
  );
}
